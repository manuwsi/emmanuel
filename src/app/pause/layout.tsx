import type { Metadata } from 'next';

const description =
  'PAUSE, un concept d’accueil façon console pour une bibliothèque Steam : les jeux sont tramés en points, et un jeu délaissé perd ses points. Prototype interactif construit sur une vraie bibliothèque.';

export const metadata: Metadata = {
  title: 'PAUSE — Accueil console pour Steam',
  description,
  openGraph: { title: 'PAUSE — Emmanuel Ijjou', description, url: '/pause', images: [{ url: '/og/pause.jpg', width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image', images: ['/og/pause.jpg'] },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
