import Link from 'next/link'
import { illustration } from '../config/illustrations'

export interface Porte { to: string; titre: string; texte: string; photo?: string; cadrage?: string }

/** Grandes cartes photo cliquables. */
export function Portes({ liste, colonnes = 2 }: { liste: Porte[]; colonnes?: 2 | 3 | 4 }) {
  return (
    <div className={`portes portes-${colonnes}`}>
      {liste.map(({ to, titre, texte, ...p }) => {
        const { icone: Icone, photo, cadrage } = illustration(to)
        return (
          <Link key={to} href={to} className="porte">
            <img src={p.photo ?? photo} alt="" loading="lazy" style={{ objectPosition: p.cadrage ?? cadrage }} />
            <span className="medaillon"><Icone size={28} aria-hidden="true" /></span>
            <strong>{titre}</strong>
            <span>{texte}</span>
          </Link>
        )
      })}
    </div>
  )
}
