import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ensureBootstrapContent } from "@/lib/bootstrap";

/** Public health check — confirms DB connectivity and content counts (no secrets). */
export async function GET() {
  const hasDatabaseUrl = Boolean(process.env.DATABASE_URL?.trim());

  try {
    await prisma.$queryRaw`SELECT 1`;
    await ensureBootstrapContent();

    const [categories, articles, videos] = await Promise.all([
      prisma.category.count(),
      prisma.newsarticle.count({ where: { status: "PUBLISHED" } }),
      prisma.video.count({ where: { ispublished: true } }),
    ]);

    return NextResponse.json({
      ok: true,
      database: "connected",
      hasDatabaseUrl,
      categories,
      articles,
      videos,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        database: "error",
        hasDatabaseUrl,
        message: error instanceof Error ? error.message : "Database unavailable",
      },
      { status: 503 },
    );
  }
}
