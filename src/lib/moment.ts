/**
 * L'heure et le temps liturgique vus de Brazzaville — identiques sur le serveur
 * et dans le navigateur (fuseau fixé), donc sans écart à l'hydratation.
 */
import type { OfficeKey } from './priere'

const FUSEAU = 'Africa/Brazzaville'

export function dateBrazzaville(options: Intl.DateTimeFormatOptions, date = new Date()): string {
  return date.toLocaleDateString('fr-FR', { ...options, timeZone: FUSEAU })
}

/** Date du jour à Brazzaville, AAAA-MM-JJ. */
export function isoBrazzaville(date = new Date()): string {
  return new Date(date.getTime() + 3_600_000).toISOString().slice(0, 10)
}

/** Heure décimale (18,5 = 18 h 30). Brazzaville est à UTC+1 toute l'année. */
export function heureBrazzaville(date = new Date()): number {
  return ((date.getUTCHours() + 1) % 24) + date.getUTCMinutes() / 60
}

/** Jour de la semaine à Brazzaville (0 = dimanche). */
export function jourBrazzaville(date = new Date()): number {
  return new Date(date.getTime() + 3_600_000).getUTCDay()
}

export interface Moment { office: OfficeKey; salut: string; priere: string }

export function momentDuJour(heure: number): Moment {
  if (heure < 4 || heure >= 20) return { office: 'complies', salut: 'Bonsoir', priere: "c'est l'heure des complies" }
  if (heure < 11) return { office: 'laudes', salut: 'Bonjour', priere: "c'est l'heure des laudes" }
  if (heure < 16) return { office: 'sexte', salut: 'Bonjour', priere: "c'est la prière du milieu du jour" }
  return { office: 'vepres', salut: 'Bonsoir', priere: "c'est l'heure des vêpres" }
}

// ── Temps liturgique ────────────────────────────────────────────────────────

const JOUR = 86_400_000

/** Dimanche de Pâques (calendrier grégorien, algorithme de Meeus). */
function paques(a: number): number {
  const g = a % 19, c = Math.floor(a / 100), d = a % 100
  const h = (19 * g + c - Math.floor(c / 4) - Math.floor((c - Math.floor((c + 8) / 25) + 1) / 3) + 15) % 30
  const l = (32 + 2 * (c % 4) + 2 * Math.floor(d / 4) - h - (d % 4)) % 7
  const m = Math.floor((g + 11 * h + 22 * l) / 451)
  const n = h + l - 7 * m + 114
  return Date.UTC(a, Math.floor(n / 31) - 1, (n % 31) + 1)
}

/** Premier dimanche à partir de cette date (incluse). */
function dimancheDes(t: number): number {
  return t + ((7 - new Date(t).getUTCDay()) % 7) * JOUR
}

export interface TempsLiturgique { label: string; couleur: string }

export function tempsLiturgique(date = new Date()): TempsLiturgique {
  const local = new Date(date.getTime() + 3_600_000)
  const a = local.getUTCFullYear()
  const t = Date.UTC(a, local.getUTCMonth(), local.getUTCDate())
  const p = paques(a)
  const blanc = '#FFFFFF', violet = '#B98AE0', vert = '#5CC48D'
  if (t <= dimancheDes(Date.UTC(a, 0, 7)) || t >= Date.UTC(a, 11, 25)) return { label: 'Temps de Noël', couleur: blanc }
  if (t >= dimancheDes(Date.UTC(a, 10, 27))) return { label: 'Avent', couleur: violet }
  if (t >= p - 46 * JOUR && t < p - 3 * JOUR) return { label: 'Carême', couleur: violet }
  if (t >= p - 3 * JOUR && t < p) return { label: 'Triduum pascal', couleur: blanc }
  if (t >= p && t <= p + 49 * JOUR) return { label: 'Temps pascal', couleur: blanc }
  return { label: 'Temps ordinaire', couleur: vert }
}

/** Brouillon d'intention, gardé dans l'onglet entre l'accueil, la connexion et le mur de prière. */
export const CLE_BROUILLON_INTENTION = 'intention-brouillon'
