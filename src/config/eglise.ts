import { BrickWall, Building2, Church, Compass, DraftingCompass, Flag, Globe, Hammer, HandHeart, Heart, Landmark, Map, Medal, ScrollText, UserRound, Users } from 'lucide-react'
import { Croix, Mitre } from '../components/icones'
import type { Etape } from '../components/Frise'
import type { Chapitre } from '../components/Recit'

/**
 * Faits sur l'archidiocèse et la cathédrale. Ne rien ajouter ici sans source.
 * Sources : catholic-hierarchy.org (dates des évêques, chiffres de 2022) ; Vatican News (Mgr Manamika) ;
 * J. Ernoult, « Les Spiritains au Congo », 1995 (construction de la cathédrale) ;
 * Wikipédia (cathédrale) ; cahier des charges de l'archidiocèse. À relire par la curie avant la mise en ligne.
 */
export const ARCHIDIOCESE_CHIFFRES = [
  { nombre: '747\u00a0650', texte: 'catholiques, un habitant sur deux' },
  { nombre: '53', texte: 'paroisses' },
  { nombre: '215', texte: 'prêtres' },
  { nombre: '274', texte: 'religieuses' },
]

export const ARCHIDIOCESE_RECIT: Chapitre[] = [
  { titre: 'Son territoire', textes: ["L'archidiocèse couvre 14\u00a0450 kilomètres carrés. Il réunit la ville de Brazzaville et les localités qui l'entourent, comme Linzolo, Goma Tsé-Tsé, Igné, Mbé ou Ngabé.", "Les paroisses voisines se regroupent en doyennés, pour s'entraider. Cette organisation date de 1958.", "L'archidiocèse est aussi à la tête d'une province de l'Église. Avec lui, les diocèses de Kinkala et de Gamboma avancent ensemble."], photo: '/photos/basilique.webp', alt: 'La basilique Sainte-Anne de Brazzaville' },
  { titre: 'Tout commence à Linzolo', textes: ["En 1883, le père Prosper Augouard fonde la mission de Linzolo, au sud de l'actuelle Brazzaville. Les fidèles y reviennent encore en pèlerinage : en juin 2023, tout le Congo y a fêté cent quarante ans d'évangélisation.", "En 1886, le pape Léon XIII crée le vicariat du Congo français. L'année suivante, les missionnaires spiritains achètent une colline près du fleuve, à Brazzaville. C'est là que s'élèvera la cathédrale."], photo: '/cathedrale-carte-postale-1900.jpg', alt: 'La cathédrale sur une carte postale ancienne', legende: 'La cathédrale, sur une carte postale ancienne' },
  { titre: 'Une Église qui devient congolaise', textes: ['Les catéchistes portent l\'Évangile de village en village. Le 29 mai 1938, Auguste Roch Nkounkou et Eugène Nkakou sont les premiers prêtres noirs de Brazzaville.', "Le 14 septembre 1955, le pape Pie XII élève Brazzaville au rang d'archidiocèse. Neuf ans plus tard, Mgr Théophile Mbemba en devient le premier archevêque congolais.", 'En 1973, son successeur, Mgr Émile Biayenda, est le premier cardinal du pays. Sa mort, en 1977, a marqué le Congo tout entier.'], photo: '/personnes/ordination-1946.webp', alt: 'Cinq prêtres le jour de leur ordination à Brazzaville, en 1946', cadrage: '50% 20%', legende: 'Une ordination à Brazzaville, en 1946' },
  { titre: "Une mère pour d'autres diocèses", textes: ["Au début, son territoire allait jusqu'à l'actuelle Centrafrique. À mesure que les communautés ont grandi, elles ont pris leur envol : l'Oubangui-Chari en 1909, Fort-Rousset, aujourd'hui Owando, en 1950, et Kinkala en 1987."] },
  { titre: "Aujourd'hui", textes: ["En 1950, l'Église de Brazzaville comptait 16 paroisses et 58 prêtres. Elle en compte aujourd'hui 53 et 215. De nouveaux prêtres sont ordonnés : ils étaient dix-neuf le 7 août 2022.", 'Depuis 2024, un directoire donne un cap commun à toutes les paroisses, pour la prière, la vie des prêtres et la gestion des biens.'], photo: '/photos/messe.webp', alt: 'Une assemblée à la messe' },
]

export const CATHEDRALE_CHIFFRES = [
  { nombre: '18 mois', texte: 'pour fabriquer et poser les briques' },
  { nombre: '700\u00a0000', texte: 'briques, au moins' },
  { nombre: '3 mai 1894', texte: "le jour de l'inauguration" },
]

export const CATHEDRALE_RECIT: Chapitre[] = [
  { titre: 'Une colline près du fleuve', textes: ["En août 1887, le père Hippolyte Carrie cherche un terrain pour une mission à Brazzaville. On lui conseille une colline, la butte de l'Aiglon, à quinze cents mètres du fleuve. L'acte de vente est signé le 4 septembre.", "La mission s'appelle d'abord Saint-Hippolyte. En 1898, elle prend le nom du Sacré-Cœur."] },
  { titre: 'Bâtir sans pierre ni chaux', textes: ['Mgr Prosper Augouard pose la première brique en 1892. Il a rapporté de France deux machines pour les fabriquer. On les cuit par fournées de 25\u00a0000. Il n\'y a pas de calcaire dans la région : on les assemble avec de l\'argile et du sable.', "Le reste du matériel vient d'Europe. Des porteurs l'apportent depuis la côte, à pied, sur plus de quatre cents kilomètres."], photo: '/cathedrale-construction-1892.jpg', alt: 'Le chantier de la cathédrale en 1892', legende: 'Le chantier, en 1892' },
  { titre: 'La première cathédrale', textes: ['Elle ouvre le 3 mai 1894. Elle mesure trente-sept mètres de long et douze de large. Ses colonnes sont en bois, avec des chapiteaux de palissandre. Un petit clocher porte la croix à vingt mètres de haut.'], photo: '/cathedrale-carte-postale-1900.jpg', alt: 'La cathédrale sur une carte postale ancienne', legende: 'Une carte postale ancienne' },
  { titre: 'Elle a changé de visage', textes: ["En 1903 et 1904, Mgr Augouard lui donne deux tours, une nouvelle façade et deux cloches. En 1913, elle s'agrandit d'un transept : elle prend la forme d'une croix.", "Dans les années 1950, l'architecte Roger Erell modifie le clocher. De nouveaux travaux ont lieu en 1993. Elle reste la plus ancienne cathédrale d'Afrique centrale encore debout."], photo: '/photos/facade.webp', alt: 'La façade de la cathédrale aujourd’hui', legende: "La façade aujourd'hui" },
  { titre: "Témoin de l'histoire du pays", textes: ['Les premiers prêtres noirs de Brazzaville y sont ordonnés en 1938. Le général de Gaulle y vient en 1944. On y célèbre en 1972 la messe pour Fulbert Youlou, premier président du Congo.', "En mars 1977, le cardinal Émile Biayenda y est inhumé. Trois ans plus tard, le pape Jean-Paul II entre à son tour dans la cathédrale."], photo: '/personnes/jean-paul-2.webp', alt: 'Le pape Jean-Paul II', cadrage: '50% 8%', legende: 'Jean-Paul II, photographié en 2004' },
]

/** `repere` : montré d'abord. `sujet` : filtre de la frise. */
export const DATES: (Etape & { sujet: 'eglise' | 'cathedrale'; repere?: boolean })[] = [
  { date: '1886', icone: ScrollText, photo: '/personnes/leon-13.webp', alt: "Le pape Léon XIII", cadrage: '50% 10%', sujet: 'eglise', titre: 'Le vicariat du Congo français', texte: 'Le pape Léon XIII crée le vicariat apostolique du Congo français et le confie aux missionnaires spiritains.' },
  { date: '1887', icone: Croix, photo: '/personnes/augouard.webp', alt: "Mgr Prosper Augouard", cadrage: '50% 12%', sujet: 'eglise', repere: true, titre: 'La mission de Brazzaville', texte: "Les spiritains Hippolyte Carrie et Prosper Augouard établissent la mission sur la butte de l'Aiglon. Elle porte d'abord le nom de Saint-Hippolyte." },
  { date: '1892', icone: BrickWall, photo: '/cathedrale-construction-1892.jpg', alt: 'Le chantier de la cathédrale en 1892', sujet: 'cathedrale', repere: true, titre: 'La première brique', texte: 'Mgr Prosper Augouard pose la première brique. Il en faudra entre 700\u00a0000 et 800\u00a0000, cuites et posées en dix-huit mois.' },
  { date: '1893', icone: Landmark, sujet: 'cathedrale', titre: 'Le palais épiscopal', texte: 'La maison de l’évêque est construite à côté de la cathédrale.' },
  { date: '1894', icone: Church, photo: '/cathedrale-carte-postale-1900.jpg', alt: 'La première cathédrale sur une carte postale ancienne', sujet: 'cathedrale', repere: true, titre: 'La cathédrale est consacrée', texte: "Elle ouvre le 3 mai. C'est aujourd'hui la plus ancienne cathédrale d'Afrique centrale encore conservée." },
  { date: '1898', icone: Heart, sujet: 'eglise', titre: 'Le nom du Sacré-Cœur', texte: 'La mission Saint-Hippolyte devient la mission du Sacré-Cœur.' },
  { date: '1904', icone: Building2, sujet: 'cathedrale', titre: 'Deux tours et une nouvelle façade', texte: 'Entre 1903 et 1904, Mgr Augouard ajoute les deux tours et modifie la façade.' },
  { date: '1913', icone: Croix, sujet: 'cathedrale', titre: 'Le transept', texte: 'La cathédrale est agrandie : elle prend la forme d’une croix.' },
  { date: '1938', icone: Users, sujet: 'eglise', repere: true, titre: 'Les premiers prêtres noirs', texte: 'Auguste Roch Nkounkou et Eugène Nkakou sont ordonnés à la cathédrale le 29 mai. Ils sont les premiers prêtres noirs du clergé de Brazzaville.' },
  { date: '1944', icone: Flag, photo: '/personnes/de-gaulle.webp', alt: "Le général de Gaulle", cadrage: '50% 8%', sujet: 'cathedrale', titre: 'La visite du général de Gaulle', texte: 'Le général de Gaulle vient à la cathédrale.' },
  { date: 'Années 1950', icone: DraftingCompass, sujet: 'cathedrale', titre: "Les travaux de Roger Erell", texte: "L'architecte Roger Erell rénove la cathédrale et modifie le clocher." },
  { date: '1955', icone: Mitre, photo: '/photos/facade.webp', alt: 'La façade de la cathédrale aujourd’hui', sujet: 'eglise', repere: true, titre: "Brazzaville devient archidiocèse", texte: 'Le pape Pie XII crée l’archidiocèse le 14 septembre. Mgr Michel Bernard en est le premier archevêque.' },
  { date: '1964', icone: UserRound, photo: '/personnes/ordination-1946.webp', alt: "Cinq prêtres le jour de leur ordination à Brazzaville", cadrage: '50% 10%', legende: 'Théophile Mbemba, deuxième à partir de la droite, à son ordination en 1946', sujet: 'eglise', repere: true, titre: 'Le premier archevêque congolais', texte: 'Mgr Théophile Mbemba devient archevêque de Brazzaville.' },
  { date: '1972', icone: HandHeart, photo: '/personnes/youlou.webp', alt: "L'abbé Fulbert Youlou", cadrage: '50% 12%', sujet: 'cathedrale', titre: 'La messe pour Fulbert Youlou', texte: 'La messe de requiem du président Fulbert Youlou est célébrée à la cathédrale.' },
  { date: '1973', icone: Medal, photo: '/cardinal-biayenda.webp', alt: 'Le cardinal Émile Biayenda', cadrage: '50% 12%', sujet: 'eglise', titre: 'Le premier cardinal congolais', texte: 'Le pape Paul VI crée cardinal Mgr Émile Biayenda.' },
  { date: '1977', icone: Heart, photo: '/cardinal-biayenda.webp', alt: 'Le cardinal Émile Biayenda', cadrage: '50% 12%', sujet: 'eglise', repere: true, titre: 'La mort du cardinal Biayenda', texte: 'Le cardinal Émile Biayenda est assassiné en mars. Il repose dans la cathédrale.' },
  { date: '1980', icone: Globe, photo: '/personnes/jean-paul-2.webp', alt: "Le pape Jean-Paul II", cadrage: '50% 8%', legende: 'Jean-Paul II, photographié en 2004', sujet: 'cathedrale', repere: true, titre: 'La visite de Jean-Paul II', texte: 'Le pape Jean-Paul II vient à la cathédrale.' },
  { date: '1987', icone: Map, photo: '/personnes/milandou.webp', alt: "Mgr Anatole Milandou", cadrage: '50% 46%', sujet: 'eglise', titre: 'Le diocèse de Kinkala', texte: 'Le 3 octobre, une partie de l’archidiocèse devient le diocèse de Kinkala. Mgr Anatole Milandou en est le premier évêque.' },
  { date: '1993', icone: Hammer, sujet: 'cathedrale', titre: 'Le dernier grand remaniement', texte: 'La cathédrale est de nouveau modifiée.' },
  { date: '2021', icone: Compass, photo: '/personnes/manamika.webp', alt: "Mgr Bienvenu Manamika Bafouakouahou", cadrage: '50% 58%', sujet: 'eglise', repere: true, titre: 'Mgr Manamika, archevêque', texte: 'Mgr Bienvenu Manamika Bafouakouahou devient archevêque de Brazzaville.' },
]
