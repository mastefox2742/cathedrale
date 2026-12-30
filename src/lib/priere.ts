/** Prière : liturgie des heures (AELF) et chapelet du jour — partagés par les pages « Prier ». */

// ── Liturgie des heures (AELF) ──────────────────────────────────────────────

export const OFFICES = [
  { key: 'laudes', label: 'Laudes', moment: 'Prière du matin' },
  { key: 'sexte', label: 'Milieu du jour', moment: 'Vers midi' },
  { key: 'vepres', label: 'Vêpres', moment: 'Prière du soir' },
  { key: 'complies', label: 'Complies', moment: 'Avant le coucher' },
] as const

export type OfficeKey = typeof OFFICES[number]['key']

export interface PartieOffice { titre: string; sousTitre: string; html: string }

const BALISES_AUTORISEES = new Set(['P', 'BR', 'H4', 'H5', 'U', 'STRONG', 'EM', 'B', 'I', 'SPAN'])

/** Recopie le HTML d'AELF en ne gardant que des balises de mise en forme, sans attributs. */
function assainir(source: Element): string {
  const out = document.createElement('div')
  function copier(from: Node, to: Node) {
    from.childNodes.forEach(n => {
      if (n.nodeType === Node.TEXT_NODE) { to.appendChild(document.createTextNode(n.textContent ?? '')); return }
      if (n.nodeType !== Node.ELEMENT_NODE) return
      const el = n as Element
      if (BALISES_AUTORISEES.has(el.tagName)) {
        const copie = document.createElement(el.tagName === 'SPAN' ? 'sup' : el.tagName.toLowerCase())
        copier(el, copie)
        to.appendChild(copie)
      } else {
        copier(el, to)
      }
    })
  }
  copier(source, out)
  return out.innerHTML
}

/** Textes du jour publiés par AELF : la messe ou un office. */
export async function chargerTextes(date: string, office: OfficeKey | 'messe'): Promise<PartieOffice[]> {
  const res = await fetch(`/api/aelf?date=${date}&office=${office}`)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const doc = new DOMParser().parseFromString(await res.text(), 'text/html')
  return Array.from(doc.querySelectorAll('.lecture')).map(el => {
    const clone = el.cloneNode(true) as Element
    const titre = clone.querySelector('h4')?.textContent?.trim() ?? ''
    // Messe : le premier h5 porte le verset clé et la référence.
    const h5 = office === 'messe' ? clone.querySelector('h5') : null
    const sousTitre = h5?.textContent?.trim() ?? ''
    h5?.remove()
    clone.querySelector('h4')?.remove()
    clone.querySelectorAll('.lecture_link').forEach(x => x.remove())
    return { titre, sousTitre, html: assainir(clone) }
  }).filter(p => p.html.trim().length > 0)
}

/** Verset clé et référence de l'Évangile du jour, parmi les textes de la messe. */
export function versetDe(textes: PartieOffice[]): { verset: string; reference: string } | null {
  const evangile = textes.find(l => /[ée]vangile/i.test(l.titre))
  const m = evangile && /^«\s*(.+?)\s*»\s*\((.+)\)$/.exec(evangile.sousTitre)
  return m ? { verset: m[1], reference: m[2] } : null
}

// ── Prières de toujours ─────────────────────────────────────────────────────

export const PRIERES = {
  signe: { nom: 'Signe de croix', texte: ['Au nom du Père, et du Fils, et du Saint-Esprit. Amen.'] },
  pater: { nom: 'Notre Père', texte: ["Notre Père, qui es aux cieux, que ton nom soit sanctifié, que ton règne vienne, que ta volonté soit faite sur la terre comme au ciel.", "Donne-nous aujourd'hui notre pain de ce jour. Pardonne-nous nos offenses, comme nous pardonnons aussi à ceux qui nous ont offensés. Et ne nous laisse pas entrer en tentation, mais délivre-nous du Mal. Amen."] },
  ave: { nom: 'Je vous salue Marie', texte: ['Je vous salue Marie, pleine de grâce ; le Seigneur est avec vous. Vous êtes bénie entre toutes les femmes, et Jésus, le fruit de vos entrailles, est béni.', "Sainte Marie, Mère de Dieu, priez pour nous, pauvres pécheurs, maintenant et à l'heure de notre mort. Amen."] },
  gloria: { nom: 'Gloire au Père', texte: ['Gloire au Père, et au Fils, et au Saint-Esprit. Comme il était au commencement, maintenant et toujours, pour les siècles des siècles. Amen.'] },
  credo: { nom: 'Je crois en Dieu', texte: ["Je crois en Dieu, le Père tout-puissant, Créateur du ciel et de la terre. Et en Jésus Christ, son Fils unique, notre Seigneur, qui a été conçu du Saint-Esprit, est né de la Vierge Marie, a souffert sous Ponce Pilate, a été crucifié, est mort et a été enseveli, est descendu aux enfers, le troisième jour est ressuscité des morts, est monté aux cieux, est assis à la droite de Dieu le Père tout-puissant, d'où il viendra juger les vivants et les morts.", "Je crois en l'Esprit Saint, à la sainte Église catholique, à la communion des saints, à la rémission des péchés, à la résurrection de la chair, à la vie éternelle. Amen."] },
  salve: { nom: 'Salut, ô Reine', texte: ["Salut, ô Reine, Mère de miséricorde, notre vie, notre douceur, notre espérance, salut ! Enfants d'Ève, malheureux exilés, nous élevons nos cris vers vous ; nous soupirons vers vous, gémissant et pleurant dans cette vallée de larmes.", "Ô vous, notre avocate, tournez vers nous vos regards miséricordieux. Et, après cet exil, montrez-nous Jésus, le fruit béni de vos entrailles, ô clémente, ô miséricordieuse, ô douce Vierge Marie. Amen."] },
} as const

export type ClePriere = keyof typeof PRIERES

// ── Chapelet ────────────────────────────────────────────────────────────────

const MYSTERES = {
  joyeux: { nom: 'Mystères joyeux', liste: ["L'Annonciation", 'La Visitation', 'La Nativité', 'La Présentation de Jésus au Temple', 'Le Recouvrement de Jésus au Temple'] },
  lumineux: { nom: 'Mystères lumineux', liste: ['Le Baptême de Jésus', 'Les Noces de Cana', "L'Annonce du Royaume", 'La Transfiguration', "L'Institution de l'Eucharistie"] },
  douloureux: { nom: 'Mystères douloureux', liste: "L'Agonie au jardin des Oliviers|La Flagellation|Le Couronnement d'épines|Le Portement de la Croix|La Crucifixion".split('|') },
  glorieux: { nom: 'Mystères glorieux', liste: ['La Résurrection', "L'Ascension", 'La Pentecôte', "L'Assomption de la Vierge Marie", 'Le Couronnement de la Vierge Marie'] },
}

/** Répartition traditionnelle : lundi/samedi joyeux, mardi/vendredi douloureux, mercredi/dimanche glorieux, jeudi lumineux. */
export function mysteresDuJour(jour: number) {
  if (jour === 1 || jour === 6) return MYSTERES.joyeux
  if (jour === 2 || jour === 5) return MYSTERES.douloureux
  if (jour === 4) return MYSTERES.lumineux
  return MYSTERES.glorieux
}

export interface EtapeChapelet { priere: ClePriere; /** Numéro du mystère (0 à 4), absent au début et à la fin. */ mystere?: number; /** Grain en cours et nombre de grains, pour les Je vous salue Marie. */ grain?: number; sur?: number }

const aves = (sur: number, mystere?: number): EtapeChapelet[] => Array.from({ length: sur }, (_, i) => ({ priere: 'ave', mystere, grain: i + 1, sur }))

/** Tout le chapelet, prière après prière. */
export const ETAPES_CHAPELET: EtapeChapelet[] = [
  { priere: 'signe' }, { priere: 'credo' }, { priere: 'pater' }, ...aves(3), { priere: 'gloria' },
  ...[0, 1, 2, 3, 4].flatMap((mystere): EtapeChapelet[] => [{ priere: 'pater', mystere }, ...aves(10, mystere), { priere: 'gloria', mystere }]),
  { priere: 'salve' }, { priere: 'signe' },
]
