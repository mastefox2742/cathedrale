'use client'

/** Erreur inattendue : message générique, jamais de détail technique ni de trace. */
export default function Erreur({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="site">
      <div className="cadre etroit page-corps">
        <h1>La page n&apos;a pas pu s&apos;afficher</h1>
        <p style={{ margin: '14px 0 24px' }}>Réessayez dans un instant. Si le problème continue, revenez à l&apos;accueil.</p>
        <div className="rangee">
          <button type="button" onClick={reset} className="bouton">Réessayer</button>
          <a href="/" className="bouton clair">Accueil</a>
        </div>
      </div>
    </div>
  )
}
