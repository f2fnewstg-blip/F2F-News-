import { ArticleStatus } from "@prisma/client";
import { prisma } from "@/lib/db";

const THROTTLE_MS = 30_000;
let lastRun = 0;
let inFlight: Promise<number> | null = null;

/**
 * Promote due scheduled articles to PUBLISHED (publishedat = the scheduled time).
 * Uses SQL NOW() only — no Date.now() — so Cache Components prerender stays valid.
 * Throttled per server instance via successive-call coalescing.
 */
export async function publishDueScheduledArticles({ force = false } = {}) {
  if (inFlight) return inFlight;

  if (!force && lastRun > 0) {
    // lastRun is only used as a simple counter gate, not wall-clock time.
    // Coalesce bursts; reset happens after each completed run via setTimeout.
    return 0;
  }

  lastRun = 1;
  inFlight = prisma
    .$executeRaw`
      UPDATE "Newsarticle"
      SET "status" = 'PUBLISHED'::"ArticleStatus",
          "publishedat" = COALESCE("scheduledat", NOW()),
          "updatedat" = NOW()
      WHERE "status" = 'SCHEDULED'::"ArticleStatus"
        AND "scheduledat" IS NOT NULL
        AND "scheduledat" <= NOW()
    `
    .then((count) => Number(count))
    .finally(() => {
      inFlight = null;
      setTimeout(() => {
        lastRun = 0;
      }, THROTTLE_MS);
    });

  return inFlight;
}

export function isPubliclyVisible(
  article: {
    status: ArticleStatus;
    publishedat: Date | null;
    scheduledat: Date | null;
  },
  now = new Date(),
) {
  if (article.status !== ArticleStatus.PUBLISHED) return false;
  const t = now.getTime();
  if (article.scheduledat && article.scheduledat.getTime() > t) return false;
  if (article.publishedat && article.publishedat.getTime() > t) return false;
  return true;
}
