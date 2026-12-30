import Link from 'next/link'
import { ACTIONS, LEGAL, MENU } from '../../config/menu'
import { SITE } from '../../config/site'

export function Pied() {
  return (
    <footer className="pied">
      <div className="cadre">
        <div className="pied-haut">
          <div className="pied-marque">
            <img src="/logo-archidiocese.png" alt={SITE.nom} width={120} height={114} loading="lazy" />
            <p>Avenue de la Paix, Centre-ville<br />Brazzaville<br />République du Congo</p>
            <div className="rangee">{ACTIONS.map((l, i) => <Link key={l.to} href={l.to} prefetch={false} className={`bouton ${i ? 'contour' : 'or'}`}>{l.label}</Link>)}</div>
          </div>
          {MENU.map(g => (
            <div key={g.titre}>
              <h2>{g.titre}</h2>
              <ul>{g.liens.map(l => <li key={l.to}><Link href={l.to} prefetch={false}>{l.label}</Link></li>)}</ul>
            </div>
          ))}
        </div>
        <ul className="pied-bas">
          <li>© {new Date().getFullYear()} {SITE.nom}</li>
          {LEGAL.map(l => <li key={l.to}><Link href={l.to} prefetch={false}>{l.label}</Link></li>)}
        </ul>
      </div>
    </footer>
  )
}
