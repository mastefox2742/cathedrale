import type { HoraireMesse, Paroisse } from '../services/paroisses'
import { dateBrazzaville, jourBrazzaville } from './moment'

/** Horaires de la cathédrale, affichés tant que la paroisse choisie n'a pas renseigné les siens. */
const MESSES_CATHEDRALE: HoraireMesse[] = [
  { jour: 'Lundi – Vendredi', horaires: ['07h00', '18h30'] },
  { jour: 'Samedi', horaires: ['07h00', '10h00', '18h30'] },
  { jour: 'Dimanche', horaires: ['07h00', '09h00', '11h00', '17h00'] },
]
const SLUG_CATHEDRALE = 'cathedrale-sacre-coeur'

/** Horaires de la paroisse. Null si elle existe mais n'a rien renseigné : on ne montre pas ceux d'une autre. */
export function messesDe(p: Paroisse | null): HoraireMesse[] | null {
  if (p?.horaires.messes?.length) return p.horaires.messes
  return !p || p.slug === SLUG_CATHEDRALE ? MESSES_CATHEDRALE : null
}

const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']

/** « Lundi – Vendredi », « Mardi et jeudi », « Dimanche »… couvre-t-il ce jour (0 = dimanche) ? */
export function couvreJour(libelle: string, jour = jourBrazzaville()): boolean {
  const t = libelle.toLowerCase()
  if (/tous les jours|chaque jour/.test(t)) return true
  const cites = JOURS.map((nom, i) => ({ i, pos: t.indexOf(nom) })).filter(j => j.pos >= 0).sort((a, b) => a.pos - b.pos)
  if (cites.some(j => j.i === jour)) return true
  if (cites.length !== 2 || !/[–—-]|\bau\b/.test(t)) return false
  const rang = (i: number) => (i + 6) % 7 // semaine commençant le lundi
  return rang(jour) > rang(cites[0].i) && rang(jour) < rang(cites[1].i)
}

export function messesDuJour(messes: HoraireMesse[] | null): string[] {
  return messes?.filter(m => couvreJour(m.jour)).flatMap(m => m.horaires) ?? []
}

export const nomDuJour = () => dateBrazzaville({ weekday: 'long' })
