import { cn } from "@/lib/utils";
import {
  FacebookIcon,
  InstagramIcon,
  XIcon,
  YoutubeIcon,
} from "@/components/ui/social-icons";

type SocialSettings = {
  facebookurl?: string | null;
  instagramurl?: string | null;
  twitterurl?: string | null;
  youtubeurl?: string | null;
  youtubchannelurl?: string | null;
} | null;

/** Only renders networks that have a URL configured in the CMS settings. */
export function SocialLinks({
  settings,
  className,
  itemClassName,
}: {
  settings: SocialSettings;
  className?: string;
  itemClassName?: string;
}) {
  const items = [
    { href: settings?.facebookurl, label: "Facebook", Icon: FacebookIcon },
    { href: settings?.instagramurl, label: "Instagram", Icon: InstagramIcon },
    { href: settings?.twitterurl, label: "X (Twitter)", Icon: XIcon },
    { href: settings?.youtubchannelurl || settings?.youtubeurl, label: "YouTube", Icon: YoutubeIcon },
  ].filter((i): i is typeof i & { href: string } => Boolean(i.href));

  if (items.length === 0) return null;

  return (
    <ul className={cn("flex items-center gap-1", className)}>
      {items.map(({ href, label, Icon }) => (
        <li key={label}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className={cn(
              "inline-flex size-8 items-center justify-center rounded-full transition-colors",
              itemClassName,
            )}
          >
            <Icon className="size-4" />
          </a>
        </li>
      ))}
    </ul>
  );
}
