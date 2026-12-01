import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Foil — La carte en lumière (prototype)',
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
