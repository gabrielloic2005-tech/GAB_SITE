import type { Metadata } from 'next';
import { Inter, Oswald } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap'
});

const oswald = Oswald({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
  weight: ['400', '500', '600', '700']
});

export const metadata: Metadata = {
  title: {
    default: 'NPS Metals Tower — Kitchenware, Cookware & Kitchen Appliances Store in Kakkanad, Kochi',
    template: '%s | NPS Metals Tower'
  },
  description:
    'NPS Metals Tower is a kitchenware and cookware store on Mavelipuram Rd, Kakkanad, Kochi — stainless steel cookware, pressure cookers, brass & triply utensils, dining sets, mixer grinders and commercial kitchen supplies for homes, caterers and restaurants across Ernakulam & Kerala.',
  keywords: [
    'kitchenware store Kakkanad',
    'cookware shop Kochi',
    'pressure cooker Ernakulam',
    'stainless steel cookware Kakkanad',
    'mixer grinder showroom Kochi',
    'hotel catering supplies Kerala',
    'kitchen appliances Kakkanad'
  ]
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${oswald.variable}`}>
      <body>{children}</body>
    </html>
  );
}
