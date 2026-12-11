import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { BRAND } from "@/lib/constants";
import { SocialLinks } from "@/components/layout/social-links";
import { TodayDate } from "@/components/layout/today-date";

type TopBarProps = {
  settings: {
    tagline?: string | null;
    contactemail?: string | null;
    contactphone?: string | null;
    contactphonealt?: string | null;
    facebookurl?: string | null;
    instagramurl?: string | null;
    twitterurl?: string | null;
    youtubeurl?: string | null;
    youtubchannelurl?: string | null;
  } | null;
};

export function TopBar({ settings }: TopBarProps) {
  return (
    <div className="bg-deep text-xs text-white/85">
      <div className="container-page flex min-h-9 items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <TodayDate className="hidden truncate sm:inline" />
          <span className="truncate font-semibold tracking-wider text-white sm:border-l sm:border-white/25 sm:pl-3">
            {settings?.tagline || BRAND.tagline}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-4">
          {settings?.contactemail && (
            <a
              href={`mailto:${settings.contactemail}`}
              className="hidden items-center gap-1.5 hover:text-white lg:inline-flex"
            >
              <Mail className="size-3.5" aria-hidden="true" />
              {settings.contactemail}
            </a>
          )}
          {settings?.contactphone && (
            <a
              href={`tel:${settings.contactphone.replace(/\s+/g, "")}`}
              className="hidden items-center gap-1.5 hover:text-white md:inline-flex"
              title="Channel phone"
            >
              <Phone className="size-3.5" aria-hidden="true" />
              {settings.contactphone}
            </a>
          )}
          {settings?.contactphonealt && (
            <a
              href={`tel:${settings.contactphonealt.replace(/\s+/g, "")}`}
              className="hidden items-center gap-1.5 hover:text-white xl:inline-flex"
              title="Tirupati Rao"
            >
              <Phone className="size-3.5" aria-hidden="true" />
              {settings.contactphonealt}
            </a>
          )}
          <SocialLinks
            settings={settings}
            itemClassName="size-7 text-white/85 hover:bg-white/10 hover:text-white"
          />
          <Link
            href="/advertise-with-us"
            className="hidden rounded bg-brand px-2.5 py-1 font-semibold text-white hover:bg-brand/90 sm:inline-block"
          >
            Advertise
          </Link>
        </div>
      </div>
    </div>
  );
}
