'use client';

import { useCallback } from 'react';
import { useLang } from '@/components/i18n';

const NB = String.fromCharCode(0xa0); // espace insécable

/**
 * Typographie française : insécable devant : ; ? ! » et après «, dans les milliers,
 * entre un nombre et son unité, entre un signe et son nombre. Aucune ligne ne commence par « € » ou « : ».
 */
export const fr = (s: string) =>
  s
    .replace(/ ([:;?!»])/g, NB + '$1')
    .replace(/« /g, '«' + NB)
    .replace(/(\d) (?=\d{3}(?!\d))/g, '$1' + NB)
    .replace(/(\d) ([€%¥])/g, '$1' + NB + '$2')
    .replace(/([−+]) (?=\d)/g, '$1' + NB);

/** Comme useT(), avec la typographie française appliquée aux chaînes. */
export function useTT() {
  const { lang } = useLang();
  return useCallback(<T,>(f: T, e: T): T => (lang === 'fr' ? (typeof f === 'string' ? (fr(f) as unknown as T) : f) : e), [lang]);
}
