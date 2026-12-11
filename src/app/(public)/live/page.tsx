import type { Metadata } from "next";
import { ExternalLink, Radio } from "lucide-react";
import { BRAND } from "@/lib/constants";
import { cachedSettings } from "@/lib/data";
import { buildMetadata } from "@/lib/seo";
import { resolveYoutubeEmbed, cn } from "@/lib/utils";
import { Breadcrumb } from "@/components/news/breadcrumb";
import { EmptyState } from "@/components/news/empty-state";
import { LivePlayer } from "@/components/videos/live-player";
import { YoutubeIcon } from "@/components/ui/social-icons";
import { buttonVariants } from "@/components/ui/button";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await cachedSettings();
  const title = settings?.livetvtitle?.trim() || "Live TV";
  return buildMetadata({
    title,
    description: `Watch ${settings?.websitename || BRAND.name} Live TV on YouTube.`,
    path: "/live",
  });
}

export default async function LivePage() {
  const settings = await cachedSettings();
  const name = settings?.websitename || BRAND.name;
  const title = settings?.livetvtitle?.trim() || "Live TV";
  const enabled = Boolean(settings?.livetvenabled);
  const embed = settings?.livetvyoutubeurl
    ? resolveYoutubeEmbed(settings.livetvyoutubeurl)
    : null;
  const channelUrl =
    settings?.youtubchannelurl?.trim() || settings?.youtubeurl?.trim() || null;

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-deep via-navy to-[#0b2f7a] text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle at 12% 20%, #ed101b 0%, transparent 32%), radial-gradient(circle at 88% 0%, #0755d9 0%, transparent 34%)",
          }}
        />
        <div className="container-page relative py-11 sm:py-14">
          <Breadcrumb tone="dark" items={[{ label: "Live TV", href: "/live" }]} />
          <div className="mt-8 max-w-2xl lg:mt-10">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-white/60">
              <Radio className="size-3.5 text-brand" aria-hidden="true" />
              On air
            </p>
            <h1 className="mt-3 font-serif text-4xl font-bold tracking-tight text-white sm:text-5xl">
              {title}
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
              Watch {name} live coverage and broadcasts. Stream opens below when Live TV is enabled
              in the newsroom.
            </p>
          </div>
        </div>
      </section>

      <div className="container-page py-10 sm:py-14">
        {enabled && embed ? (
          <div className="mx-auto max-w-5xl space-y-6">
            <LivePlayer
              videoId={embed.kind === "video" ? embed.id : null}
              channelId={embed.kind === "channel" ? embed.id : null}
              title={title}
              autoplay={false}
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                If the stream is offline, YouTube will show the latest available broadcast.
              </p>
              {channelUrl && (
                <a
                  href={channelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-2")}
                >
                  <YoutubeIcon className="size-4" />
                  Open channel
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        ) : (
          <EmptyState
            title="Live TV is not on air right now"
            description="Check back soon, or browse the latest video reports from the newsroom."
            actionHref="/videos"
            actionLabel="Watch videos"
          />
        )}
      </div>
    </>
  );
}
