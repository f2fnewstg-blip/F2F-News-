import { readFileSync } from "fs";

const raw = readFileSync(".env", "utf8");
const match = raw.match(/^DATABASE_URL=(.+)$/m);
if (!match) {
  console.log("no_DATABASE_URL");
  process.exit(0);
}
const value = match[1].trim().replace(/^["']|["']$/g, "");
try {
  const u = new URL(value);
  console.log(`host=${u.hostname} port=${u.port || "(default)"} db=${u.pathname}`);
} catch {
  console.log("parse_fail");
}
