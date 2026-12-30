'use client'

import Link from 'next/link'
import { Clock3 } from 'lucide-react'
import { useParoisse } from '../contexts/ParoisseContext'
import { Actualites } from '../components/Actualites'
import { ConfierIntention } from '../components/ConfierIntention'
import { LiturgieDuJour } from '../components/LiturgieDuJour'
import { Services } from '../components/Services'
import { messesDe, messesDuJour, nomDuJour } from '../lib/horaires'
import { SITE } from '../config/site'

export function HomePage() {
  const { courante } = useParoisse()
  const messes = messesDuJour(messesDe(courante))

  return (
    <>
      <section className="facade">
        {SITE.videoAccueil
          ? <video className="facade-fond" src={SITE.videoAccueil} poster={SITE.imageAccueil} autoPlay muted loop playsInline aria-hidden="true" />
          : <img className="facade-fond" src={SITE.imageAccueil} alt="La façade de la cathédrale Sacré-Cœur de Brazzaville" fetchPriority="high" />}
        <div className="cadre">
          <h1>Archidiocèse <span>de Brazzaville</span></h1>
          <p>Entrez, vous êtes attendus.</p>
          <Link href="/horaires" className="facade-messes">
            <Clock3 size={24} aria-hidden="true" />
            <span>Messes de ce {nomDuJour()}{courante ? `, ${courante.nom}` : ''}</span>
            {messes.length > 0 ? messes.map(h => <b key={h}>{h}</b>) : <b>Voir les horaires</b>}
          </Link>
        </div>
      </section>

      {/* Dieu d'abord : la liturgie, la parole du cardinal, les intentions, puis les services et les actualités. */}
      <LiturgieDuJour />

      <section className="cardinal">
        <figure className="cadre">
          <img src="/cardinal-biayenda.webp" alt="Le cardinal Émile Biayenda" width={768} height={1024} loading="lazy" className="arche" />
          <div>
            <blockquote>« Où <span className="insecable">laisserais-je</span> ce peuple qui m&apos;a été confié&nbsp;? »</blockquote>
            <figcaption><strong>Cardinal Émile Biayenda</strong><br />Premier cardinal congolais, 1927-1977</figcaption>
            <Link href="/eveques/emile-biayenda" className="bouton">Découvrir sa vie</Link>
          </div>
        </figure>
      </section>

      <ConfierIntention />
      <Services />
      <Actualites />
    </>
  )
}
