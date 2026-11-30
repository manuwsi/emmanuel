import type { Metadata } from 'next';

const description =
  'Erg, un concept de manchette connectée et d’application de fractionné pour iPhone : une information à la fois, lisible d’un coup d’œil.';

export const metadata: Metadata = {
  title: 'Erg — Manchette de course et iOS',
  description,
  openGraph: { title: 'Erg — Emmanuel Ijjou', description, url: '/erg', images: [{ url: '/og/erg.jpg', width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image', images: ['/og/erg.jpg'] },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
