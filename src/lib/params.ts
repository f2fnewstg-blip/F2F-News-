type Param = string | string[] | undefined;

export const firstParam = (value: Param) => (Array.isArray(value) ? value[0] : value);

/** Parses `?page=` into a safe positive integer (defaults to 1). */
export function parsePage(value: Param) {
  const n = Number.parseInt(firstParam(value) ?? "1", 10);
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.min(n, 1000);
}

/** Trims and bounds a free-text search query. */
export function parseQuery(value: Param) {
  const q = firstParam(value)?.trim().slice(0, 100);
  return q || undefined;
}
