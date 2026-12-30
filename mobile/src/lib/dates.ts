/** Date du jour sur ce téléphone, au format AAAA-MM-JJ (toISOString donnerait la date de Londres). */
export function dateDuJour(): string {
  const x = new Date()
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`
}

/** « 07:00 » → « 7 h », « 18:30:00 » → « 18 h 30 ». Un texte déjà rédigé est laissé tel quel. */
export function heureLisible(heure: string): string {
  const m = heure.trim().match(/^(\d{1,2})[:h](\d{2})(:\d{2})?$/i)
  return m ? `${Number(m[1])} h${m[2] === '00' ? '' : ' ' + m[2]}` : heure
}
