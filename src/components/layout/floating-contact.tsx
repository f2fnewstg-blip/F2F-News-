import Link from "next/link";
import { Megaphone, Phone } from "lucide-react";
import { phoneDigits, whatsappUrl } from "@/lib/utils";
import { WhatsappIcon } from "@/components/ui/social-icons";

type FloatingContactProps = {
  /** Number used for phone call */
  callPhone?: string | null;
  /** Number used for WhatsApp chat */
  whatsappPhone?: string | null;
};

/**
 * Fixed Book Now + Call + WhatsApp actions.
 * Book Now → advertise enquiry; Call → channel phone; WhatsApp → alternate / MD number.
 */
export function FloatingContact({ callPhone, whatsappPhone }: FloatingContactProps) {
  const call = callPhone?.trim();
  const wa = whatsappPhone?.trim();

  return (
    <div
      className="fixed bottom-5 right-4 z-50 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6"
      aria-label="Quick actions"
    >
      <Link
        href="/advertise-with-us"
        aria-label="Book Now — advertise with F2F News Channel"
        title="Book Now"
        className="inline-flex h-12 items-center gap-2 rounded-full bg-navy px-4 text-sm font-bold uppercase tracking-wide text-white shadow-[0_10px_24px_-8px_rgba(7,27,85,0.75)] transition hover:scale-105 hover:bg-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy sm:h-14 sm:px-5 sm:text-base"
      >
        <Megaphone className="size-5 shrink-0 sm:size-6" aria-hidden="true" />
        Book Now
      </Link>

      {wa && (
        <a
          href={whatsappUrl(wa, "Hello, I contacted you from F2F News Channel website.")}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Chat on WhatsApp: ${wa}`}
          title={`WhatsApp ${wa}`}
          className="flex size-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_10px_24px_-8px_rgba(37,211,102,0.8)] transition hover:scale-105 hover:bg-[#1ebe57] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366] sm:size-14"
        >
          <WhatsappIcon className="size-6 sm:size-7" />
        </a>
      )}
      {call && (
        <a
          href={`tel:${phoneDigits(call)}`}
          aria-label={`Call ${call}`}
          title={`Call ${call}`}
          className="flex size-12 items-center justify-center rounded-full bg-brand text-white shadow-[0_10px_24px_-8px_rgba(237,16,27,0.75)] transition hover:scale-105 hover:bg-[#d40e18] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:size-14"
        >
          <Phone className="size-5 fill-current sm:size-6" aria-hidden="true" />
        </a>
      )}
    </div>
  );
}
