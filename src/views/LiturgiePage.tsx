'use client'

import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useSearchParams } from '../lib/navigation'
import { Chargement, Choix, Page, Vide } from '../components/Page'
import { dateBrazzaville, isoBrazzaville, tempsLiturgique } from '../lib/moment'
import { chargerTextes, OFFICES, type OfficeKey, type PartieOffice } from '../lib/priere'

type Texte = OfficeKey | 'messe'
const CHOIX: { cle: Texte; texte: string }[] = [
  { cle: 'messe', texte: 'Messe' },
  ...OFFICES.map(o => ({ cle: o.key as Texte, texte: o.label })),
]

function decaler(iso: string, jours: number): string {
  return new Date(Date.parse(iso + 'T12:00:00Z') + jours * 86_400_000).toISOString().slice(0, 10)
}

/** « Temps de Noël » → « temps de Noël » : seule la première lettre change. */
const minuscule = (t: string) => t[0].toLowerCase() + t.slice(1)

export function LiturgiePage() {
  const [params, setParams] = useSearchParams()
  const demande = params.get('office')
  const office = CHOIX.find(c => c.cle === demande)?.cle ?? 'messe'
  const [date, setDate] = useState(() => isoBrazzaville())
  const [resultat, setResultat] = useState<{ cle: string; textes: PartieOffice[] | null } | null>(null)
  const cle = `${date}/${office}`
  const midi = new Date(date + 'T12:00:00Z')
  const aujourdhui = isoBrazzaville()

  useEffect(() => {
    let annule = false
    chargerTextes(date, office)
      .then(textes => { if (!annule) setResultat({ cle: `${date}/${office}`, textes }) })
      .catch(() => { if (!annule) setResultat({ cle: `${date}/${office}`, textes: null }) })
    return () => { annule = true }
  }, [date, office])

  const charge = resultat?.cle === cle
  const textes = charge ? resultat.textes : null
  // L'Évangile d'abord : c'est ce que l'on vient lire.
  const evangiles = office === 'messe' ? textes?.filter(t => /[ée]vangile/i.test(t.titre)) ?? [] : []
  const autres = textes?.filter(t => !evangiles.includes(t)) ?? []

  return (
    <Page etroit titre={office === 'messe' ? "L'Évangile du jour" : OFFICES.find(o => o.key === office)!.moment}
      intro={`${dateBrazzaville({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }, midi)}, ${minuscule(tempsLiturgique(midi).label)}`}
      retour={{ to: '/prier', label: 'Prier' }}>
      <div className="jour-nav">
        <button type="button" onClick={() => setDate(d => decaler(d, -1))} className="bouton clair"><ChevronLeft size={20} aria-hidden="true" />Veille</button>
        {date !== aujourdhui && <button type="button" onClick={() => setDate(aujourdhui)} className="bouton clair">Aujourd&apos;hui</button>}
        <button type="button" onClick={() => setDate(d => decaler(d, 1))} className="bouton clair">Lendemain<ChevronRight size={20} aria-hidden="true" /></button>
      </div>

      {!charge ? <Chargement texte="Les textes arrivent…" /> : !textes?.length ? (
        <Vide>Les textes de ce jour ne sont pas disponibles. <a href={`https://www.aelf.org/${date}/romain/${office}`} target="_blank" rel="noopener noreferrer">Les lire sur aelf.org</a></Vide>
      ) : (
        <>
          {evangiles.map((l, i) => (
            <article key={i} style={{ marginBottom: 48 }}>
              <h2 style={{ marginBottom: 20 }}>{l.sousTitre || l.titre}</h2>
              <div className="lecture" dangerouslySetInnerHTML={{ __html: l.html }} />
            </article>
          ))}
          <div>
            {autres.map((l, i) => (
              <details key={`${cle}-${i}`} className="pliant" open={office !== 'messe' && i < 3}>
                <summary>{l.titre || 'Prière'}</summary>
                <div className="lecture">
                  {l.sousTitre && <h5>{l.sousTitre}</h5>}
                  <div dangerouslySetInnerHTML={{ __html: l.html }} />
                </div>
              </details>
            ))}
          </div>
          <p style={{ marginTop: 20 }}>Textes liturgiques : <a href="https://www.aelf.org" target="_blank" rel="noopener noreferrer">AELF</a></p>
        </>
      )}

      <section>
        <h2>Prier à une autre heure</h2>
        <Choix label="Texte affiché" options={CHOIX} valeur={office}
          onChange={v => { setParams(v === 'messe' ? {} : { office: v }, { replace: true }); window.scrollTo({ top: 0 }) }} />
      </section>
    </Page>
  )
}
