import { requireRole, route } from "@/lib/api";
import { handleUpload } from "@/lib/upload";

export const maxDuration = 30;

/** Single-image upload used by the editor and image fields. Also registers the file in the media library. */
export const POST = route(async (req) => {
  const guard = await requireRole();
  if (!guard.ok) return guard.response;
  return handleUpload(req, guard.user);
});
