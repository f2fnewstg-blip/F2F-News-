import Image from "next/image";
import Link from "next/link";
import { BRAND } from "@/lib/constants";
import { cn } from "@/lib/utils";

/**
 * The supplied logo is a 1024x1024 canvas with generous white padding. The
 * wrapper crops that padding (overflow-hidden + object-cover) - the artwork is
 * never stretched. A custom logo uploaded in settings is shown with
 * object-contain instead, since its padding is unknown.
 */
export function SiteLogo({
  src,
  name,
  className,
}: {
  src?: string | null;
  name?: string | null;
  className?: string;
}) {
  const logo = src || BRAND.logo;
  const isDefault = logo === BRAND.logo;

  return (
    <Link
      href="/"
      aria-label={`${name || BRAND.name} - home`}
      className={cn("relative block h-[54px] w-[100px] shrink-0 overflow-hidden sm:h-[68px] sm:w-[124px]", className)}
    >
      <Image
        src={logo}
        alt={name || BRAND.name}
        fill
        priority
        sizes="124px"
        className={isDefault ? "object-cover" : "object-contain"}
        style={isDefault ? { objectPosition: "50% 62%" } : undefined}
      />
    </Link>
  );
}
