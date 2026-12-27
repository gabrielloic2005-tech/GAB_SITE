import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Clock,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  ReceiptText,
  ShieldCheck,
  Star
} from 'lucide-react';
import { getSettings, hoursLines } from '@/lib/settings';
import { STORE_MAP } from '@/lib/constants';
import { waLink } from '@/lib/text';
import { InquiryForm } from '@/components/public/InquiryForm';
import { WhatsAppIcon } from '@/components/public/WhatsAppIcon';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact — Visit our Kakkanad Kitchenware Store or Request a Quote',
  description:
    'Contact NPS Metals Tower on Mavelipuram Rd, Thrikkakara, Kakkanad, Kochi for cookware, kitchenware and catering supply quotations. Call or WhatsApp +91 90742 27563, email or send your list through the quote form.'
};

export default async function ContactPage() {
  const settings = await getSettings();
  const hours = hoursLines(settings.businessHours);
  const phoneHref = `tel:${settings.phone.replace(/[^\d+]/g, '')}`;
  const mapSrc = STORE_MAP.embedUrl;
  const waGeneral = waLink(
    settings.whatsapp,
    `Hello ${settings.companyName}, I would like a quotation for kitchenware. My requirement: `
  );

  return (
    <>
      {/* Page header */}
      <section className="relative overflow-hidden bg-ink-900 text-white">
        <div className="hero-grid-bg absolute inset-0" aria-hidden="true" />
        <div className="steel-sheen absolute inset-0" aria-hidden="true" />
        <div className="container-x relative py-10 lg:py-14">
          <nav className="flex items-center gap-2 text-xs text-steel-400" aria-label="Breadcrumb">
            <Link href="/" className="transition hover:text-amber-300">Home</Link>
            <span aria-hidden="true">/</span>
            <span className="text-steel-200">Contact</span>
          </nav>
          <div className="mt-4 max-w-2xl">
            <p className="eyebrow text-amber-400">Contact &amp; enquiries</p>
            <h1 className="mt-2 font-display text-4xl font-semibold uppercase tracking-wide sm:text-5xl">
              Talk to the store
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-steel-300">
              Call, WhatsApp, email or send the quote form below. Share the product, size or capacity and quantity and we&apos;ll
              come back with price, bulk discount if any and availability.
            </p>
          </div>
        </div>
      </section>

      {/* Contact cards + form */}
      <section className="bg-steel-50 py-12 lg:py-16">
        <div className="container-x grid gap-8 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-10">
          {/* Left: details */}
          <div className="space-y-5">
            <div className="card-industrial overflow-hidden">
              <div className="hazard-stripes h-1.5" aria-hidden="true" />
              <div className="space-y-5 p-6">
                <div>
                  <p className="eyebrow text-amber-600">Store &amp; showroom</p>
                  <h2 className="mt-1.5 font-display text-2xl font-semibold uppercase tracking-wide text-ink-900">
                    {settings.companyName}
                  </h2>
                  {settings.tagline && <p className="mt-1 text-sm text-steel-500">{settings.tagline}</p>}
                  <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
                    {STORE_MAP.rating} / 5 on Google · {STORE_MAP.reviewCount} reviews
                  </p>
                </div>

                <ul className="space-y-4 text-sm">
                  <li className="flex gap-3.5">
                    <span className="grid h-9 w-9 flex-none place-items-center rounded-md bg-amber-100 text-amber-700">
                      <MapPin className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-steel-500">Address</p>
                      <p className="mt-0.5 leading-relaxed text-ink-900">{settings.address}</p>
                    </div>
                  </li>
                  <li className="flex gap-3.5">
                    <span className="grid h-9 w-9 flex-none place-items-center rounded-md bg-amber-100 text-amber-700">
                      <Phone className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-steel-500">Phone / WhatsApp</p>
                      <a href={phoneHref} className="mt-0.5 block font-semibold text-ink-900 hover:text-amber-700">
                        {settings.phone}
                      </a>
                    </div>
                  </li>
                  <li className="flex gap-3.5">
                    <span className="grid h-9 w-9 flex-none place-items-center rounded-md bg-amber-100 text-amber-700">
                      <Mail className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-steel-500">Email</p>
                      <a href={`mailto:${settings.email}`} className="mt-0.5 block break-all font-semibold text-ink-900 hover:text-amber-700">
                        {settings.email}
                      </a>
                    </div>
                  </li>
                  <li className="flex gap-3.5">
                    <span className="grid h-9 w-9 flex-none place-items-center rounded-md bg-amber-100 text-amber-700">
                      <Clock className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-steel-500">Business hours</p>
                      <div className="mt-0.5 space-y-0.5 leading-relaxed text-ink-900">
                        {hours.map((line) => (
                          <p key={line}>{line}</p>
                        ))}
                      </div>
                    </div>
                  </li>
                  {settings.gstin && (
                    <li className="flex gap-3.5">
                      <span className="grid h-9 w-9 flex-none place-items-center rounded-md bg-amber-100 text-amber-700">
                        <ReceiptText className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-steel-500">GSTIN</p>
                        <p className="mt-0.5 font-mono font-semibold tracking-wide text-ink-900">{settings.gstin}</p>
                      </div>
                    </li>
                  )}
                </ul>

                <div className="grid gap-2.5 border-t border-dashed border-steel-200 pt-5 sm:grid-cols-2">
                  <a href={waGeneral} target="_blank" rel="noopener noreferrer" className="btn btn-wa btn-sm">
                    <WhatsAppIcon />
                    WhatsApp us
                  </a>
                  <a href={phoneHref} className="btn btn-dark btn-sm">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    Call now
                  </a>
                </div>
              </div>
            </div>

            {/* Map */}
            <div className="card-industrial overflow-hidden">
              <div className="flex items-center justify-between gap-3 border-b border-steel-200 px-5 py-3.5">
                <p className="flex items-center gap-2 text-sm font-semibold text-ink-900">
                  <MapPin className="h-4 w-4 text-amber-600" aria-hidden="true" />
                  Find us in Kakkanad
                </p>
                <a
                  href={STORE_MAP.listingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-amber-700 hover:text-amber-800"
                >
                  Open in Maps
                </a>
              </div>
              <div className="aspect-[16/10] w-full bg-steel-100">
                <iframe
                  title={`Map showing ${settings.companyName} at ${settings.address}`}
                  src={mapSrc}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-full w-full border-0"
                />
              </div>
              <p className="border-t border-steel-200 px-5 py-3 text-xs leading-relaxed text-steel-500">
                {settings.address}
              </p>
            </div>

            <div className="rounded-xl border border-steel-200 bg-white p-5">
              <p className="flex items-center gap-2 text-sm font-semibold text-ink-900">
                <ShieldCheck className="h-4 w-4 text-amber-600" aria-hidden="true" />
                What happens after you send an enquiry?
              </p>
              <ol className="mt-3 space-y-2.5 text-sm text-steel-600">
                <li className="flex gap-2.5"><span className="font-display font-semibold text-amber-600">01</span> We check the item on our shelves for the size, capacity or model you need.</li>
                <li className="flex gap-2.5"><span className="font-display font-semibold text-amber-600">02</span> You receive price, bulk discount (if any) and availability.</li>
                <li className="flex gap-2.5"><span className="font-display font-semibold text-amber-600">03</span> Confirm in store pickup or arrange Kerala delivery with a GST bill.</li>
              </ol>
            </div>
          </div>

          {/* Right: form */}
          <div id="quote" className="scroll-mt-28">
            <InquiryForm
              source="CONTACT_PAGE"
              whatsappNumber={settings.whatsapp}
              companyName={settings.companyName}
              title="Request a quotation"
              subtitle="Tell us the product, size or capacity and quantity. Add a delivery location and required-by date if you have one — it helps us confirm stock and delivery accurately."
            />

            <div className="mt-5 flex items-start gap-3 rounded-xl border border-steel-200 bg-white p-4 text-sm text-steel-600">
              <MessageSquareText className="mt-0.5 h-4 w-4 flex-none text-amber-600" aria-hidden="true" />
              <p className="leading-relaxed">
                Have a product photo, brand preference or a full shopping list? Mention it in the requirement and we&apos;ll reply
                on WhatsApp so you can send the list or picture directly.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
