import Image from "next/image";
import { cn } from "@/lib/utils";
import { BRAND } from "@/lib/constants";

const OPTIMIZED_HOSTS = new Set([
  "res.cloudinary.com",
  "i.ytimg.com",
  "img.youtube.com",
  "i9.ytimg.com",
  "www.youtube.com",
  "youtube.com",
]);

function canOptimize(src: string) {
  if (src.startsWith("/")) return true;
  try {
    return OPTIMIZED_HOSTS.has(new URL(src).hostname);
  } catch {
    return false;
  }
}

type NewsImageProps = {
  src?: string | null;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  /** Wrapper aspect ratio class, e.g. "aspect-video" */
  ratio?: string;
  rounded?: boolean;
};

/**
 * Fixed-ratio image box. Uses next/image for known hosts/local files, falls
 * back to a plain <img> for any other host (so a pasted external URL never
 * crashes the page) and to a branded placeholder when there is no image.
 */
export function NewsImage({
  src,
  alt,
  sizes,
  priority = false,
  className,
  ratio = "aspect-video",
  rounded = true,
}: NewsImageProps) {
  return (
    <div
      className={cn(
        "relative w-full overflow-hidden bg-light",
        ratio,
        rounded && "rounded-md",
        className,
      )}
    >
      {!src ? (
        <div className="absolute inset-0 flex items-center justify-center">
          <Image
            src={BRAND.logo}
            alt=""
            width={128}
            height={128}
            sizes="128px"
            className="size-auto max-h-[60%] max-w-[40%] opacity-50"
          />
        </div>
      ) : canOptimize(src) ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          className="absolute inset-0 size-full object-cover"
        />
      )}
    </div>
  );
}
