'use client'

import { useState } from 'react'
import { Jauge } from './Page'
import type { QuizQuestion } from '../services/catechisme'

export function Quiz({ questions, onFinish }: { questions: QuizQuestion[]; onFinish: (score: number) => void }) {
  const [idx, setIdx] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [confirmed, setConfirmed] = useState(false)
  const [score, setScore] = useState(0)

  const q = questions[idx]
  const isCorrect = selected === q.bonneReponse

  function confirm() {
    if (selected === null) return
    setConfirmed(true)
    if (selected === q.bonneReponse) setScore(s => s + 1)
  }

  function next() {
    if (idx + 1 < questions.length) {
      setIdx(i => i + 1)
      setSelected(null)
      setConfirmed(false)
    } else {
      onFinish(score + (selected === q.bonneReponse ? 1 : 0))
    }
  }

  return (
    <div className="quiz">
      <Jauge part={(idx / questions.length) * 100} texte={`Question ${idx + 1} sur ${questions.length}`} />
      <h3>{q.question}</h3>
      <div className="quiz-reponses" role="group" aria-label="Réponses">
        {q.reponses.map((r, i) => {
          const verdict = !confirmed ? '' : i === q.bonneReponse ? 'juste' : i === selected ? 'faux' : ''
          return (
            <button key={i} type="button" disabled={confirmed} onClick={() => setSelected(i)} aria-pressed={selected === i} className={verdict || undefined}>
              {r}{verdict === 'juste' && <strong>Bonne réponse</strong>}{verdict === 'faux' && <strong>Votre réponse</strong>}
            </button>
          )
        })}
      </div>
      {confirmed && (
        <div className={`message${isCorrect ? '' : ' erreur'}`} role="status">
          <p>{isCorrect ? 'Bonne réponse !' : 'Pas tout à fait.'}</p>
          {q.explication && <p style={{ fontWeight: 400 }}>{q.explication}</p>}
        </div>
      )}
      {confirmed
        ? <button type="button" onClick={next} className="bouton">{idx + 1 < questions.length ? 'Question suivante' : 'Voir mon résultat'}</button>
        : <button type="button" onClick={confirm} disabled={selected === null} className="bouton">Valider ma réponse</button>}
    </div>
  )
}
