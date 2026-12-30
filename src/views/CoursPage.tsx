'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { Check } from 'lucide-react'
import { Quiz } from '../components/Quiz'
import { Markdown } from '../components/Markdown'
import { Chargement, Choix, Jauge, Page, Vide } from '../components/Page'
import {
  getCoursById, getModules, getLecons,
  type Cours, type Module, type Lecon,
} from '../services/catechisme'
import { supabase } from '../services/supabase'
import { demarrerFormation, terminerFormation } from '../services/formationProgress'
import { getModulesTermines, marquerModuleTermine } from '../services/moduleProgress'

function QuizResultat({ score, total, continueLabel, onRetry, onContinue }: {
  score: number; total: number; continueLabel: string; onRetry: () => void; onContinue: () => void
}) {
  const pct = Math.round((score / total) * 100)
  return (
    <div className="quiz">
      <h3>{pct === 100 ? 'Parfait, tout est juste !' : pct >= 80 ? 'Très bien !' : pct >= 60 ? 'Bien, vous pouvez continuer.' : 'Relisez la leçon, puis réessayez.'}</h3>
      <Jauge part={pct} texte={`${score} bonne${score > 1 ? 's' : ''} réponse${score > 1 ? 's' : ''} sur ${total}`} />
      <div className="rangee">
        {pct >= 60 && <button type="button" onClick={onContinue} className="bouton">{continueLabel}</button>}
        <button type="button" onClick={onRetry} className="bouton clair">Refaire le quiz</button>
      </div>
    </div>
  )
}

function isEmbeddableVideo(url: string) {
  return /youtube\.com|youtu\.be|vimeo\.com/.test(url)
}
function toEmbedUrl(url: string) {
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/)
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`
  const vimeo = url.match(/vimeo\.com\/(\d+)/)
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`
  return url
}

function LeconContent({ lecon }: { lecon: Lecon }) {
  if (lecon.type === 'texte' || lecon.type === 'activite') return <Markdown text={lecon.contenu ?? ''} />
  if (!lecon.url) return <Vide>Ce contenu n&apos;est pas encore disponible.</Vide>
  if (lecon.type === 'video') {
    return (
      <div className="cadre-video">
        {isEmbeddableVideo(lecon.url)
          ? <iframe src={toEmbedUrl(lecon.url)} title={lecon.titre} allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
          : <video controls src={lecon.url} />}
      </div>
    )
  }
  if (lecon.type === 'audio') return <audio controls src={lecon.url} style={{ width: '100%' }} />
  if (lecon.type === 'document') return <a href={lecon.url} target="_blank" rel="noopener noreferrer" className="bouton clair">Ouvrir le document</a>
  return null
}

export function CoursPage() {
  const { coursId } = useParams<{ coursId: string }>()
  const [cours, setCours] = useState<Cours | null>(null)
  const [modules, setModules] = useState<Module[]>([])
  const [loading, setLoading] = useState(true)
  const [activeModule, setActiveModule] = useState(0)
  const [lecons, setLecons] = useState<Lecon[]>([])
  const [loadingLecons, setLoadingLecons] = useState(false)
  const [activeLecon, setActiveLecon] = useState(0)
  const [quizScore, setQuizScore] = useState<number | null>(null)
  const [progress, setProgress] = useState<Record<number, boolean>>({})
  const [userId, setUserId] = useState<string | null>(null)
  const [startedSynced, setStartedSynced] = useState(false)
  const [completedSynced, setCompletedSynced] = useState(false)
  const [horsLigne, setHorsLigne] = useState(false)
  const [telechargement, setTelechargement] = useState(false)

  useEffect(() => {
    if (coursId) setHorsLigne(localStorage.getItem(`hors-ligne-${coursId}`) === '1')
  }, [coursId])

  async function telechargerHorsLigne() {
    if (!coursId) return
    setTelechargement(true)
    try {
      const [, mods] = await Promise.all([getCoursById(coursId), getModules(coursId)])
      await Promise.all(mods.map(m => getLecons(m.id!)))
      localStorage.setItem(`hors-ligne-${coursId}`, '1')
      setHorsLigne(true)
    } catch {
      // Le téléchargement échoue silencieusement si hors ligne — l'utilisateur reste informé par le bouton inchangé.
    } finally {
      setTelechargement(false)
    }
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUserId(data.session?.user.id ?? null))
  }, [])

  useEffect(() => {
    if (!coursId) return
    Promise.all([getCoursById(coursId), getModules(coursId)])
      .then(([c, m]) => {
        setCours(c)
        setModules(m)
      })
      .catch(() => setCours(null))
      .finally(() => setLoading(false))
  }, [coursId])

  useEffect(() => {
    const mod = modules[activeModule]
    if (!mod?.id) { setLecons([]); return }
    setLoadingLecons(true)
    setActiveLecon(0)
    setQuizScore(null)
    getLecons(mod.id)
      .then(setLecons)
      .catch(() => setLecons([]))
      .finally(() => setLoadingLecons(false))
  }, [modules, activeModule])

  useEffect(() => {
    if (!userId || !coursId || startedSynced) return
    setStartedSynced(true)
    demarrerFormation(userId, coursId).catch(() => setStartedSynced(false))
  }, [userId, coursId, startedSynced])

  useEffect(() => {
    if (!userId || !coursId || modules.length === 0) return
    getModulesTermines(userId, coursId)
      .then(termines => {
        setProgress(p => {
          const next = { ...p }
          modules.forEach((m, i) => { if (m.id && termines.has(m.id)) next[i] = true })
          return next
        })
      })
      .catch(() => {})
  }, [userId, coursId, modules])

  useEffect(() => {
    if (!userId || !coursId || completedSynced || modules.length === 0) return
    const done = Object.values(progress).filter(Boolean).length
    if (done < modules.length) return
    setCompletedSynced(true)
    terminerFormation(userId, coursId).catch(() => setCompletedSynced(false))
  }, [userId, coursId, completedSynced, progress, modules.length])

  function marquerModuleActuelTermine() {
    setProgress(p => ({ ...p, [activeModule]: true }))
    const mod = modules[activeModule]
    if (userId && coursId && mod?.id) {
      marquerModuleTermine(userId, coursId, mod.id).catch(() => {})
    }
  }

  function handleQuizFinish(score: number, total: number) {
    setQuizScore(score)
    if (score / total >= 0.6) marquerModuleActuelTermine()
  }

  const hasQuizLecon = lecons.some(l => l.type === 'quiz')
  const isLastLecon = activeLecon + 1 >= lecons.length

  function goNextModule() {
    if (activeModule + 1 < modules.length) {
      setActiveModule(i => i + 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  function goNextLecon() {
    if (!isLastLecon) {
      setActiveLecon(i => i + 1)
      setQuizScore(null)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      goNextModule()
    }
  }

  function handleNonQuizContinue() {
    if (isLastLecon && !hasQuizLecon) marquerModuleActuelTermine()
    goNextLecon()
  }

  const retour = { to: '/catechese', label: 'Catéchèse' }
  if (loading) return <Page titre="Cours" retour={retour}><Chargement /></Page>
  if (!cours) return <Page titre="Cours introuvable" retour={retour}><Vide>Ce cours n&apos;existe pas ou n&apos;est plus publié.</Vide></Page>

  const mod = modules[activeModule]
  const lecon = lecons[activeLecon]
  const done = Object.values(progress).filter(Boolean).length
  const fini = done >= modules.length

  return (
    <Page titre={cours.titre} intro={cours.description} retour={retour}
      enTete={
        <div className="rangee">
          <button type="button" onClick={telechargerHorsLigne} disabled={telechargement || horsLigne} className="bouton blanc">
            {horsLigne ? 'Disponible sans internet' : telechargement ? 'Téléchargement…' : 'Garder pour lire sans internet'}
          </button>
        </div>
      }>
      {!mod ? <Vide>Aucun module publié pour ce cours pour l&apos;instant.</Vide> : (
        <div className="cours">
          <nav aria-label="Modules">
            <Jauge part={(done / modules.length) * 100} texte={`${done} module${done > 1 ? 's' : ''} terminé${done > 1 ? 's' : ''} sur ${modules.length}`} />
            <details className="pliant" open>
              <summary>Tous les modules</summary>
              <ol className="cours-etapes">
                {modules.map((m, i) => (
                  <li key={m.id}>
                    <button type="button" aria-current={i === activeModule ? 'step' : undefined} onClick={() => setActiveModule(i)}>
                      <span>{progress[i] ? <Check size={18} aria-label="Terminé" /> : m.ordre}</span>{m.titre}
                    </button>
                  </li>
                ))}
              </ol>
            </details>
          </nav>

          <article>
            <p>Module {activeModule + 1} sur {modules.length}{mod.sousTitre ? `. ${mod.sousTitre}` : ''}</p>
            <h2>{mod.titre}</h2>
            {lecons.length > 1 && (
              <Choix label="Leçons" valeur={String(activeLecon)} onChange={v => { setActiveLecon(Number(v)); setQuizScore(null) }}
                options={lecons.map((l, i) => ({ cle: String(i), texte: `${i + 1}. ${l.titre}` }))} />
            )}
            {loadingLecons ? <Chargement /> : !lecon ? (
              <>
                <Vide>Ce module n&apos;a pas encore de contenu.</Vide>
                {!progress[activeModule] && <button type="button" onClick={marquerModuleActuelTermine} className="bouton clair">Marquer comme terminé</button>}
              </>
            ) : lecon.type === 'quiz' && lecon.quiz.length > 0 ? (
              quizScore === null
                ? <Quiz key={lecon.id} questions={lecon.quiz} onFinish={score => handleQuizFinish(score, lecon.quiz.length)} />
                : <QuizResultat score={quizScore} total={lecon.quiz.length} continueLabel={isLastLecon ? 'Module suivant' : 'Leçon suivante'} onRetry={() => setQuizScore(null)} onContinue={goNextLecon} />
            ) : (
              <>
                {lecon.type === 'quiz' ? <Vide>Le quiz de ce module arrive bientôt.</Vide> : <LeconContent lecon={lecon} />}
                {!(fini && isLastLecon && activeModule + 1 >= modules.length) && (
                  <button type="button" onClick={handleNonQuizContinue} className="bouton">{isLastLecon ? 'Terminer le module' : 'Leçon suivante'}</button>
                )}
              </>
            )}
            {fini && <p className="message" role="status">Bravo, vous avez terminé ce cours. {userId && <a href={`/attestation/${coursId}`} target="_blank" rel="noopener noreferrer">Voir mon attestation</a>}</p>}
          </article>
        </div>
      )}
    </Page>
  )
}
