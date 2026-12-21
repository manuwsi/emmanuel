import type { Metadata } from 'next';

const description =
  'MUÉ, un robot de terrain spéculatif et son logiciel de mission : il entre dans une zone volcanique fermée, y laisse quatre instruments qui sont des parties de son corps, et ressort plus léger.';

export const metadata: Metadata = {
  title: 'MUÉ — Robot de terrain et logiciel de mission',
  description,
  openGraph: { title: 'MUÉ — Emmanuel Ijjou', description, url: '/mue', images: [{ url: '/og/mue.jpg', width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image', images: ['/og/mue.jpg'] },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
