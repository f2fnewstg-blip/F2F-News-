import path from "node:path";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/db";
import { cloudinary, configureCloudinary } from "@/lib/cloudinary";
import { fail, ok, nullable, type SessionUser } from "@/lib/api";

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

const TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

/** Detect the real image type from magic bytes so a spoofed Content-Type cannot sneak through. */
function sniff(buf: Buffer): string | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buf.subarray(0, 4).toString("ascii") === "GIF8") return "image/gif";
  if (buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") {
    return "image/webp";
  }
  return null;
}

const LOCAL_DIR = path.join(process.cwd(), "public", "uploads");

export function isLocalUpload(url: string) {
  return url.startsWith("/uploads/");
}

async function storeFile(buf: Buffer, mime: string, folder: string) {
  const ext = TYPES[mime];

  if (configureCloudinary()) {
    const result = await new Promise<{
      secure_url: string;
      public_id: string;
      width: number;
      height: number;
      bytes: number;
    }>((resolve, reject) => {
      cloudinary.uploader
        .upload_stream({ folder: `f2f-news/${folder}`, resource_type: "image" }, (err, res) => {
          if (err || !res) reject(err ?? new Error("Cloudinary upload failed"));
          else resolve(res);
        })
        .end(buf);
    });
    return {
      url: result.secure_url,
      publicid: result.public_id,
      width: result.width,
      height: result.height,
      filesize: result.bytes,
    };
  }

  const now = new Date();
  const sub = path.join(String(now.getUTCFullYear()), String(now.getUTCMonth() + 1).padStart(2, "0"));
  const name = `${randomUUID()}.${ext}`;
  await mkdir(path.join(LOCAL_DIR, sub), { recursive: true });
  await writeFile(path.join(LOCAL_DIR, sub, name), buf);
  return {
    url: `/uploads/${sub.replaceAll("\\", "/")}/${name}`,
    publicid: null,
    width: null,
    height: null,
    filesize: buf.length,
  };
}

/** Remove the physical file for a media record (best effort). */
export async function removeStoredFile(media: { url: string; publicid: string | null }) {
  try {
    if (media.publicid && configureCloudinary()) {
      await cloudinary.uploader.destroy(media.publicid);
    } else if (isLocalUpload(media.url)) {
      const target = path.resolve(LOCAL_DIR, media.url.replace("/uploads/", ""));
      if (target.startsWith(LOCAL_DIR + path.sep)) await unlink(target);
    }
  } catch (error) {
    console.warn("[upload] could not remove stored file", media.url, error);
  }
}

/** Shared multipart handler for /api/admin/upload and /api/admin/media. Creates a Media record. */
export async function handleUpload(req: Request, user: SessionUser) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail("Expected multipart/form-data", 400);
  }

  const file = form.get("file");
  if (!(file instanceof File)) return fail("No file provided", 400);
  if (file.size === 0) return fail("File is empty", 400);
  if (file.size > MAX_UPLOAD_BYTES) return fail("File too large (max 5MB)", 413);
  if (!TYPES[file.type]) return fail("Only JPEG, PNG, WEBP or GIF images are allowed", 415);

  const buf = Buffer.from(await file.arrayBuffer());
  const mime = sniff(buf);
  if (!mime || mime !== file.type) return fail("File content does not match an allowed image type", 415);

  const folder = (nullable(String(form.get("folder") ?? "")) ?? "general").toLowerCase().replace(/[^a-z0-9_-]/g, "") || "general";
  const alttext = nullable(String(form.get("alttext") ?? ""));

  const stored = await storeFile(buf, mime, folder);
  const media = await prisma.media.create({
    data: {
      filename: file.name.slice(0, 200) || `image.${TYPES[mime]}`,
      url: stored.url,
      publicid: stored.publicid,
      filetype: mime,
      filesize: stored.filesize,
      width: stored.width,
      height: stored.height,
      alttext,
      folder,
      uploadedby: user.id,
    },
  });
  return ok({ ...media, storage: stored.publicid ? "cloudinary" : "local" }, 201);
}
