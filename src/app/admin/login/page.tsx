import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft, CookingPot, ShieldCheck } from 'lucide-react';
import { getAdminSession } from '@/lib/auth';
import { LoginForm } from '@/components/admin/LoginForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin sign in'
};

export default async function AdminLoginPage({
  searchParams
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const session = await getAdminSession();
  if (session) redirect('/admin');

  const sp = await searchParams;
  const next = typeof sp.next === 'string' ? sp.next : '';

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-ink-900 text-white lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="hero-grid-bg absolute inset-0" aria-hidden="true" />
        <div className="steel-sheen absolute inset-0" aria-hidden="true" />
        <div className="absolute -left-24 bottom-10 h-80 w-80 rounded-full bg-amber-500/10 blur-3xl" aria-hidden="true" />

        <Link href="/" className="relative inline-flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-md bg-amber-500 text-ink-950">
            <CookingPot className="h-5 w-5" aria-hidden="true" />
          </span>
          <span>
            <span className="block font-display text-2xl font-bold uppercase leading-none tracking-[0.06em]">NPS Metals Tower</span>
            <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-400">
              Kitchenware store · Kakkanad, Kochi
            </span>
          </span>
        </Link>

        <div className="relative max-w-lg">
          <p className="eyebrow text-amber-400">Staff portal</p>
          <h1 className="mt-4 font-display text-4xl font-semibold uppercase leading-[1.06] tracking-wide xl:text-[46px]">
            Products, quotes and enquiries — <span className="text-amber-400">in one place</span>.
          </h1>
          <p className="mt-5 text-[15px] leading-relaxed text-steel-300">
            Keep the public catalog up to date, track every enquiry from first contact to confirmed order, and update your store
            details without touching the website code.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-steel-200">
            <li className="flex items-center gap-3">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" aria-hidden="true" />
              Publish, feature or hide products instantly
            </li>
            <li className="flex items-center gap-3">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" aria-hidden="true" />
              Move enquiries through New → Contacted → Quoted → Won
            </li>
            <li className="flex items-center gap-3">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" aria-hidden="true" />
              Export your pipeline to CSV for follow-up
            </li>
          </ul>
        </div>

        <p className="relative flex items-center gap-2 text-xs text-steel-400">
          <ShieldCheck className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
          Session-protected area · Sign-in attempts are rate limited
        </p>
      </div>

      {/* Form panel */}
      <div className="flex flex-col justify-center px-4 py-10 sm:px-8 lg:px-14">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-md bg-amber-500 text-ink-950">
                <CookingPot className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="font-display text-xl font-bold uppercase leading-none tracking-[0.06em] text-ink-900">NPS Metals Tower</span>
            </Link>
            <span className="rounded bg-ink-900 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-400">Admin</span>
          </div>

          <div className="card-industrial overflow-hidden">
            <div className="hazard-stripes h-1.5" aria-hidden="true" />
            <div className="p-6 sm:p-8">
              <p className="eyebrow text-amber-600">Admin portal</p>
              <h2 className="mt-1.5 font-display text-3xl font-semibold uppercase leading-none tracking-wide text-ink-900">
                Sign in
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-steel-600">
                Use the administrator credentials configured for this deployment.
              </p>
              <div className="mt-6">
                <LoginForm next={next} />
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between text-xs text-steel-500">
            <Link href="/" className="inline-flex items-center gap-1.5 font-semibold text-steel-600 transition hover:text-ink-900">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to website
            </Link>
            <span>NPS Metals Tower · Kakkanad</span>
          </div>
        </div>
      </div>
    </div>
  );
}
