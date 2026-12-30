import type { LucideIcon } from 'lucide-react'

export interface Etape { date: string; titre?: string; texte: string; icone: LucideIcon; photo?: string; alt?: string; cadrage?: string; legende?: string }

/** Frise chronologique : un fil doré se remplit au défilement, chaque date porte une photo ou un symbole. */
export function Frise({ etapes, compacte }: { etapes: Etape[]; compacte?: boolean }) {
  return (
    <ol className={`frise${compacte ? ' compacte' : ''}`}>
      {etapes.map(({ icone: Icone, ...e }) => (
        <li key={e.date + (e.titre ?? '')}>
          {!compacte && (
            <div className="frise-image">
              {e.photo
                ? <img src={e.photo} alt={e.alt ?? ''} loading="lazy" style={{ objectPosition: e.cadrage }} />
                : <Icone size={84} strokeWidth={1.3} aria-hidden="true" />}
            </div>
          )}
          <span className="frise-point"><Icone size={22} aria-hidden="true" /></span>
          <div className="frise-texte">
            <b>{e.date}</b>
            {e.titre && <h2 className="h3">{e.titre}</h2>}
            <p>{e.texte}</p>
            {e.legende && <small>Photo : {e.legende}</small>}
          </div>
        </li>
      ))}
    </ol>
  )
}
