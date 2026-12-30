'use client'

import { useEffect, useState } from 'react'
import {
  isNotificationSupported, requestNotificationPermission,
  saveNotificationToken, getStoredToken, storeToken,
  getStoredPrefs, storePrefs, updateNotificationPrefs,
  unsubscribeNotifications, onForegroundMessage,
  NOTIF_LABELS, type NotifPreferences,
} from '../../services/notifications'
import { dejaPropose, Invitation } from './Invitation'
import { Message } from '../Page'

async function abonner(): Promise<string | null> {
  const t = await requestNotificationPermission()
  if (!t) return null
  const prefs = getStoredPrefs()
  await saveNotificationToken(t, prefs)
  storeToken(t)
  storePrefs(prefs)
  return t
}

/** Invitation à recevoir les annonces, et messages reçus pendant la visite. */
export function NotificationPrompt() {
  const [invitation, setInvitation] = useState(false)
  const [occupe, setOccupe] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!isNotificationSupported()) return
    if (getStoredToken()) return onForegroundMessage(p => setMessage(p.notification?.title ?? 'Nouveau message'))
    if (Notification.permission !== 'default' || dejaPropose('notifications')) return
    const attente = setTimeout(() => setInvitation(true), 60000)
    return () => clearTimeout(attente)
  }, [])

  useEffect(() => {
    if (!message) return
    const fin = setTimeout(() => setMessage(null), 6000)
    return () => clearTimeout(fin)
  }, [message])

  async function accepter() {
    setOccupe(true)
    try {
      if (await abonner()) setMessage('Les notifications sont activées.')
    } catch {
      setMessage("Les notifications n'ont pas pu être activées.")
    } finally {
      setOccupe(false)
      setInvitation(false)
    }
  }

  return (
    <>
      {message && <p className="annonce-flash" role="status">{message}</p>}
      {invitation && (
        <Invitation cle="notifications" titre="Recevoir les annonces importantes ?" action="Oui, me prévenir" onAction={accepter} onFermer={() => setInvitation(false)} occupe={occupe}>
          L&apos;Évangile du jour et les nouvelles de la paroisse, sur cet appareil.
        </Invitation>
      )}
    </>
  )
}

/** Réglages, dans « Mon compte ». */
export function ReglagesNotifications() {
  const [possible, setPossible] = useState(false)
  const [token, setToken] = useState<string | null>(null)
  const [prefs, setPrefs] = useState<NotifPreferences>(getStoredPrefs)
  const [erreur, setErreur] = useState<string | null>(null)

  useEffect(() => { setPossible(isNotificationSupported()); setToken(getStoredToken() || null) }, [])

  async function essayer(action: () => Promise<void>) {
    setErreur(null)
    try { await action() } catch { setErreur('Le réglage a échoué. Merci de réessayer.') }
  }

  const activer = () => essayer(async () => {
    const t = await abonner()
    setToken(t)
    if (!t) setErreur('Votre navigateur bloque les notifications de ce site. Autorisez-les dans ses réglages.')
  })
  const regler = (nouvelles: NotifPreferences) => essayer(async () => {
    setPrefs(nouvelles)
    storePrefs(nouvelles)
    if (token) await updateNotificationPrefs(token, nouvelles)
  })
  const arreter = () => essayer(async () => {
    if (!token) return
    await unsubscribeNotifications(token)
    storeToken('')
    setToken(null)
  })

  if (!possible) return null
  return (
    <details className="pliant">
      <summary>Notifications</summary>
      <div className="formulaire">
        {token ? (
          <>
            <div>
              {(Object.keys(NOTIF_LABELS) as (keyof NotifPreferences)[]).map(cle => (
                <label key={cle} className="coche"><input type="checkbox" checked={prefs[cle]} onChange={e => regler({ ...prefs, [cle]: e.target.checked })} />{NOTIF_LABELS[cle].label}</label>
              ))}
            </div>
            <div><button type="button" onClick={arreter} className="lien-bouton danger">Ne plus rien recevoir</button></div>
          </>
        ) : <div><button type="button" onClick={activer} className="bouton clair">Activer sur cet appareil</button></div>}
        {erreur && <Message erreur>{erreur}</Message>}
      </div>
    </details>
  )
}
