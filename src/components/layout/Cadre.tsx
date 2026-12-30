'use client'

import type { ReactNode } from 'react'
import { Entete } from './Entete'
import { Pied } from './Pied'
import { InstallPrompt } from '../pwa/InstallPrompt'
import { OfflineBanner } from '../pwa/OfflineBanner'
import { NotificationPrompt } from '../pwa/NotificationPrompt'
import { useParoisse } from '../../contexts/ParoisseContext'

/** Gabarit de toutes les pages publiques. */
export function Cadre({ children }: { children: ReactNode }) {
  const { courante } = useParoisse()
  return (
    <div className="site">
      <Entete />
      {/* Remonté quand le visiteur change de paroisse : chaque page recharge ses contenus. */}
      <main id="contenu" tabIndex={-1} key={courante?.id ?? 'defaut'}>{children}</main>
      <Pied />
      <OfflineBanner />
      <InstallPrompt />
      <NotificationPrompt />
    </div>
  )
}
