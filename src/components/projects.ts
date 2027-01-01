export type Project = {
  title: { fr: string; en: string };
  subtitle: { fr: string; en: string };
  image: string;
  link: string;
  /** Cover already contains text (logo, tagline): blur it more so it doesn't clash with the card title */
  softCover?: boolean;
  /** Intrinsic size of the cover, so it is never shown larger than it really is. */
  size: [number, number];
  /** Optional second image revealed on hover (e.g. the interface behind a brand cover). */
  hover?: string;
  /** featured: the four flagship case studies · more: client work and other concepts · explorations: visual work */
  group: 'featured' | 'more' | 'explorations';
  /** Archived: the page stays online at its address, but leaves the home and the "Next project" chain. */
  archived?: boolean;
};

const same = (s: string) => ({ fr: s, en: s });

/**
 * Single source of truth for project order.
 * Used by the home carousel and by the "Next project" link on each case study.
 * Five case studies first (Proxy, MUÉ, Erg, Foil, Colosse), then client work and other concepts,
 * then visual explorations. The home page lists them in the same order (prototype/accueil/Instrument).
 */
export const projects: Project[] = [
  {
    title: same('Proxy'),
    subtitle: { fr: 'Agent IA personnel, 2026', en: 'Personal AI agent, 2026' },
    image: '/proxy/cover-photo-v3.jpg',
    size: [1667, 1250],
    hover: '/proxy/cover-photo-hover-v3.jpg',
    link: '/proxy',
    group: 'featured',
  },
  {
    title: same('MUÉ'),
    subtitle: { fr: 'Robot de terrain et logiciel de mission, 2026', en: 'Field robot and mission software, 2026' },
    image: '/mue/cover-v3.jpg',
    size: [2400, 1600],
    link: '/mue',
    group: 'featured',
  },
  {
    title: same('Erg'),
    subtitle: { fr: 'Objet connecté et iOS, 2026', en: 'Wearable and iOS, 2026' },
    image: '/erg/cover.jpg',
    size: [1667, 1250],
    hover: '/erg/cover-hover.jpg',
    link: '/erg',
    group: 'featured',
  },
  {
    title: same('Foil'),
    subtitle: { fr: 'Collection de cartes, iOS, 2026', en: 'Card collection, iOS, 2026' },
    image: '/foil/cover-v2.jpg',
    size: [1667, 1250],
    hover: '/foil/cover-hover-v2.jpg',
    link: '/foil',
    group: 'featured',
  },
  {
    title: same('Colosse'),
    subtitle: { fr: 'Cockpit de tunnelier, 2026', en: 'Tunnel boring machine cockpit, 2026' },
    image: '/colosse/cover-v3.jpg',
    size: [1667, 1250],
    hover: '/colosse/cover.jpg',
    link: '/colosse',
    group: 'featured',
  },
  {
    title: same('Soutrame'),
    subtitle: { fr: 'E-commerce, 2026', en: 'E-commerce, 2026' },
    image: '/soutrame-case/cover-v2.jpg',
    size: [1667, 1250],
    hover: '/soutrame-case/cover-hover.jpg',
    link: '/soutrame-ecommerce',
    archived: true,
    group: 'featured',
  },
  {
    title: same('Shu Uemura AI:tutor'),
    subtitle: { fr: 'Coach beauté IA, OKCC, 2025', en: 'AI beauty tutor, OKCC, 2025' },
    image: '/shu-cover-v7.jpg',
    size: [1667, 1250],
    link: '/shu-uemura',
    group: 'more',
  },
  {
    title: same('Hennessy X.O Second Skin'),
    subtitle: { fr: 'UI et 3D, OKCC, 2025', en: 'UI and 3D, OKCC, 2025' },
    image: '/hennessy.webp',
    size: [3000, 1688],
    link: '/hennessy',
    group: 'more',
  },
  {
    title: same('Dailies'),
    subtitle: { fr: 'Production vidéo IA, 2026', en: 'AI video production, 2026' },
    image: '/dailies/cover-v2.jpg',
    size: [1920, 1080],
    hover: '/dailies/cover-hover.jpg',
    link: '/dailies',
    group: 'more',
  },
  {
    title: same('PAUSE'),
    subtitle: { fr: 'Accueil console pour Steam, 2026', en: 'Console home for Steam, 2026' },
    image: '/pause/cover.jpg',
    size: [1667, 1250],
    hover: '/pause/cover-hover.jpg',
    link: '/pause',
    group: 'more',
  },
  {
    title: same('Serena'),
    subtitle: { fr: 'Recherche et UI, 2025', en: 'Research and UI, 2025' },
    image: '/serena-cover-v7.jpg',
    size: [1667, 1250],
    link: '/serena',
    archived: true,
    group: 'more',
  },
  {
    title: same('HIGAN'),
    subtitle: { fr: 'Flacon, 3D, 2026', en: 'Bottle, 3D, 2026' },
    image: '/higan/silhouette.jpg',
    size: [1797, 2248],
    link: '/higan',
    group: 'explorations',
  },
  {
    title: same('Post Archive Faction'),
    subtitle: { fr: 'Direction créative, 2025', en: 'Creative direction, 2025' },
    image: '/paf-cover-v2.jpg',
    size: [1667, 1250],
    link: '/post-archive-faction',
    archived: true,
    group: 'explorations',
  },
  {
    title: { fr: 'Recherche visuelle IA', en: 'AI Visual Research' },
    subtitle: { fr: 'Motion IA, 2025', en: 'AI motion, 2025' },
    image: '/f1-cover.webp',
    size: [1800, 1008],
    link: '/ai-research',
    archived: true,
    group: 'explorations',
  },
];

/** The selection shown on the home page, in its order: what "01 / 9" counts. Archived pages stay online but are not numbered. */
export const liveProjects: Project[] = projects.filter((p) => !p.archived);

export function nextProject(pathname: string): Project {
  const i = liveProjects.findIndex((p) => p.link === pathname);
  return liveProjects[(i + 1) % liveProjects.length];
}
