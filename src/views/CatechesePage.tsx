'use client'

import { useEffect, useState } from 'react'
import { getCours, getFormationsCatechisme, type Cours, type FormationCatechisme } from '../services/catechisme'
import { Chargement, Ligne, Page, Vide } from '../components/Page'

const FAQ = [
  { q: "Mon enfant n'est pas baptisé, peut-il s'inscrire ?", r: "Oui, tout enfant est le bienvenu. Nous proposons un parcours d'initiation qui peut inclure le baptême à Pâques, en accord avec les parents." },
  { q: 'Combien coûte la catéchèse ?', r: 'La catéchèse est gratuite pour tous. Une participation libre aux frais de matériel est appréciée mais non obligatoire. Aucun enfant ne sera refusé pour raisons financières.' },
  { q: "Jusqu'à quel âge peut-on suivre le catéchisme ?", r: "Il n'y a pas de limite d'âge. Le parcours RICA est spécialement conçu pour les adultes de tout âge souhaitant découvrir ou approfondir la foi chrétienne." },
  { q: 'Comment se déroule une séance de catéchèse ?', r: "Chaque séance commence par un temps de prière, suivi d'un enseignement thématique, d'activités adaptées à l'âge, et se termine par un partage en groupe." },
  { q: "Quels documents sont requis pour l'inscription ?", r: "Acte de baptême (si baptisé), photo d'identité, carnet de santé pour les enfants. L'inscription se fait au secrétariat du lundi au vendredi de 9h à 13h." },
]

const LigneCours = ({ c }: { c: Cours }) => (
  <Ligne to={`/catechese/${c.id}`} titre={c.titre}>{[c.tranche, `${c.totalModules} module${c.totalModules > 1 ? 's' : ''}`].filter(Boolean).join(', ')}</Ligne>
)

export function CatechesePage() {
  const [cours, setCours] = useState<Cours[]>([])
  const [formations, setFormations] = useState<FormationCatechisme[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getCours(), getFormationsCatechisme()])
      .then(([c, f]) => { setCours(c); setFormations(f) })
      .catch(() => { setCours([]); setFormations([]) })
      .finally(() => setLoading(false))
  }, [])

  const coursSansFormation = cours.filter(c => !c.formationId || !formations.some(f => f.id === c.formationId))

  return (
    <Page titre="Catéchèse" intro="Pour les enfants, les jeunes et les adultes. Les cours se suivent aussi en ligne, à votre rythme.">
      {loading ? <Chargement /> : cours.length === 0 ? <Vide>Les cours en ligne arrivent bientôt. La catéchèse à la paroisse, elle, vous accueille déjà.</Vide> : (
        <>
          {formations.map(f => {
            const liste = cours.filter(c => c.formationId === f.id)
            return liste.length > 0 && (
              <section key={f.id}>
                <h2>{f.titre}</h2>
                {f.description && <p>{f.description}</p>}
                <div className="lignes">{liste.map(c => <LigneCours key={c.id} c={c} />)}</div>
              </section>
            )
          })}
          {coursSansFormation.length > 0 && (
            <section>
              <h2>{formations.length > 0 ? 'Autres cours' : 'Les cours'}</h2>
              <div className="lignes">{coursSansFormation.map(c => <LigneCours key={c.id} c={c} />)}</div>
            </section>
          )}
        </>
      )}

      <section>
        <h2>Inscrire un enfant ou un adulte</h2>
        <p>Passez au secrétariat de la paroisse, du lundi au vendredi de 9h à 13h. Pour un enfant, apportez son acte de baptême s&apos;il est baptisé, une photo d&apos;identité et son carnet de santé.</p>
        <div className="lignes">
          <Ligne to="/horaires" titre="Joindre la paroisse">Adresse et contacts</Ligne>
        </div>
      </section>

      <section>
        <h2>Vos questions</h2>
        <div>{FAQ.map(f => <details key={f.q} className="pliant"><summary>{f.q}</summary><p className="texte">{f.r}</p></details>)}</div>
      </section>
    </Page>
  )
}
