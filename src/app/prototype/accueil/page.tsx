import type { Metadata } from 'next';
import Instrument from './Instrument';

// Prototype hors production : ni listé, ni indexé.
export const metadata: Metadata = {
  title: 'Accueil — prototype',
  robots: { index: false, follow: false },
};

export default function Page() {
  return <Instrument />;
}
