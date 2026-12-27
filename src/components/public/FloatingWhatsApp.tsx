import { waLink } from '@/lib/text';
import { WhatsAppIcon } from './WhatsAppIcon';

/** Floating WhatsApp shortcut shown on all public pages. */
export function FloatingWhatsApp({ whatsapp, companyName }: { whatsapp: string; companyName: string }) {
  return (
    <a
      href={waLink(whatsapp, `Hello ${companyName}, I would like to enquire about cookware & kitchenware.`)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="group fixed bottom-5 right-4 z-40 inline-flex items-center gap-2.5 rounded-full bg-[#128C4A] py-2.5 pl-2.5 pr-4 text-white shadow-[0_16px_36px_-12px_rgba(8,10,12,0.65)] ring-1 ring-black/10 transition hover:bg-[#0E7440] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 sm:bottom-7 sm:right-6"
    >
      <span className="grid h-9 w-9 place-items-center rounded-full bg-white/15">
        <WhatsAppIcon className="h-5 w-5" />
      </span>
      <span className="hidden text-sm font-semibold leading-none sm:inline">WhatsApp us</span>
    </a>
  );
}
