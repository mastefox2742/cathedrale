/** Toutes les pages publiques, rangées comme on les cherche. Le menu et le pied de page lisent cette liste. */
export interface Lien { to: string; label: string; aide?: string; /** Autres mots pour la recherche. */ mots?: string }

/** Les cinq entrées toujours visibles en haut de l'écran (ordinateur). */
export const PRINCIPAUX: Lien[] = [
  { to: '/archidiocese', label: "L'archidiocèse" },
  { to: '/paroisses', label: 'Paroisses' },
  { to: '/horaires', label: 'Messes' },
  { to: '/prier', label: 'Prier' },
  { to: '/tv', label: 'Vidéos' },
]

/** Grandes cases en haut du menu : ce que l'on vient chercher le plus souvent. */
export const RACCOURCIS: Lien[] = [
  { to: '/horaires', label: 'Messes' },
  { to: '/prier', label: 'Prier' },
  { to: '/paroisses', label: 'Paroisses' },
  { to: '/tv', label: 'Vidéos' },
]

export const MENU: { titre: string; liens: Lien[] }[] = [
  { titre: "L'archidiocèse", liens: [
    { to: '/archidiocese', label: 'Présentation', mots: 'archidiocese diocese curie eglise' },
    { to: '/archeveque', label: "L'archevêque", mots: 'manamika eveque monseigneur mgr' },
    { to: '/cathedrale', label: 'La cathédrale', mots: 'visite vitraux sacre-coeur tombe' },
    { to: '/histoire', label: 'Notre histoire', mots: 'dates cardinal biayenda augouard' },
    { to: '/contact', label: 'Nous contacter', mots: 'adresse telephone email message' },
  ] },
  { titre: 'Ma paroisse', liens: [
    { to: '/paroisses', label: 'Toutes les paroisses' },
    { to: '/horaires', label: 'Horaires des messes', mots: 'confession heure dimanche services secretariat' },
    { to: '/annonces', label: 'Annonces', mots: 'agenda actualites evenements lettre newsletter' },
    { to: '/groupes', label: 'Groupes et jeunesse', mots: 'chorale mouvements jeunes vocations familles' },
    { to: '/demarches', label: 'Baptême, mariage', aide: 'et autres demandes', mots: 'sacrements obseques communion confirmation certificat deuil demandes' },
  ] },
  { titre: 'Prier', liens: [
    { to: '/prier', label: 'Toutes les prières', mots: 'notre pere je vous salue marie credo' },
    { to: '/liturgie', label: 'Évangile du jour', mots: 'liturgie lecture psaume laudes vepres complies bible' },
    { to: '/prier/chapelet', label: 'Chapelet', mots: 'rosaire marie mysteres' },
    { to: '/prier/mur', label: 'Intentions de prière', mots: 'mur prier messe' },
  ] },
  { titre: 'Grandir dans la foi', liens: [
    { to: '/decouvrir-la-foi', label: 'Découvrir la foi', mots: 'jesus formation theologie bible temoignages parcours neuvaine' },
    { to: '/catechese', label: 'Catéchèse', mots: 'catechisme formation cours enfants adultes inscription' },
    { to: '/tv', label: 'Vidéos et directs', mots: 'tv youtube documents photos bibliotheque pdf' },
    { to: '/homelies', label: 'Homélies' },
  ] },
]

/** Boutons en bas du menu et du pied de page. */
export const ACTIONS: Lien[] = [
  { to: '/dons', label: 'Faire un don', mots: 'offrande denier culte quete argent' },
  { to: '/connexion', label: 'Mon compte', mots: 'connexion inscription' },
]

export const LEGAL: Lien[] = [
  { to: '/signaler', label: 'Signaler une inquiétude' },
  { to: '/chartes/protection-mineurs', label: 'Protection des mineurs' },
  { to: '/chartes/media', label: 'Charte média' },
  { to: '/confidentialite', label: 'Confidentialité' },
  { to: '/credits', label: 'Crédits photos' },
]
