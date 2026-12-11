import { Phone } from "lucide-react";
import { phoneDigits, whatsappUrl } from "@/lib/utils";
import { WhatsappIcon } from "@/components/ui/social-icons";

type FloatingContactProps = {
  /** Number used for phone call */
  callPhone?: string | null;
  /** Number used for WhatsApp chat */
  whatsappPhone?: string | null;
};

/**
 * Fixed Call + WhatsApp buttons for the two channel numbers.
 * Call → channel phone, WhatsApp → alternate / MD number.
 */
export function FloatingContact({ callPhone, whatsappPhone }: FloatingContactProps) {
  const call = callPhone?.trim();
  const wa = whatsappPhone?.trim();
  if (!call && !wa) return null;

  return (
    <div
      className="fixed bottom-5 right-4 z-50 flex flex-col gap-3 sm:bottom-6 sm:right-6"
      aria-label="Quick contact"
    >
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
