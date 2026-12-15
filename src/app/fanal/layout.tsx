import type { Metadata } from 'next';

const description =
  'Fanal, un concept de suivi d’ultra-trail de nuit : un écran de poste de course, une app pour le coureur et une app pour ses proches. Un coureur, c’est un dernier point sûr, et une zone qui s’élargit avec le silence.';

export const metadata: Metadata = {
  title: 'Fanal — Suivre un ultra-trail de nuit',
  description,
  openGraph: { title: 'Fanal — Emmanuel Ijjou', description, url: '/fanal', images: [{ url: '/og/fanal.jpg', width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image', images: ['/og/fanal.jpg'] },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
