'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../services/supabase'
import { getCoursById, type Cours } from '../services/catechisme'
import { getMesFormations } from '../services/formationProgress'
import { Attestation } from '../components/Attestation'
import { Chargement } from '../components/Page'

export function AttestationPage() {
  const { coursId } = useParams<{ coursId: string }>()
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  const [cours, setCours] = useState<Cours | null>(null)
  const [completedAt, setCompletedAt] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
  }, [])

  useEffect(() => {
    if (session === undefined || !coursId) return
    if (!session) { setLoading(false); return }
    Promise.all([getCoursById(coursId), getMesFormations(session.user.id)])
      .then(([c, progress]) => {
        setCours(c)
        const entry = progress.find(p => p.cours_id === coursId && p.statut === 'termine')
        setCompletedAt(entry?.completed_at ?? null)
      })
      .finally(() => setLoading(false))
  }, [session, coursId])

  if (loading || session === undefined) {
    return <div className="cadre etroit attestation-info"><Chargement /></div>
  }

  if (!session) {
    return (
      <div className="cadre etroit attestation-info">
        <p>Connectez-vous à votre compte pour voir votre attestation.</p>
      </div>
    )
  }

  if (!cours || !completedAt) {
    return (
      <div className="cadre etroit attestation-info">
        <p>
          Vous n'avez pas encore terminé ce parcours. L&apos;attestation sera disponible quand vous l&apos;aurez achevé.
        </p>
      </div>
    )
  }

  return (
    <Attestation
      emetteur="Cathédrale Sacré-Cœur de Brazzaville"
      intitule="a suivi avec succès le parcours de catéchisme"
      titre={cours.titre}
      completedAt={completedAt}
    />
  )
}
