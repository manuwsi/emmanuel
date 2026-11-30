'use client';

import { ReactNode } from 'react';
import Image from 'next/image';

type T = <V,>(fr: V, en: V) => V;

/**
 * The iPhone side of Erg, drawn as live screens rather than pictures: sharp at any size, in the same world as the glass.
 * Every size is set in container units on a 390-point design, so a screen keeps its proportions at any width.
 */
const u = (pt: number) => `${(pt / 390) * 100}cqw`;
const INK = '#0a0a0a';
const MUTE = 'rgba(10,10,10,0.55)';
const LINE = 'rgba(10,10,10,0.12)';
const GLASS = 'radial-gradient(ellipse at 42% 40%, #34353a, #6e7075 70%, #9a9b9f)';
const ROSE = '#de708e';

function Frame({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div className="[container-type:inline-size]" role="img" aria-label={label}>
      <div className="relative overflow-hidden bg-[#f4f5f6] text-[#0a0a0a]" style={{ aspectRatio: '390 / 844', borderRadius: u(46), boxShadow: `inset 0 0 0 1px ${LINE}`, fontFeatureSettings: '"tnum" 1' }}>
        <div className="flex items-center justify-between" style={{ padding: `${u(16)} ${u(30)} 0`, fontSize: u(15), fontWeight: 600 }}>
          <span>9:41</span>
          <span className="flex items-center" style={{ gap: u(5) }} aria-hidden>
            <i className="block rounded-[1px] bg-[#0a0a0a]" style={{ width: u(17), height: u(10) }} />
            <i className="block rounded-[2px] border border-[#0a0a0a]" style={{ width: u(24), height: u(11) }} />
          </span>
        </div>
        <div className="absolute inset-x-0 bottom-0 flex flex-col" style={{ top: u(50), padding: `${u(14)} ${u(22)} ${u(30)}` }}>
          {children}
        </div>
      </div>
    </div>
  );
}

const Btn = ({ children, ghost = false }: { children: ReactNode; ghost?: boolean }) => (
  <div className="flex items-center justify-center font-medium" style={{ height: u(54), borderRadius: u(14), fontSize: u(16), background: ghost ? 'transparent' : INK, color: ghost ? INK : '#fff', boxShadow: ghost ? `inset 0 0 0 1px ${LINE}` : 'none' }}>
    {children}
  </div>
);
const Small = ({ children, c = MUTE }: { children: ReactNode; c?: string }) => <p style={{ fontSize: u(13), color: c, lineHeight: 1.35 }}>{children}</p>;
const Dots = ({ n, of = 8, fast = -1, size = 9 }: { n: number; of?: number; fast?: number; size?: number }) => (
  <span className="flex items-center" style={{ gap: u(size * 0.55) }} aria-hidden>
    {Array.from({ length: of }, (_, i) => (
      <i key={i} className="block rounded-full" style={{ width: u(size), height: u(size), background: i === fast ? 'transparent' : i < n ? 'currentColor' : 'transparent', boxShadow: i === fast ? `inset 0 0 0 ${u(1.6)} ${ROSE}` : i < n ? 'none' : `inset 0 0 0 ${u(1.3)} currentColor` }} />
    ))}
  </span>
);

export function PhoneHome({ t }: { t: T }) {
  return (
    <Frame label={t('Écran iPhone : accueil, la séance d’hier prête à partir', 'iPhone screen: home, yesterday’s session ready to go')}>
      <Small>{t('Lundi 16 novembre', 'Monday 16 November')}</Small>
      <p className="font-medium" style={{ fontSize: u(28), lineHeight: 1.1, letterSpacing: '-0.02em', marginTop: u(6) }}>{t('Prêt pour ton fractionné ?', 'Ready for your intervals?')}</p>
      <div className="text-white" style={{ background: GLASS, borderRadius: u(22), padding: u(18), marginTop: u(20) }}>
        <Small c="rgba(255,255,255,0.75)">{t('Ta dernière séance · 9 nov.', 'Your last session · 9 Nov')}</Small>
        <p style={{ fontSize: u(46), fontWeight: 300, letterSpacing: '-0.03em', lineHeight: 1.05, marginTop: u(6) }}>8 × 400 m</p>
        <Small c="rgba(255,255,255,0.85)">{t('4:00 /km · récup 1:00', '4:00 /km · recovery 1:00')}</Small>
        <div className="flex items-center" style={{ gap: u(10), marginTop: u(14) }}>
          <Dots n={6} size={8} />
          <Small c="rgba(255,255,255,0.85)">{t('6/8 dans la cible', '6/8 on target')}</Small>
        </div>
      </div>
      <p className="font-medium" style={{ fontSize: u(14), marginTop: u(20) }}>{t('Ajuster d’un geste', 'Adjust in one gesture')}</p>
      <div className="grid grid-cols-3" style={{ gap: u(8), marginTop: u(10) }}>
        {[t('+1 répétition', '+1 rep'), t('−5 s /km', '−5 s /km'), t('Récup +15 s', 'Rest +15 s')].map((x) => (
          <span key={x} className="flex items-center justify-center text-center" style={{ height: u(42), borderRadius: u(12), boxShadow: `inset 0 0 0 1px ${LINE}`, fontSize: u(13) }}>{x}</span>
        ))}
      </div>
      <div style={{ marginTop: u(14) }}><Btn>{t('Envoyer au poignet', 'Send to the wrist')}</Btn></div>
      <div className="flex items-center justify-between" style={{ marginTop: u(26), paddingTop: u(14), borderTop: `1px solid ${LINE}` }}>
        <p className="font-medium" style={{ fontSize: u(15) }}>{t('Autres séances', 'Other sessions')}</p>
        <span className="font-medium text-white" style={{ background: INK, borderRadius: u(10), padding: `${u(7)} ${u(12)}`, fontSize: u(13) }}>{t('Créer', 'Create')}</span>
      </div>
      {[['6 × 1000 m', t('4:15 /km · récup 2:00', '4:15 /km · rest 2:00')], [t('Pyramide', 'Pyramid'), '200 · 400 · 600 · 400 · 200 m']].map(([a, b]) => (
        <div key={a} className="flex items-center justify-between" style={{ marginTop: u(14) }}>
          <div><p style={{ fontSize: u(16) }}>{a}</p><Small>{b}</Small></div>
          <span style={{ fontSize: u(18), color: MUTE }}>›</span>
        </div>
      ))}
    </Frame>
  );
}

export function PhoneEdit({ t }: { t: T }) {
  const v = (x: string, on = false) => (
    <span style={on ? { background: INK, color: '#fff', borderRadius: u(8), padding: `0 ${u(7)}` } : { boxShadow: `inset 0 -${u(2)} 0 ${INK}` }}>{x}</span>
  );
  return (
    <Frame label={t('Écran iPhone : la séance écrite comme une phrase, chaque valeur se touche pour être modifiée', 'iPhone screen: the session written as a sentence, each value touched to change it')}>
      <div className="flex items-center" style={{ gap: u(10) }}>
        <span className="flex items-center justify-center rounded-full" style={{ width: u(34), height: u(34), boxShadow: `inset 0 0 0 1px ${LINE}`, fontSize: u(18) }}>‹</span>
        <Small c={INK}>{t('Ajuster la séance', 'Adjust the session')}</Small>
      </div>
      <p style={{ fontSize: u(34), lineHeight: 1.32, letterSpacing: '-0.02em', marginTop: u(22) }}>
        {v('8', true)} × {v('400 m')} {t('à', 'at')} {v('4:00 /km')}, {t('récup', 'rest')} {v('1:00')}
      </p>
      <div className="flex flex-col items-center" style={{ marginTop: u(26), paddingTop: u(18), borderTop: `1px solid ${LINE}` }}>
        <p className="font-medium" style={{ fontSize: u(14) }}>{t('Répétitions', 'Repetitions')}</p>
        <div className="flex items-center" style={{ gap: u(26), marginTop: u(10) }}>
          {['−', '8', '+'].map((x, i) => (i === 1 ? <span key={x} style={{ fontSize: u(56), fontWeight: 300 }}>{x}</span> : <span key={x} className="flex items-center justify-center rounded-full" style={{ width: u(46), height: u(46), boxShadow: `inset 0 0 0 1px ${LINE}`, fontSize: u(22) }}>{x}</span>))}
        </div>
        <Small>{t('La dernière fois : 8', 'Last time: 8')}</Small>
      </div>
      <div style={{ marginTop: u(22), paddingTop: u(16), borderTop: `1px solid ${LINE}` }}>
        <div className="flex justify-between"><p className="font-medium" style={{ fontSize: u(14) }}>{t('Déroulé', 'Outline')}</p><Small>{t('≈ 40 min · 3,2 km d’effort', '≈ 40 min · 3.2 km of effort')}</Small></div>
        <div className="flex items-center" style={{ gap: u(4), marginTop: u(12) }}>
          <i className="block rounded-full bg-black/20" style={{ width: u(40), height: u(10) }} />
          {Array.from({ length: 15 }, (_, i) => <i key={i} className="block rounded-full" style={{ width: i % 2 ? u(8) : u(13), height: i % 2 ? u(6) : u(13), background: i % 2 ? 'rgba(10,10,10,0.25)' : INK }} />)}
          <i className="block rounded-full bg-black/20" style={{ width: u(40), height: u(10) }} />
        </div>
        {[t('Échauffement 10 min', 'Warm-up 10 min'), t('Retour au calme 10 min', 'Cool-down 10 min')].map((x) => (
          <div key={x} className="flex items-center justify-between" style={{ marginTop: u(14) }}>
            <span style={{ fontSize: u(15) }}>{x}</span>
            <span className="flex items-center justify-center text-white" style={{ width: u(24), height: u(24), borderRadius: u(6), background: INK, fontSize: u(14) }}>✓</span>
          </div>
        ))}
      </div>
      <div className="mt-auto"><Btn>{t('Envoyer au poignet', 'Send to the wrist')}</Btn></div>
    </Frame>
  );
}

export function PhoneSent({ t }: { t: T }) {
  return (
    <Frame label={t('Écran iPhone : la séance est au poignet, les trois vibrations à connaître', 'iPhone screen: the session is on the wrist, the three vibrations to know')}>
      <Small c={INK}><span className="block text-center">{t('Séance envoyée', 'Session sent')}</span></Small>
      <div style={{ margin: `${u(26)} ${u(-4)} 0` }}>
        <Image src="/elan/w2/01-jour.webp" alt="" width={1040} height={440} sizes="300px" className="block h-auto w-full" />
      </div>
      <p className="text-center font-medium" style={{ fontSize: u(28), letterSpacing: '-0.02em', marginTop: u(24) }}>{t('C’est à ton poignet', 'It’s on your wrist')}</p>
      <Small><span className="block text-center">{t('Appuie sur Start quand tu es prêt. Tu n’as plus besoin du téléphone.', 'Press Start when you are ready. You no longer need the phone.')}</span></Small>
      <div style={{ marginTop: u(24), paddingTop: u(14), borderTop: `1px solid ${LINE}` }}>
        <p className="font-medium" style={{ fontSize: u(14) }}>{t('Les signaux à connaître', 'The signals to know')}</p>
        {[
          [<span key="a" className="flex" style={{ gap: u(4) }}>{[0, 1, 2].map((i) => <i key={i} className="block rounded-full bg-[#0a0a0a]" style={{ width: u(8), height: u(8) }} />)}</span>, t('3 courtes', '3 short'), t('ça va changer', 'about to change')],
          [<i key="b" className="block rounded-full bg-[#0a0a0a]" style={{ width: u(26), height: u(8) }} />, t('1 longue', '1 long'), t('ça change', 'it changes')],
          [<span key="c" className="flex" style={{ gap: u(4) }}>{[0, 1].map((i) => <i key={i} className="block rounded-full" style={{ width: u(8), height: u(8), boxShadow: `inset 0 0 0 ${u(1.4)} ${INK}` }} />)}</span>, t('2 rapides', '2 quick'), t('hors cible', 'off target')],
        ].map(([g, a, b], i) => (
          <div key={i} className="grid items-center" style={{ gridTemplateColumns: `${u(44)} 1fr auto`, marginTop: u(12), fontSize: u(15) }}>
            {g}
            <span>{a}</span>
            <span style={{ color: MUTE }}>{b}</span>
          </div>
        ))}
      </div>
      <div className="mt-auto flex flex-col" style={{ gap: u(10) }}>
        <Btn>{t('Terminé', 'Done')}</Btn>
        <Btn ghost>{t('Modifier la séance', 'Edit the session')}</Btn>
      </div>
    </Frame>
  );
}

export function PhoneSummary({ t }: { t: T }) {
  const reps: [string, string, boolean][] = [
    ['4:01', '+1 s', false], ['4:00', '0 s', false], ['3:59', '−1 s', false], ['4:00', '0 s', false],
    ['3:48', '−12 s', true], ['4:02', '+2 s', false], ['4:03', '+3 s', false], ['4:04', '+4 s', false],
  ];
  return (
    <Frame label={t('Écran iPhone : le résumé, le verdict d’abord, puis chaque répétition', 'iPhone screen: the summary, the verdict first, then each repetition')}>
      <Small>{t('Lundi 16 novembre · 8 × 400 m à 4:00 /km', 'Monday 16 November · 8 × 400 m at 4:00 /km')}</Small>
      <div className="text-white" style={{ background: GLASS, borderRadius: u(22), padding: u(18), marginTop: u(12) }}>
        <Small c="rgba(255,255,255,0.8)">{t('Séance réussie', 'Session done')}</Small>
        <p style={{ fontSize: u(84), fontWeight: 300, lineHeight: 1, letterSpacing: '-0.04em', marginTop: u(4) }}>7<span style={{ fontSize: u(26) }}>/8</span></p>
        <Small c="rgba(255,255,255,0.85)">{t('répétitions dans la cible', 'repetitions on target')}</Small>
        <div style={{ marginTop: u(14) }}><Dots n={8} fast={4} size={10} /></div>
      </div>
      <div className="flex justify-between" style={{ marginTop: u(18) }}>
        <p className="font-medium" style={{ fontSize: u(14) }}>{t('Par répétition', 'By repetition')}</p>
        <Small>{t('cible 4:00 ± 5 s', 'target 4:00 ± 5 s')}</Small>
      </div>
      {reps.map(([p, g, fast], i) => (
        <div key={i} className="grid items-center" style={{ gridTemplateColumns: `${u(22)} ${u(60)} 1fr auto`, marginTop: u(7), fontSize: u(14) }}>
          <span style={{ color: MUTE }}>{i + 1}</span>
          <span className="font-medium">{p}</span>
          <span style={{ color: MUTE }}>{g}</span>
          {fast ? <span style={{ fontSize: u(11), color: ROSE, boxShadow: `inset 0 0 0 1px ${ROSE}`, borderRadius: u(6), padding: `${u(1)} ${u(6)}` }}>{t('trop vite', 'too fast')}</span> : <i className="block rounded-full bg-[#0a0a0a]" style={{ width: u(7), height: u(7) }} />}
        </div>
      ))}
      <div style={{ marginTop: u(16), paddingTop: u(12), borderTop: `1px solid ${LINE}` }}>
        <p className="font-medium" style={{ fontSize: u(14) }}>{t('À retenir', 'To remember')}</p>
        <p style={{ fontSize: u(14), lineHeight: 1.4, marginTop: u(4) }}>{t('Tu es parti trop vite sur la cinquième, et les trois dernières ralentissent. Vise 4:00 dès les premiers mètres de chaque répétition.', 'You went off too fast on the fifth, and the last three slow down. Aim for 4:00 from the first metres of each repetition.')}</p>
      </div>
      <div className="mt-auto"><Btn>{t('Voir ma progression', 'See my progress')}</Btn></div>
    </Frame>
  );
}

export function PhoneProgress({ t }: { t: T }) {
  const rows: [string, number][] = [[t('19 oct.', '19 Oct'), 4], [t('26 oct.', '26 Oct'), 5], [t('2 nov.', '2 Nov'), 6], [t('9 nov.', '9 Nov'), 6], [t('16 nov.', '16 Nov'), 7]];
  return (
    <Frame label={t('Écran iPhone : la progression sur cinq séances, et deux façons de monter d’un cran', 'iPhone screen: progress over five sessions, and two ways to step up')}>
      <div className="flex items-center" style={{ gap: u(10) }}>
        <span className="flex items-center justify-center rounded-full" style={{ width: u(34), height: u(34), boxShadow: `inset 0 0 0 1px ${LINE}`, fontSize: u(18) }}>‹</span>
        <Small c={INK}>{t('Progression · 8 × 400 m', 'Progress · 8 × 400 m')}</Small>
      </div>
      <p className="font-medium" style={{ fontSize: u(28), lineHeight: 1.12, letterSpacing: '-0.02em', marginTop: u(20) }}>{t('De 4 à 7 répétitions dans la cible, en 5 séances', 'From 4 to 7 repetitions on target, in 5 sessions')}</p>
      <div className="flex justify-between" style={{ marginTop: u(22), paddingTop: u(14), borderTop: `1px solid ${LINE}` }}>
        <p className="font-medium" style={{ fontSize: u(14) }}>{t('Tes 5 dernières séances', 'Your last 5 sessions')}</p>
        <Small>{t('cible 4:00 /km', 'target 4:00 /km')}</Small>
      </div>
      {rows.map(([d, n], i) => (
        <div key={d} className="grid items-center" style={{ gridTemplateColumns: `${u(78)} 1fr auto`, marginTop: u(14), fontSize: u(15), fontWeight: i === rows.length - 1 ? 500 : 400 }}>
          <span>{d}</span>
          <Dots n={n} size={10} />
          <span>{n}/8</span>
        </div>
      ))}
      <div style={{ marginTop: u(24), paddingTop: u(14), borderTop: `1px solid ${LINE}` }}>
        <p className="font-medium" style={{ fontSize: u(14) }}>{t('Et maintenant ?', 'What next?')}</p>
        <p style={{ fontSize: u(14), lineHeight: 1.4, marginTop: u(4), color: MUTE }}>{t('Tu tiens cette séance. Deux façons de monter d’un cran :', 'You hold this session. Two ways to step up:')}</p>
        <div className="grid grid-cols-2" style={{ gap: u(10), marginTop: u(12) }}>
          {['9 × 400 m', '3:55 /km'].map((x) => <span key={x} className="flex items-center justify-center" style={{ height: u(48), borderRadius: u(12), boxShadow: `inset 0 0 0 1px ${LINE}`, fontSize: u(15) }}>{x}</span>)}
        </div>
      </div>
      <div className="mt-auto"><Btn>{t('Préparer la prochaine séance', 'Prepare the next session')}</Btn></div>
    </Frame>
  );
}
