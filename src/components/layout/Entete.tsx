'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronDown, Menu, Search, UserRound, X } from 'lucide-react'
import { NavLink, useNavigate } from '../../lib/navigation'
import { ACTIONS, MENU, PRINCIPAUX, RACCOURCIS } from '../../config/menu'
import { illustration } from '../../config/illustrations'
import { SITE } from '../../config/site'

/** En-tête (liens principaux sur ordinateur, bouton Menu partout) et menu complet. */
export function Entete() {
  const [ouvert, setOuvert] = useState(false)
  // Groupe déplié sur téléphone ; sur ordinateur tous sont visibles.
  const [groupe, setGroupe] = useState(0)
  const fermer = () => setOuvert(false)
  const [pose, setPose] = useState(false)
  const chemin = usePathname()
  const menu = useRef<HTMLDialogElement>(null)
  // Accès discret à l'administration : appui de 3 secondes sur le logo.
  const navigate = useNavigate()
  const appui = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const presser = () => { appui.current = setTimeout(() => navigate('/admin'), 3000) }
  const relacher = () => clearTimeout(appui.current)

  // Transparent sur la photo d'accueil, blanc dès qu'on défile.
  useEffect(() => {
    const fn = () => setPose(window.scrollY > 40)
    fn()
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  // <dialog> gère seul Échap, le focus et l'arrière-plan inactif.
  useEffect(() => {
    if (ouvert) menu.current?.showModal()
    else menu.current?.close()
    document.body.style.overflow = ouvert ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [ouvert])

  useEffect(() => { setOuvert(false) }, [chemin])

  return (
    <>
      <a href="#contenu" className="passer">Aller au contenu</a>
      <header className={`entete${pose ? ' pose' : ''}`}>
        <Link href="/" className="entete-marque">
          <img src="/logo.png" alt="" width={48} height={48} onPointerDown={presser} onPointerUp={relacher} onPointerLeave={relacher} onPointerCancel={relacher} />
          <strong>{SITE.nom}</strong>
        </Link>
        <nav className="entete-liens" aria-label="Pages principales">
          {PRINCIPAUX.map(l => <NavLink key={l.to} to={l.to}>{l.label}</NavLink>)}
        </nav>
        <div className="entete-actions">
          <Link href="/recherche" className="entete-compte" aria-label="Rechercher"><Search size={22} aria-hidden="true" /></Link>
          <Link href="/connexion" prefetch={false} className="entete-compte" aria-label="Mon compte"><UserRound size={22} aria-hidden="true" /></Link>
          <button type="button" className="entete-menu" onClick={() => setOuvert(true)}><Menu size={22} aria-hidden="true" />Menu</button>
        </div>
      </header>

      <dialog ref={menu} className="menu" aria-label="Menu du site" onClose={() => setOuvert(false)}
        onClick={e => { if (e.target === e.currentTarget) setOuvert(false) }}>
        <div className="menu-corps">
          <div className="menu-tete">
            <Link href="/" className="entete-marque" onClick={fermer}><img src="/logo.png" alt="" width={48} height={48} /><strong>{SITE.nom}</strong></Link>
            <button type="button" onClick={fermer} className="bouton blanc"><X size={20} aria-hidden="true" />Fermer</button>
          </div>
          <div className="menu-accueil">
            <nav className="menu-cases" aria-label="Accès rapides">
              {RACCOURCIS.map(l => {
                const { icone: Icone } = illustration(l.to)
                return <NavLink key={l.to} to={l.to} end onClick={fermer}><Icone size={32} aria-hidden="true" />{l.label}</NavLink>
              })}
            </nav>
            <Link href="/recherche" className="menu-recherche" onClick={fermer}><Search size={24} aria-hidden="true" />Rechercher sur le site</Link>
          </div>
          <nav className="menu-groupes" aria-label="Toutes les pages">
            {MENU.map((g, i) => (
              <div key={g.titre} className={groupe === i ? 'deplie' : undefined}>
                <h3><button type="button" aria-expanded={groupe === i} aria-controls={`menu-${i}`} onClick={() => setGroupe(groupe === i ? -1 : i)}>{g.titre}<ChevronDown size={24} aria-hidden="true" /></button><span>{g.titre}</span></h3>
                <div id={`menu-${i}`} className="menu-liens">
                  {g.liens.map(l => {
                    const { icone: Icone } = illustration(l.to)
                    return <NavLink key={l.to} to={l.to} end onClick={fermer}><span className="medaillon"><Icone size={22} aria-hidden="true" /></span><span>{l.label}{l.aide && <small>{l.aide}</small>}</span></NavLink>
                  })}
                </div>
              </div>
            ))}
          </nav>
          <div className="menu-bas">
            {ACTIONS.map((l, i) => {
              const { icone: Icone } = illustration(l.to)
              return <Link key={l.to} href={l.to} prefetch={false} onClick={fermer} className={`bouton ${i ? 'clair' : 'or'}`}><Icone size={22} aria-hidden="true" />{l.label}</Link>
            })}
          </div>
        </div>
      </dialog>
    </>
  )
}
