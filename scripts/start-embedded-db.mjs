import EmbeddedPostgres from "embedded-postgres";
import path from "node:path";
import { fileURLToPath } from "node:url";
import fs from "node:fs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, "..", ".pgdata");

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const port = Number(process.env.PG_PORT || 5432);
const database = "f2fnews";
const user = "f2fnews";
const password = "f2fnews";

const pg = new EmbeddedPostgres({
  databaseDir: dataDir,
  user,
  password,
  port,
  persistent: true,
  // Force UTF8 so Telugu content can be stored on Windows hosts.
  initdbFlags: ["--encoding=UTF8", "--locale=C"],
  onLog: (msg) => process.stdout.write(String(msg)),
  onError: (msg) => process.stderr.write(String(msg)),
});

async function main() {
  const initializedMarker = path.join(dataDir, "PG_VERSION");
  if (!fs.existsSync(initializedMarker)) {
    console.log("Initializing embedded PostgreSQL...");
    await pg.initialise();
  }

  console.log(`Starting embedded PostgreSQL on port ${port}...`);
  await pg.start();

  try {
    await pg.createDatabase(database);
    console.log(`Database "${database}" created.`);
  } catch {
    console.log(`Database "${database}" already exists.`);
  }

  console.log(
    `DATABASE_URL=postgresql://${user}:${password}@127.0.0.1:${port}/${database}?schema=public`,
  );
  console.log("Embedded PostgreSQL is running. Press Ctrl+C to stop.");

  const stop = async () => {
    console.log("\nStopping embedded PostgreSQL...");
    try {
      await pg.stop();
    } catch (e) {
      console.error(e);
    }
    process.exit(0);
  };

  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
