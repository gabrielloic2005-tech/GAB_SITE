import Link from 'next/link';
import { BadgeCheck, ClipboardCheck, PackageCheck, ShieldCheck } from 'lucide-react';

export default function NotFound() {
  return (
    <section className="bg-steel-50 py-20 lg:py-28">
      <div className="container-x max-w-2xl text-center">
        <p className="font-display text-7xl font-semibold leading-none text-ink-900/15">404</p>
        <h1 className="mt-4 font-display text-4xl font-semibold uppercase tracking-wide text-ink-900">Page not found</h1>
        <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-steel-600">
          The page or product you were looking for has moved, or is no longer listed. Browse the kitchenware catalog or send us
          your requirement and we&apos;ll help.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/products" className="btn btn-amber">Browse catalog</Link>
          <Link href="/contact#quote" className="btn btn-outline">Request a quote</Link>
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          <span className="chip"><ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Food-grade cookware</span>
          <span className="chip"><BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" /> Genuine brands</span>
          <span className="chip"><ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" /> GST invoice</span>
          <span className="chip"><PackageCheck className="h-3.5 w-3.5" aria-hidden="true" /> In-store pickup &amp; Kerala delivery</span>
        </div>
      </div>
    </section>
  );
}
