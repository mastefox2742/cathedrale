import type { ReactNode } from 'react'

const cleStockage = (cle: string) => `invitation-${cle}`

/** Une invitation refusée ne revient pas. */
export function dejaPropose(cle: string): boolean {
  try { return localStorage.getItem(cleStockage(cle)) !== null } catch { return false }
}

export function Invitation({ cle, titre, children, action, onAction, onFermer, occupe }: {
  cle: string; titre: string; children: ReactNode; action: string; onAction: () => void; onFermer: () => void; occupe?: boolean
}) {
  function fermer() {
    try { localStorage.setItem(cleStockage(cle), '1') } catch { /* stockage indisponible */ }
    onFermer()
  }
  return (
    <aside className="invitation" aria-label={titre}>
      <p><strong>{titre}</strong><br />{children}</p>
      <div className="rangee">
        <button type="button" onClick={onAction} disabled={occupe} className="bouton">{action}</button>
        <button type="button" onClick={fermer} className="bouton clair">Non merci</button>
      </div>
    </aside>
  )
}
