import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function absoluteUrl(path = "") {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  if (!path) return base;
  return `${base.replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}`;
}

export function formatDate(
  date: Date | string | null | undefined,
  options: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "short",
    year: "numeric",
  },
) {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-IN", options).format(d);
}

export function formatDateTime(date: Date | string | null | undefined) {
  return formatDate(date, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Digits only, for tel: links. */
export function phoneDigits(phone: string) {
  return phone.replace(/\D/g, "");
}

/** WhatsApp click-to-chat URL (international digits, no +). */
export function whatsappUrl(phone: string, text?: string) {
  const digits = phoneDigits(phone);
  const base = `https://wa.me/${digits}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export function extractYoutubeId(url: string): string | null {
  const raw = url.trim();
  if (!raw) return null;
  // Allow pasting a bare video / live stream ID.
  if (/^[\w-]{11}$/.test(raw)) return raw;
  try {
    const u = new URL(raw);
    if (u.hostname.includes("youtu.be")) {
      return u.pathname.replace("/", "").split("/")[0] || null;
    }
    if (u.searchParams.get("v")) return u.searchParams.get("v");
    const embed = u.pathname.match(/\/embed\/([^/]+)/);
    if (embed && embed[1] !== "live_stream") return embed[1];
    const live = u.pathname.match(/\/live\/([^/?]+)/);
    if (live) return live[1];
    const shorts = u.pathname.match(/\/shorts\/([^/]+)/);
    if (shorts) return shorts[1];
    return null;
  } catch {
    return null;
  }
}

const YT_CHANNEL_ID = /^UC[\w-]{22}$/;

export type YoutubeEmbedTarget =
  | { kind: "video"; id: string }
  | { kind: "channel"; id: string };

/**
 * Resolve a Live TV / YouTube URL to either a video id or a channel id.
 * Channel targets use YouTube’s `embed/live_stream?channel=` player.
 */
export function resolveYoutubeEmbed(url: string): YoutubeEmbedTarget | null {
  const raw = url.trim();
  if (!raw) return null;
  if (YT_CHANNEL_ID.test(raw)) return { kind: "channel", id: raw };
  if (/^[\w-]{11}$/.test(raw)) return { kind: "video", id: raw };

  try {
    const u = new URL(raw);
    const channelParam = u.searchParams.get("channel");
    if (channelParam && YT_CHANNEL_ID.test(channelParam)) {
      return { kind: "channel", id: channelParam };
    }
    const channelPath = u.pathname.match(/\/channel\/(UC[\w-]{22})/);
    if (channelPath) return { kind: "channel", id: channelPath[1] };
    const videoId = extractYoutubeId(raw);
    if (videoId) return { kind: "video", id: videoId };
    return null;
  } catch {
    return null;
  }
}

export function youtubeThumbnail(videoId: string) {
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

export function createSlug(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\u0c00-\u0c7f\s-]/gi, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 160);
}
