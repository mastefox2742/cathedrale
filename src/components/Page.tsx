'use client'

import { useId, type ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useParoisse } from '../contexts/ParoisseContext'
import { illustration } from '../config/illustrations'
import { dateBrazzaville } from '../lib/moment'

/** Briques communes à toutes les pages publiques. */

export function Page({ titre, intro, retour, etroit, enTete, photo, children }: {
  titre: ReactNode; intro?: ReactNode; retour?: { to: string; label: string }
  /** Colonne de lecture (formulaires, textes). */
  etroit?: boolean
  /** Ajouté sous l'introduction, dans le bandeau de titre. */
  enTete?: ReactNode
  /** Remplace la photo prévue pour cette page (config/illustrations). */
  photo?: string | null
  children: ReactNode
}) {
  const { icone: Icone, photo: photoPrevue, cadrage } = illustration(usePathname() ?? '/')
  const image = photo ?? photoPrevue
  return (
    <>
      <header className={`page-tete${image ? ' avec-photo' : ''}`}>
        {image && <img src={image} alt="" className="page-photo" style={{ objectPosition: cadrage }} />}
        <div className="cadre">
          {retour && <Link href={retour.to} className="retour"><ArrowLeft size={20} aria-hidden="true" />{retour.label}</Link>}
          <span className="medaillon"><Icone size={30} aria-hidden="true" /></span>
          <h1>{titre}</h1>
          {intro && <p>{intro}</p>}
          {enTete}
        </div>
      </header>
      <div className={`cadre page-corps${etroit ? ' etroit' : ''}`}>{children}</div>
    </>
  )
}

export function Chargement({ texte = 'Chargement…' }: { texte?: string }) {
  return <p className="chargement" role="status">{texte}</p>
}

export function Vide({ children }: { children: ReactNode }) {
  return <p className="vide">{children}</p>
}

export function Message({ erreur, children }: { erreur?: boolean; children: ReactNode }) {
  return <p className={`message${erreur ? ' erreur' : ''}`} role={erreur ? 'alert' : 'status'}>{children}</p>
}

/** Grande ligne cliquable : un titre, une phrase, une flèche. */
export function Ligne({ to, titre, children, avant }: { to: string; titre: ReactNode; children?: ReactNode; avant?: ReactNode }) {
  const { icone: Icone } = illustration(to)
  return (
    <Link href={to} className="ligne">
      {avant ?? <span className="medaillon"><Icone size={26} aria-hidden="true" /></span>}
      <span><strong>{titre}</strong>{children && <span>{children}</span>}</span>
      <ArrowRight size={24} aria-hidden="true" />
    </Link>
  )
}

/** Boutons à choix unique (filtres, onglets). */
export function Choix<T extends string>({ label, options, valeur, onChange }: {
  label: string; options: { cle: T; texte: string }[]; valeur: T; onChange: (v: T) => void
}) {
  return (
    <div className="choix" role="group" aria-label={label}>
      {options.map(o => <button key={o.cle} type="button" aria-pressed={valeur === o.cle} onClick={() => onChange(o.cle)}>{o.texte}</button>)}
    </div>
  )
}

/** Libellé au-dessus du champ. L'enfant reçoit l'identifiant à poser sur l'élément de saisie. */
export function Champ({ label, aide, children }: { label: string; aide?: string; children: (id: string) => ReactNode }) {
  const id = useId()
  return (
    <div className="champ">
      <label htmlFor={id}>{label}</label>
      {aide && <small>{aide}</small>}
      {children(id)}
    </div>
  )
}

/** Champ piège pour les robots : invisible, jamais rempli par une personne. */
export function Piege({ valeur, onChange }: { valeur: string; onChange: (v: string) => void }) {
  const id = useId()
  return (
    <div aria-hidden="true" className="piege">
      <label htmlFor={id}>Ne pas remplir</label>
      <input id={id} tabIndex={-1} autoComplete="off" value={valeur} onChange={e => onChange(e.target.value)} />
    </div>
  )
}

/** Le jour en grand, le mois dessous. */
export function DateBloc({ iso }: { iso: string }) {
  const d = new Date(iso.slice(0, 10) + 'T12:00:00Z')
  return <time dateTime={iso.slice(0, 10)} className="date-bloc"><span>{dateBrazzaville({ month: 'long' }, d)}</span><b>{dateBrazzaville({ day: 'numeric' }, d)}</b><small>{dateBrazzaville({ weekday: 'long' }, d)}</small></time>
}

export function Jauge({ part, texte }: { part: number; texte: string }) {
  const p = Math.max(0, Math.min(100, Math.round(part)))
  return <div className="jauge"><div role="img" aria-label={`${p} %`}><span style={{ width: `${p}%` }} /></div><small>{texte}</small></div>
}

/** « Ma paroisse » : change la paroisse affichée sur tout le site. */
export function MaParoisse() {
  const { paroisses, courante, choisir } = useParoisse()
  const id = useId()
  if (paroisses.length < 2) return courante ? <p className="ma-paroisse"><strong>{courante.nom}</strong></p> : null
  return (
    <div className="ma-paroisse">
      <label htmlFor={id}>Ma paroisse</label>
      <select id={id} value={courante?.id ?? ''} onChange={e => choisir(e.target.value)}>
        {paroisses.map(p => <option key={p.id} value={p.id}>{p.nom}</option>)}
      </select>
    </div>
  )
}
