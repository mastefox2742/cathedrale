'use client'

import { useState, type FormEvent } from 'react'
import { useNavigate } from '../lib/navigation'
import { CLE_BROUILLON_INTENTION } from '../lib/moment'

/** « Déposez ici ce que vous portez » : le texte suit le visiteur jusqu'au mur de prière. */
export function ConfierIntention() {
  const navigate = useNavigate()
  const [intention, setIntention] = useState('')

  function confier(e: FormEvent) {
    e.preventDefault()
    // Gardé dans l'onglet, jamais dans l'adresse : une intention est personnelle.
    try { if (intention.trim()) sessionStorage.setItem(CLE_BROUILLON_INTENTION, intention.trim()) } catch { /* stockage indisponible */ }
    navigate('/prier/mur')
  }

  return (
    <section className="intention">
      <div className="cadre">
        <div>
          <h2>Déposez ici ce que vous portez</h2>
          <p>Personne ne porte sa peine seul. Confiez une intention, la communauté priera avec vous.</p>
          <form onSubmit={confier}>
            <label htmlFor="intention">Pour qui, pour quoi prier&nbsp;?</label>
            <textarea id="intention" rows={2} value={intention} onChange={e => setIntention(e.target.value)} maxLength={500} />
            <button type="submit" className="bouton or">Confier mon intention</button>
          </form>
        </div>
        <img src="/photos/bougie.webp" alt="Une bougie allumée" loading="lazy" className="arche" />
      </div>
    </section>
  )
}
