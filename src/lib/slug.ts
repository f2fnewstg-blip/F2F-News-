import { createSlug } from "@/lib/utils";

/**
 * Build a slug that does not collide. `exists` must return true when the candidate is already taken
 * (callers exclude the record being edited).
 */
export async function uniqueSlug(
  base: string,
  exists: (slug: string) => Promise<boolean>,
  fallbackPrefix = "item",
) {
  const root = createSlug(base) || `${fallbackPrefix}-${Date.now().toString(36)}`;
  let candidate = root;
  for (let i = 2; await exists(candidate); i++) {
    candidate = `${root}-${i}`;
    if (i > 50) return `${root}-${Date.now().toString(36)}`;
  }
  return candidate;
}
