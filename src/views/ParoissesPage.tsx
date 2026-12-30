'use client'

import { useState } from 'react'
import { Navigation } from 'lucide-react'
import { useParoisse } from '../contexts/ParoisseContext'
import { paroisseLaPlusProche } from '../services/paroisses'
import { Champ, Chargement, Ligne, Message, Page, Vide } from '../components/Page'

/** « Kintélé » se trouve aussi en tapant « kintele ». */
const simple = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

export function ParoissesPage() {
  const { paroisses, courante, choisir, chargement } = useParoisse()
  const [recherche, setRecherche] = useState('')
  const [geo, setGeo] = useState<{ etat: 'idle' | 'cherche' | 'ok' | 'erreur'; message?: string }>({ etat: 'idle' })

  const q = simple(recherche.trim())
  const liste = paroisses.filter(p => !q || simple(`${p.nom} ${p.quartier ?? ''} ${p.adresse ?? ''} ${p.cure ?? ''}`).includes(q))

  function localiser() {
    if (!navigator.geolocation) { setGeo({ etat: 'erreur', message: "La localisation n'est pas disponible sur cet appareil." }); return }
    setGeo({ etat: 'cherche' })
    navigator.geolocation.getCurrentPosition(
      pos => {
        const res = paroisseLaPlusProche(paroisses, pos.coords.latitude, pos.coords.longitude)
        if (!res) { setGeo({ etat: 'erreur', message: "Aucune paroisse n'a encore indiqué sa position." }); return }
        choisir(res.paroisse.id)
        setGeo({ etat: 'ok', message: `La plus proche est ${res.paroisse.nom}, à environ ${res.km < 1 ? `${Math.round(res.km * 1000)} m` : `${res.km.toFixed(1).replace('.', ',')} km`}. Le site affiche maintenant ses horaires.` })
      },
      () => setGeo({ etat: 'erreur', message: 'Nous ne pouvons pas lire votre position. Cherchez plutôt par nom ou par quartier.' }),
      { timeout: 10000, maximumAge: 300000 },
    )
  }

  return (
    <Page titre="Trouver une paroisse" intro="Cherchez par nom ou par quartier, ou laissez-nous trouver la plus proche.">
      <div className="outils" style={{ alignItems: 'end' }}>
        <Champ label="Nom ou quartier">{id => <input id={id} type="search" value={recherche} onChange={e => setRecherche(e.target.value)} className="saisie" />}</Champ>
        <button type="button" onClick={localiser} className="bouton" disabled={geo.etat === 'cherche' || paroisses.length === 0}>
          <Navigation size={20} aria-hidden="true" />{geo.etat === 'cherche' ? 'Recherche…' : 'La plus proche de moi'}
        </button>
      </div>
      {geo.message && <Message erreur={geo.etat === 'erreur'}>{geo.message}</Message>}

      {chargement ? <Chargement /> : liste.length === 0 ? (
        <Vide>{q ? `Aucune paroisse ne correspond à « ${recherche.trim()} ».` : 'La liste des paroisses est indisponible pour le moment. Réessayez dans un instant.'}</Vide>
      ) : (
        <div className="lignes" style={{ marginTop: 28 }}>
          {liste.map(p => (
            <Ligne key={p.id} to={`/paroisses/${p.slug}`} titre={p.nom}>
              {[p.quartier || p.adresse, courante?.id === p.id && 'ma paroisse'].filter(Boolean).join(', ') || p.ville}
            </Ligne>
          ))}
        </div>
      )}
    </Page>
  )
}
