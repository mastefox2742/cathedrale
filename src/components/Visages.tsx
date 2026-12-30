import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Mitre } from './icones'
import { EVEQUES, lienEveque } from '../config/eveques'

/** Portraits de ceux qui ont guidé l'Église de Brazzaville, du premier à aujourd'hui. Chacun ouvre sa page. */
export function Visages({ sauf }: { sauf?: string }) {
  return (
    <ol className="visages">
      {EVEQUES.filter(e => e.slug !== sauf).map(e => (
        <li key={e.slug}>
          <Link href={lienEveque(e)} className="visage">
            {e.photo ? <img src={e.photo} alt="" loading="lazy" /> : <span className="visage-vide"><Mitre size={72} strokeWidth={1.3} aria-hidden="true" /></span>}
            <b>{e.dates}</b>
            <strong>{e.nom}</strong>
            <span>{e.role}</span>
            <span className="visage-lire">Lire sa vie<ArrowRight size={18} aria-hidden="true" /></span>
          </Link>
        </li>
      ))}
    </ol>
  )
}
