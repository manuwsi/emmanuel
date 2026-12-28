import type { Lang } from '@/components/i18n';

/**
 * Every word the 3D parts of the case write themselves (the lens, the pill, the card, the porthole, the crater),
 * in the page's language. Figures keep their units; French takes a decimal comma.
 */
export function labels(lang: Lang) {
  const fr = lang === 'fr';
  const num = (v: number, d: number) => (fr ? v.toFixed(d).replace('.', ',') : v.toFixed(d));
  return {
    num,
    under: fr
      ? ['', 'Le corps', 'Le tambour du ventre', 'Le manchon de la croupe', 'La bosse rouge', 'La capuche', 'Seismo, posé', 'Gas, posé', 'Position, posée', 'Camera, posée']
      : ['', 'Body', 'Belly drum', 'Rump sleeve', 'Red hump', 'Hood', 'Seismo, set down', 'Gas, set down', 'Position, set down', 'Camera, set down'],
    organ: fr ? ['Tambour du ventre', 'Manchon de la croupe', 'Bosse rouge', 'Capuche'] : ['Belly drum', 'Rump sleeve', 'Red hump', 'Hood'],
    above: fr ? ', au-dessus du sol' : ', above the ground',
    moveLens: fr ? 'Passez la loupe sur le corps' : 'Move the lens over the body',
    across: (n: string) => (fr ? `${n} m de large` : `${n} m across`),
    levels: fr ? ['Tête', 'Dos', 'Sous le ventre'] : ['Head', 'Back', 'Under the belly'],
    whole: fr ? 'entier' : 'whole',
    bare: fr ? 'nu' : 'bare',
    worn: (n: number) => (fr ? `${n} pièce${n > 1 ? 's' : ''} sur 4` : `${n} of 4 worn`),
    goTo: (k: string) => (fr ? `${k} : aller à sa dépose` : `${k}: go to its drop`),
    stands: (cm: number) => (fr ? `Posée : ${cm} cm de haut` : `Stands ${cm} cm tall`),
    noGL: fr
      ? 'La vue 3D demande WebGL 2, que ce navigateur ne propose pas. Le reste de la page se lit sans elle.'
      : 'The 3D view needs WebGL 2, which this browser does not offer. The rest of the page reads without it.',
    noGLshort: fr ? 'Cette vue demande WebGL 2, que ce navigateur ne propose pas.' : 'This view needs WebGL 2, which this browser does not offer.',
    failed: fr ? 'MUÉ n’a pas pu se charger. Rechargez la page pour réessayer.' : 'MUÉ could not be loaded. Reload the page to try again.',
    drawFailed: fr ? 'La vue 3D n’a pas pu s’afficher.' : 'The 3D view could not be drawn.',
    ground: fr ? 'Sol sous la caméra' : 'Ground under the camera',
    slopeUp: (s: number, up: string) => (fr ? `pente ${s}° · ${up} m d’altitude` : `${s}° slope · ${up} m up`),
    proposed: (m: number) =>
      fr ? `MUÉ propose cet emplacement, à ${m} m, parce que celui prévu est trop raide pour y tenir.` : `MUÉ proposes this spot, ${m} m away, because the planned one is too steep to stand on.`,
    planned: fr ? 'L’emplacement choisi par l’ingénieur sur la carte.' : 'The spot the engineer chose on the map.',
    targets: fr ? ['Dôme', 'Seismo', 'Gas', 'Position'] : ['Dome', 'Seismo', 'Gas', 'Position'],
    behind: fr ? 'Derrière le relief' : 'Behind the relief',
    inSight: fr ? 'En vue' : 'In sight',
    domePart: (a: number, b: number) => (fr ? `En vue : ${a} des ${b} points testés au sommet` : `In sight: ${a} of ${b} places tested on its top`),
    hidden: fr ? 'caché' : 'hidden',
    spots: fr ? ['Prévu', 'Proposé'] : ['Planned spot', 'Proposed spot'],
    slope: (s: number) => (fr ? `pente ${s}°` : `${s}° slope`),
    looking: fr ? 'Direction de la caméra' : 'Camera direction',
    pins: fr ? ['Seismo', 'Gas', 'Position', 'Camera', 'Entrée'] : ['Seismo', 'Gas', 'Position', 'Camera', 'Way in'],
  };
}
