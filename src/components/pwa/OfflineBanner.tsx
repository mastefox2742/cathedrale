'use client'

import { useEffect, useState } from 'react'

export function OfflineBanner() {
  // Lu après le montage : l'état réseau n'existe pas pendant le rendu serveur.
  const [offline, setOffline] = useState(false)

  useEffect(() => {
    setOffline(!navigator.onLine)
    const goOffline = () => setOffline(true)
    const goOnline  = () => setOffline(false)
    window.addEventListener('offline', goOffline)
    window.addEventListener('online',  goOnline)
    return () => {
      window.removeEventListener('offline', goOffline)
      window.removeEventListener('online',  goOnline)
    }
  }, [])

  if (!offline) return null

  return <p className="hors-ligne" role="status">Pas de connexion internet. Les pages déjà ouvertes restent lisibles.</p>
}
