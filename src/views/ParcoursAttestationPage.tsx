'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useAuth } from '../contexts/AuthContext'
import { getParcoursBySlug, getEtapes, getEtapesTerminees, type Parcours } from '../services/parcours'
import { getParoisseById } from '../services/paroisses'
import { Attestation } from '../components/Attestation'
import { Chargement } from '../components/Page'

const INTITULES: Record<Parcours['type'], string> = {
  decouvrir: 'a suivi avec succès le parcours de découverte de la foi',
  conversion: 'a suivi avec succès le parcours',
  approfondir: 'a suivi avec succès le parcours de formation chrétienne',
  neuvaine: 'a prié la neuvaine',
  retraite: 'a suivi la retraite en ligne',
  formation_staff: 'a suivi avec succès la formation obligatoire',
}

export function ParcoursAttestationPage() {
  const { slug } = useParams<{ slug: string }>()
  const { user, loading: authLoading } = useAuth()
  const [parcours, setParcours] = useState<Parcours | null>(null)
  const [emetteur, setEmetteur] = useState('Archidiocèse de Brazzaville')
  const [completedAt, setCompletedAt] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (authLoading) return
    if (!user || !slug) { setLoading(false); return }
    getParcoursBySlug(slug).then(async p => {
      setParcours(p)
      if (!p) return
      const [etapes, faites] = await Promise.all([getEtapes(p.id), getEtapesTerminees(user.id, p.id)])
      if (etapes.length > 0 && etapes.every(e => faites.has(e.id))) {
        setCompletedAt([...faites.values()].sort().at(-1) ?? null)
      }
      if (p.parishId) {
        const par = await getParoisseById(p.parishId).catch(() => null)
        if (par) setEmetteur(`${par.nom}, Brazzaville`)
      }
    }).finally(() => setLoading(false))
  }, [slug, user, authLoading])

  if (loading || authLoading) {
    return <div className="cadre etroit attestation-info"><Chargement /></div>
  }

  if (!user || !parcours || !completedAt) {
    return (
      <div className="cadre etroit attestation-info">
        <p>
          {!user
            ? 'Connectez-vous à votre compte pour voir votre attestation.'
            : "L'attestation n'est disponible qu'une fois toutes les étapes du parcours terminées."}
        </p>
        <Link href={user ? `/parcours/${slug}` : '/connexion'} className="bouton">{user ? 'Reprendre le parcours' : 'Se connecter'}</Link>
      </div>
    )
  }

  return (
    <Attestation
      emetteur={emetteur}
      intitule={INTITULES[parcours.type]}
      titre={parcours.titre}
      completedAt={completedAt}
      signataire={parcours.type === 'formation_staff' ? 'Le responsable' : "L'accompagnateur"}
    />
  )
}
