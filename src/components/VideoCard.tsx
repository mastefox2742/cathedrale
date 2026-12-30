'use client'

import { useState } from 'react'
import { Play } from 'lucide-react'
import { compterVue, type Evenement } from '../services/evenements'
import { LecteurVideo } from './LecteurVideo'

export function VideoCard({ ev }: { ev: Evenement }) {
  const [lecture, setLecture] = useState(false)
  const lisible = ev.platform === 'facebook' || !!ev.videoId
  const date = new Date(ev.date + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

  function lire() {
    if (ev.id) compterVue(ev.id)
    if (lisible) setLecture(true)
    else window.open(ev.url, '_blank', 'noopener')
  }

  return (
    <article className="video">
      <div className="cadre-video">
        {lecture ? <LecteurVideo evenementId={ev.id} platform={ev.platform} videoId={ev.videoId} url={ev.url} titre={ev.titre} /> : (
          <button type="button" onClick={lire} aria-label={`Regarder : ${ev.titre}`}>
            {ev.thumbnail && <img src={ev.thumbnail} alt="" loading="lazy" />}
            <span><Play size={26} aria-hidden="true" />Regarder</span>
          </button>
        )}
      </div>
      {ev.type === 'live' && ev.estEnLive && <p className="direct-badge">En direct</p>}
      <h3>{ev.titre}</h3>
      <p>{[ev.intervenant, date].filter(Boolean).join(', ')}</p>
    </article>
  )
}
