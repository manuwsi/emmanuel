'use client';

import { ProjectPage, Media, Chapter, Summary, Row } from '@/components/project/ProjectPage';
import { useT } from '@/components/i18n';
import { FadeCurve, LibraryMap, LivePrototype } from '@/components/pause/Figures';

const SCREEN = { width: 2400, height: 1350 };

function Caption({ children }: { children: React.ReactNode }) {
  return <span className="mt-2 block text-[14px] leading-[1.6] text-black/55 md:text-[13px]">{children}</span>;
}

export default function Page() {
  const t = useT();

  const guards = [
    {
      title: t('Le vocabulaire du sommeil', 'The vocabulary of sleep'),
      text: t('Éveillé, au repos, endormi. Jamais « abandonné » ni « oublié ».', 'Awake, resting, asleep. Never “abandoned” or “forgotten”.'),
    },
    {
      title: t('Tout se coupe', 'Everything can be switched off'),
      text: t('L’estompage, les animations et le son se règlent dans le menu rapide. Le réglage « réduire les animations » de l’ordinateur est respecté.', 'Fading, motion and sound are set in the quick menu. The computer’s “reduce motion” setting is respected.'),
    },
    {
      title: t('Rien n’est caché', 'Nothing is hidden'),
      text: t('Dernière session, temps de jeu, place sur le disque : les données restent lisibles quel que soit l’état du jeu.', 'Last session, time played, disk space: the data stays readable whatever state the game is in.'),
    },
    {
      title: t('Jouer suffit', 'Playing is enough'),
      text: t('Après une partie, le jeu revient en tête de liste, entier.', 'After a session, the game comes back to the front of the row, whole.'),
    },
  ];

  const tests = [
    {
      q: t('L’estompage donne-t-il envie de relancer un jeu, ou agace-t-il ?', 'Does fading make people relaunch a game, or does it annoy them?'),
      how: t('Cinq joueurs PC pendant deux semaines : combien de jeux endormis relancés, combien coupent l’option.', 'Five PC players for two weeks: how many sleeping games get relaunched, how many turn the option off.'),
    },
    {
      q: t('Le réveil est-il un plaisir ou une attente ?', 'Is the wake-up a pleasure or a wait?'),
      how: t('Comparer la durée actuelle, qui grandit avec l’oubli, à un réveil court et fixe.', 'Compare the current duration, which grows with neglect, with a short fixed one.'),
    },
    {
      q: t('La trame reste-t-elle lisible sur les images claires ?', 'Does the dot field stay readable on bright pictures?'),
      how: t('Ghost of Tsushima, sur fond crème, est le cas limite : vérifier la lecture du titre et des données à trois mètres.', 'Ghost of Tsushima, on a cream background, is the edge case: check that the title and data read from three metres.'),
    },
  ];

  return (
    <ProjectPage
      title="PAUSE"
      subtitle={t(
        'L’accueil d’une console pour une bibliothèque Steam, où les jeux délaissés s’estompent. Concept et prototype pour PC.',
        'A console home screen for a Steam library, where neglected games fade. Concept and prototype for PC.'
      )}
      meta={{
        year: '2026',
        context: t('Projet personnel, concept et prototype', 'Personal project, concept and prototype'),
        role: t('Concept, UX/UI, direction artistique, prototype', 'Concept, UX/UI, art direction, prototype'),
        tools: 'Claude, HTML/Canvas, Web Audio',
      }}
      intro={t(
        <>
          <p className="text-black/60">
            Projet personnel. Toutes les données affichées sont réelles : elles viennent de ma propre installation Steam, lue le 30 novembre 2026. Pas encore de test utilisateur.
          </p>
        </>,
        <>
          <p className="text-black/60">
            Personal project. All the data shown is real: it comes from my own Steam install, read on 30 November 2026. No user testing yet.
          </p>
        </>
      )}
      hero={
        <div className="space-y-8 md:space-y-10">
          <LivePrototype t={t} />
          <Summary
            items={[
              {
                k: t('Le problème', 'The problem'),
                v: t(
                  'Sur PC, les jeux sont là, mais rien n’a le confort d’une console. Et plus de la moitié de mes jeux installés dorment sans qu’aucune interface ne le montre.',
                  'On PC the games are there, but nothing has the comfort of a console. And more than half of my installed games sit asleep without any interface showing it.'
                ),
              },
              {
                k: t('Ce que j’ai conçu', 'What I designed'),
                v: t(
                  'PAUSE, un accueil de console pour Steam : démarrage, accueil, fiche jeu, bibliothèque, recherche et menu rapide, à la manette comme au clavier.',
                  'PAUSE, a console home for Steam: start-up, home, game page, library, search and quick menu, with a controller or a keyboard.'
                ),
              },
              {
                k: t('Le parti pris', 'The stance'),
                v: t(
                  'Les jeux sont dessinés en points, et un jeu délaissé perd ses points. Quand on s’arrête dessus, il se réveille.',
                  'Games are drawn in dots, and a neglected game loses its dots. When you stop on it, it wakes up.'
                ),
              },
            ]}
          />
        </div>
      }
    >
      {/* 01 PROBLEM */}
      <Chapter n={1} title={t('Le problème', 'The problem')} lede={t('Le PC a les jeux. La console a le salon.', 'The PC has the games. The console has the living room.')}>
        <p>
          {t(
            'Je n’ai pas de PlayStation. Je joue sur PC, souvent manette en main depuis le canapé. Steam fait le travail, mais son mode Big Picture reste un catalogue : des rangées de jaquettes, beaucoup d’informations, peu de plaisir.',
            'I don’t own a PlayStation. I play on PC, often controller in hand from the sofa. Steam does the job, but its Big Picture mode is still a catalogue: rows of covers, a lot of information, little pleasure.'
          )}
        </p>
        <p>
          {t(
            'Ce que la PS5 réussit tient en peu de choses : un jeu à la fois en plein écran, une navigation sans réflexion, des sons doux. En lisant mes propres fichiers Steam, j’ai vu autre chose : la moitié de ma bibliothèque dort, et Steam la présente exactement comme le reste.',
            'What the PS5 gets right comes down to a few things: one game at a time, full screen, navigation that needs no thought, soft sounds. Reading my own Steam files, I saw something else: half my library is asleep, and Steam shows it exactly like the rest.'
          )}
        </p>
      </Chapter>
      <div>
        <LibraryMap t={t} />
        <Caption>
          {t(
            'Ma bibliothèque le 30 novembre 2026 : 20 jeux installés, 1 227 Go. Quatre joués dans la semaine. Onze pas lancés depuis plus de trois mois, dont un jamais lancé : à eux seuls, 617 Go. La taille du point suit le temps de jeu enregistré par Steam.',
            'My library on 30 November 2026: 20 installed games, 1,227 GB. Four played this week. Eleven not launched for over three months, one of them never: 617 GB on their own. Dot size follows the play time recorded by Steam.'
          )}
        </Caption>
      </div>

      {/* 02 STANCE */}
      <Chapter n={2} title={t('Le parti pris', 'The stance')} lede={t('Le système m’appartient, les jeux sont le contenu.', 'The system is mine, the games are the content.')}>
        <p>
          {t(
            'Première piste écartée : une interface qui prend les couleurs de chaque jeu. Agréable, mais ce n’est plus un produit, c’est un reflet. Sur une capture, on verrait Elden Ring, pas un design.',
            'First idea dropped: an interface that takes on each game’s colours. Pleasant, but it is no longer a product, just a reflection. On a screenshot you would see Elden Ring, not a design.'
          )}
        </p>
        <p>
          {t(
            'J’ai ensuite comparé trois directions : un blanc clinique très éditorial, trop « site web » pour un écran qu’on regarde à trois mètres ; un verre dépoli posé sur la jaquette, trop proche de la PS5 ; et une trame de points. J’ai gardé la trame : c’est ma signature graphique, et elle peut porter une information.',
            'I then compared three directions: a clinical, editorial white, too “website” for a screen seen from three metres; frosted glass over the cover art, too close to the PS5; and a dot field. I kept the dots: they are my graphic signature, and they can carry information.'
          )}
        </p>
      </Chapter>
      <Media
        src="/pause/home-godzilla.jpg"
        alt={t('Accueil de PAUSE : Godzilla sélectionné, l’image tramée en points occupe tout l’écran', 'PAUSE home screen: Godzilla selected, the picture in dots fills the screen')}
        {...SCREEN}
        caption={t('Accueil. Le jeu sélectionné prend tout l’écran, tramé ; l’interface flotte par-dessus.', 'Home. The selected game fills the screen in dots; the interface floats on top.')}
      />

      {/* 03 DOTS */}
      <Chapter n={3} title={t('La trame', 'The dot field')} lede={t('La taille d’un point, c’est la lumière de l’image.', 'The size of a dot is the light of the picture.')}>
        <p>
          {t(
            'Chaque image est lue sur une grille de 138 × 78 cases, une tous les 14 pixels en 1080p. Plus la zone est claire, plus le point est gros. Sur fond noir, un visage sort de l’ombre ; sur fond clair, l’écran se remplit.',
            'Each picture is read on a 138 × 78 grid, one cell every 14 pixels at 1080p. The brighter the area, the bigger the dot. On black, a face comes out of the dark; on a light background, the screen fills up.'
          )}
        </p>
        <p>
          {t(
            'Les images viennent du cache de Steam, en basse définition. La trame tire parti de cette limite : à 14 pixels par point, la résolution d’origine ne se voit plus. Le cadrage est réglé jeu par jeu pour que le sujet tombe à droite, loin du texte.',
            'The pictures come from Steam’s cache, in low definition. The dot field makes use of that limit: at 14 pixels per dot, the source resolution no longer shows. Framing is set game by game so the subject lands on the right, away from the text.'
          )}
        </p>
      </Chapter>
      <Row cols={2}>
        <Media src="/pause/rdr-source.jpg" alt={t('Image d’origine de Red Dead Redemption 2, recadrée', 'Original Red Dead Redemption 2 picture, cropped')} width={1600} height={900} caption={t('L’image d’origine, telle que Steam la garde sur le disque.', 'The source picture, as Steam keeps it on disk.')} />
        <Media src="/pause/rdr-v1.jpg" alt={t('La même image tramée en points', 'The same picture in dots')} width={1600} height={900} caption={t('La même, tramée. Le cadrage est identique.', 'The same, in dots. Same framing.')} />
      </Row>

      {/* 04 FADING */}
      <Chapter n={4} title={t('La bibliothèque qui s’estompe', 'The fading library')} lede={t('Un jeu délaissé perd ses points.', 'A neglected game loses its dots.')}>
        <p>
          {t(
            'La densité de la trame dépend de la dernière session. Pendant une semaine, le jeu est entier. Ensuite il s’estompe : moins de points, plus petits, plus gris. Au bout d’un an, il n’en reste qu’une trace. Un jeu jamais lancé n’est qu’une poignée de points.',
            'The density of the dot field depends on the last session. For a week, the game is whole. Then it fades: fewer dots, smaller, greyer. After a year, only a trace is left. A game never launched is just a handful of dots.'
          )}
        </p>
        <p>
          {t(
            'La courbe est logarithmique : les premiers mois comptent plus que les suivants. Entre sept et huit mois d’absence, la différence ne dit plus rien.',
            'The curve is logarithmic: the first months count more than the next ones. Between seven and eight months away, the difference no longer means anything.'
          )}
        </p>
      </Chapter>
      <div>
        <FadeCurve t={t} />
        <Caption>
          {t(
            'La règle, avec mes vingt jeux placés dessus. Éveillé jusqu’à deux semaines environ, au repos jusqu’à deux mois, endormi au-delà.',
            'The rule, with my twenty games placed on it. Awake for about two weeks, resting up to two months, asleep beyond.'
          )}
        </Caption>
      </div>
      <div>
        <Row cols={3}>
          <Media src="/pause/rdr-v1.jpg" alt={t('Trame pleine', 'Full dot field')} width={1600} height={900} caption={t('Éveillé', 'Awake')} />
          <Media src="/pause/rdr-v0.5.jpg" alt={t('Trame à moitié estompée', 'Half-faded dot field')} width={1600} height={900} caption={t('Au repos', 'Resting')} />
          <Media src="/pause/rdr-v0.15.jpg" alt={t('Trame presque effacée', 'Almost erased dot field')} width={1600} height={900} caption={t('Endormi', 'Asleep')} />
        </Row>
        <Caption>{t('Même image, trois états forcés pour illustrer la règle.', 'Same picture, three states forced to illustrate the rule.')}</Caption>
      </div>

      {/* 05 WAKE */}
      <Chapter n={5} title={t('Le réveil', 'The wake-up')} lede={t('Plus un jeu a été oublié, plus il met de temps à revenir.', 'The longer a game was forgotten, the longer it takes to come back.')}>
        <p>
          {t(
            'Quand on fait défiler les jeux, chacun apparaît tel qu’il est, dense ou clairsemé. Si on s’arrête, les points manquants repoussent depuis la vignette choisie, comme une onde. Un jeu de la semaine est déjà entier ; un jeu laissé de côté depuis sept mois met une seconde et demie à revenir.',
            'When you scroll through the games, each one appears as it is, dense or sparse. If you stop, the missing dots grow back from the chosen tile, like a wave. A game from this week is already whole; a game left aside for seven months takes a second and a half to come back.'
          )}
        </p>
        <p>
          {t(
            'Deux vitesses : la vague complète quand on s’arrête, un fondu de 0,3 seconde quand on fait défiler vite, pour que la manette ne soit jamais ralentie.',
            'Two speeds: the full wave when you stop, a 0.3-second fade when you scroll fast, so the controller is never slowed down.'
          )}
        </p>
      </Chapter>
      <Row cols={2}>
        <Media src="/pause/mgs-asleep.jpg" alt={t('Metal Gear Solid Δ sélectionné, la trame clairsemée', 'Metal Gear Solid Δ selected, sparse dot field')} {...SCREEN} caption={t('Metal Gear Solid Δ, pas lancé depuis 226 jours : il arrive clairsemé.', 'Metal Gear Solid Δ, not launched for 226 days: it arrives sparse.')} />
        <Media src="/pause/mgs-awake.jpg" alt={t('Le même, réveillé : le visage apparaît en entier', 'The same, awake: the whole face appears')} {...SCREEN} caption={t('Une seconde et demie plus tard, réveillé.', 'A second and a half later, awake.')} />
      </Row>

      {/* 06 GUARDRAILS */}
      <Chapter n={6} title={t('Les garde-fous', 'Guardrails')} lede={t('Montrer l’oubli sans culpabiliser.', 'Show neglect without guilt.')}>
        <p>
          {t(
            'Une bibliothèque qui s’efface peut vite ressembler à un reproche. Quatre règles l’en empêchent.',
            'A library that fades can quickly feel like a reproach. Four rules keep it from becoming one.'
          )}
        </p>
      </Chapter>
      <ol className="grid grid-cols-1 gap-px border border-black/15 bg-black/15 md:grid-cols-2">
        {guards.map((g) => (
          <li key={g.title} className="flex flex-col gap-3 bg-white p-6 md:p-8">
            <h4 className="font-medium">{g.title}</h4>
            <p className="text-black/60">{g.text}</p>
          </li>
        ))}
      </ol>
      <Media src="/pause/menu.jpg" alt={t('Menu rapide ouvert en bas de l’écran : heure, reprendre, estompage, animations, son', 'Quick menu open at the bottom of the screen: time, resume, fading, motion, sound')} {...SCREEN} caption={t('Le menu rapide (touche M ou bouton Menu) : estompage, animations et son, réglables à tout moment.', 'The quick menu (M key or Menu button): fading, motion and sound, adjustable at any time.')} />

      {/* 07 CONSOLE COMFORT */}
      <Chapter n={7} title={t('Le confort console', 'Console comfort')} lede={t('Tout se fait sans réfléchir, à trois mètres de l’écran.', 'Everything works without thinking, from three metres away.')}>
        <p>
          {t(
            'L’interface est pensée pour un écran de salon : un titre de 104 pixels en 1080p, un seul élément en focus à la fois, toujours entouré, et une action par bouton.',
            'The interface is built for a living-room screen: a 104-pixel title at 1080p, one focused element at a time, always outlined, and one action per button.'
          )}
        </p>
        <p>
          {t(
            'Les aides en bas à droite changent selon ce qu’on tient : touches du clavier, ou boutons A et B dès qu’une manette est branchée. Chaque déplacement a un son court et doux. Le démarrage, la fiche jeu, la bibliothèque et la recherche suivent les mêmes règles.',
            'The hints at the bottom right change with what you hold: keyboard keys, or A and B buttons as soon as a controller is connected. Each move has a short, soft sound. Start-up, game page, library and search follow the same rules.'
          )}
        </p>
      </Chapter>
      <Media src="/pause/library.jpg" alt={t('Bibliothèque : grille de vingt jaquettes, les plus anciennes estompées', 'Library: grid of twenty covers, the older ones faded')} {...SCREEN} caption={t('Bibliothèque : quatre tris (récents, plus joués, taille, A–Z). La légende rappelle les trois états.', 'Library: four sorts (recent, most played, size, A–Z). The legend recalls the three states.')} />
      <Row cols={2}>
        <Media src="/pause/detail.jpg" alt={t('Fiche de Yakuza: Like a Dragon, endormi', 'Yakuza: Like a Dragon game page, asleep')} {...SCREEN} caption={t('Fiche jeu : les données Steam, et l’état expliqué en une phrase.', 'Game page: the Steam data, and the state explained in one sentence.')} />
        <Media src="/pause/search.jpg" alt={t('Recherche avec clavier à l’écran', 'Search with on-screen keyboard')} {...SCREEN} caption={t('Recherche : clavier à l’écran pour la manette, ou frappe directe.', 'Search: on-screen keyboard for the controller, or direct typing.')} />
      </Row>
      <Media src="/pause/boot.jpg" alt={t('Écran de démarrage : PAUSE écrit en points, profil Emmanuel', 'Start-up screen: PAUSE written in dots, Emmanuel’s profile')} {...SCREEN} caption={t('Démarrage : le nom se forme en points depuis le centre, puis le profil.', 'Start-up: the name forms in dots from the centre, then the profile.')} />

      {/* 08 DROPPED */}
      <Chapter n={8} title={t('Ce que j’ai écarté', 'What I dropped')} lede={t('Une idée que mes propres données ont enterrée.', 'An idea my own data buried.')}>
        <p>
          {t(
            'J’avais imaginé remplacer la jaquette par la dernière capture d’écran du joueur : le hub aurait montré où on en était. En lisant mes fichiers, j’ai trouvé une seule capture, datée de janvier 2024. Pour un joueur comme moi, la fonction ne se déclencherait presque jamais. Je l’ai retirée.',
            'I had imagined replacing the cover art with the player’s last screenshot: the hub would have shown where you left off. Reading my files, I found a single screenshot, dated January 2024. For a player like me, the feature would almost never trigger. I removed it.'
          )}
        </p>
        <p>
          {t(
            'J’ai aussi écarté une étagère en 3D, spectaculaire mais lourde à parcourir, et l’interface qui change de couleurs avec chaque jeu.',
            'I also dropped a 3D shelf, spectacular but heavy to browse, and the interface that changes colours with each game.'
          )}
        </p>
      </Chapter>

      {/* 09 HINDSIGHT */}
      <Chapter n={9} title={t('Avec du recul', 'In hindsight')} lede={t('Ce que je testerais d’abord.', 'What I would test first.')}>
        <p>
          {t(
            'Tout repose aujourd’hui sur une seule bibliothèque, la mienne. Ces trois questions viennent avant toute nouvelle fonction.',
            'Everything rests on a single library for now, mine. These three questions come before any new feature.'
          )}
        </p>
        <p>
          {t(
            'Ensuite, la vraie application : la même interface dans Tauri, qui lit les mêmes fichiers Steam et lance les jeux par Steam.',
            'Then, the real app: the same interface in Tauri, reading the same Steam files and launching games through Steam.'
          )}
        </p>
      </Chapter>
      <ol className="grid grid-cols-1 gap-px border border-black/15 bg-black/15 md:grid-cols-3">
        {tests.map((x, i) => (
          <li key={x.q} className="flex flex-col gap-3 bg-white p-6 md:p-8">
            <span className="text-black/55">0{i + 1}</span>
            <h4 className="font-medium">{x.q}</h4>
            <p className="text-black/60">{x.how}</p>
          </li>
        ))}
      </ol>
    </ProjectPage>
  );
}
