'use client'

import { useEffect, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { Eye, EyeOff } from 'lucide-react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../services/supabase'
import { getMesFormations, type FormationProgress } from '../services/formationProgress'
import { getCours, getModules, type Cours, type Module } from '../services/catechisme'
import { getModulesTermines } from '../services/moduleProgress'
import { useParoisse } from '../contexts/ParoisseContext'
import { ProfilSections } from '../components/ProfilSections'
import { DoubleAuthentification } from '../components/securite/DoubleAuthentification'
import { Captcha, CLE_TURNSTILE } from '../components/securite/Captcha'
import { Champ, Chargement, Choix, Ligne, Message, Page } from '../components/Page'
import { CLE_BROUILLON_INTENTION } from '../lib/moment'
import { messageAuth, MESSAGE_GENERIQUE } from '../lib/securite/messagesAuth'

type Mode = 'login' | 'register'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Relié à Supabase Auth (email/mot de passe). La connexion par téléphone
 * n'est pas encore possible : Supabase exige un fournisseur SMS configuré
 * (Twilio/MessageBird/...) côté projet, ce qui n'a pas été mis en place -
 * on le signale explicitement plutôt que de faire semblant que ça marche.
 */
export function ConnexionPage({ modeInitial = 'login' }: { modeInitial?: Mode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  // Arrivée par le lien « mot de passe oublié » : on demande d'abord un nouveau mot de passe.
  const [recuperation, setRecuperation] = useState(false)
  // Compte protégé par la double authentification : code demandé après le mot de passe.
  const [codeRequis, setCodeRequis] = useState(false)

  useEffect(() => {
    if (!session) { setCodeRequis(false); return }
    supabase.auth.mfa.getAuthenticatorAssuranceLevel().then(({ data }) => {
      setCodeRequis(data?.nextLevel === 'aal2' && data.currentLevel !== 'aal2')
    })
  }, [session])

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      if (event === 'PASSWORD_RECOVERY') setRecuperation(true)
      setSession(s)
    })
    return () => sub.subscription.unsubscribe()
  }, [])

  if (session === undefined) return <Page etroit titre="Mon compte"><Chargement /></Page>
  if (session && recuperation) return <NouveauMotDePasse onFini={() => setRecuperation(false)} />
  if (session && codeRequis) return <CodeConnexion onFini={() => setCodeRequis(false)} />
  return session ? <ProfilView session={session} /> : <ConnexionForm modeInitial={modeInitial} />
}

function MotDePasse({ label, valeur, onChange, nouveau }: { label: string; valeur: string; onChange: (v: string) => void; nouveau?: boolean }) {
  const [visible, setVisible] = useState(false)
  return (
    <Champ label={label} aide={nouveau ? 'Au moins 8 caractères' : undefined}>
      {id => (
        <div className="mot-de-passe">
          <input id={id} type={visible ? 'text' : 'password'} autoComplete={nouveau ? 'new-password' : 'current-password'} value={valeur}
            onChange={e => onChange(e.target.value)} required minLength={nouveau ? 8 : undefined} className="saisie" />
          <button type="button" onClick={() => setVisible(v => !v)} aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}>
            {visible ? <EyeOff size={24} /> : <Eye size={24} />}
          </button>
        </div>
      )}
    </Champ>
  )
}

function CodeConnexion({ onFini }: { onFini: () => void }) {
  async function annuler() { await supabase.auth.signOut() }
  return (
    <Page etroit titre="Code de sécurité">
      <DoubleAuthentification onSucces={onFini} texteBouton="Se connecter" />
      <button type="button" onClick={annuler} className="lien-bouton">Annuler</button>
    </Page>
  )
}

function NouveauMotDePasse({ onFini }: { onFini: () => void }) {
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (password.length < 8) { setError('Le mot de passe doit contenir au moins 8 caractères.'); return }
    if (password !== confirmation) { setError('Les deux mots de passe ne sont pas identiques.'); return }
    setSubmitting(true)
    const { error: err } = await supabase.auth.updateUser({ password })
    setSubmitting(false)
    if (err) setError(err.message)
    else onFini()
  }

  return (
    <Page etroit titre="Nouveau mot de passe" intro="Choisissez le mot de passe que vous utiliserez désormais.">
      <form onSubmit={handleSubmit} className="formulaire">
        <MotDePasse label="Nouveau mot de passe" valeur={password} onChange={setPassword} nouveau />
        <MotDePasse label="Répétez le mot de passe" valeur={confirmation} onChange={setConfirmation} nouveau />
        {error && <Message erreur>{error}</Message>}
        <button type="submit" disabled={submitting} className="bouton">{submitting ? 'Veuillez patienter…' : 'Enregistrer le mot de passe'}</button>
      </form>
    </Page>
  )
}

function ProfilView({ session }: { session: Session }) {
  const [signingOut, setSigningOut] = useState(false)
  const [mesFormations, setMesFormations] = useState<FormationProgress[]>([])
  const [coursMap, setCoursMap] = useState<Record<string, Cours>>({})
  const [loadingFormations, setLoadingFormations] = useState(true)
  const [prochaineLecon, setProchaineLecon] = useState<{ cours: Cours; module: Module } | null>(null)
  const email = session.user.email ?? ''

  useEffect(() => {
    Promise.all([getMesFormations(session.user.id), getCours()])
      .then(([progress, cours]) => {
        setMesFormations(progress)
        setCoursMap(Object.fromEntries(cours.filter(c => c.id).map(c => [c.id as string, c])))
      })
      .catch(() => {})
      .finally(() => setLoadingFormations(false))
  }, [session.user.id])

  useEffect(() => {
    const enCours = mesFormations.find(f => f.statut === 'en_cours')
    const cours = enCours ? coursMap[enCours.cours_id] : undefined
    if (!enCours || !cours?.id) { setProchaineLecon(null); return }
    Promise.all([getModules(cours.id), getModulesTermines(session.user.id, cours.id)])
      .then(([modules, termines]) => {
        const suivant = modules.find(m => m.id && !termines.has(m.id))
        setProchaineLecon(suivant ? { cours, module: suivant } : null)
      })
      .catch(() => setProchaineLecon(null))
  }, [mesFormations, coursMap, session.user.id])

  async function handleSignOut() {
    setSigningOut(true)
    await supabase.auth.signOut()
    setSigningOut(false)
  }

  // Intention écrite avant la connexion : on y ramène la personne.
  const [brouillon, setBrouillon] = useState(false)
  useEffect(() => {
    try { setBrouillon(!!sessionStorage.getItem(CLE_BROUILLON_INTENTION)) } catch { /* stockage indisponible */ }
  }, [])

  return (
    <Page etroit titre="Mon compte" intro={email}>
      {(brouillon || prochaineLecon) && (
        <div className="lignes">
          {brouillon && <Ligne to="/prier/mur" titre="Votre intention de prière vous attend">La relire et la confier</Ligne>}
          {prochaineLecon && <Ligne to={`/catechese/${prochaineLecon.cours.id}`} titre={`Continuer : ${prochaineLecon.module.titre}`}>{prochaineLecon.cours.titre}</Ligne>}
        </div>
      )}

      <ProfilSections>
        <section>
          <h2>Mes formations</h2>
          {loadingFormations ? <Chargement /> : mesFormations.length === 0 ? (
            <p>Aucune formation commencée. <Link href="/catechese">Voir la catéchèse</Link></p>
          ) : (
            <div className="lignes">
              {mesFormations.map(f => (
                <div key={f.id} className="ligne fixe">
                  <span><strong>{coursMap[f.cours_id]?.titre ?? 'Formation'}</strong><span>{f.statut === 'termine' ? 'Terminée' : 'En cours'}</span></span>
                  {f.statut === 'termine'
                    ? <a href={`/attestation/${f.cours_id}`} target="_blank" rel="noopener noreferrer" className="lien-bouton">Attestation</a>
                    : <Link href={`/catechese/${f.cours_id}`} className="lien-bouton">Continuer</Link>}
                </div>
              ))}
            </div>
          )}
        </section>
      </ProfilSections>

      <section>
        <button type="button" onClick={handleSignOut} disabled={signingOut} className="bouton clair">{signingOut ? 'Déconnexion…' : 'Me déconnecter'}</button>
      </section>
    </Page>
  )
}

function ConnexionForm({ modeInitial }: { modeInitial: Mode }) {
  const { paroisses, courante } = useParoisse()
  const [mode, setMode] = useState<Mode>(modeInitial)
  const [nom, setNom] = useState('')
  const [paroisseId, setParoisseId] = useState('')
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [captcha, setCaptcha] = useState<string | null>(null)
  const [cycleCaptcha, setCycleCaptcha] = useState(0)
  const [consentement, setConsentement] = useState(false)
  const captchaManquant = !!CLE_TURNSTILE && !captcha
  const nouveauCaptcha = () => setCycleCaptcha(c => c + 1)

  async function motDePasseOublie() {
    setError(null)
    if (!EMAIL_RE.test(identifier)) { setError("Saisissez d'abord votre adresse email ci-dessus."); return }
    if (captchaManquant) { setError("Cochez d'abord la case de vérification anti-robot."); return }
    const { error: err } = await supabase.auth.resetPasswordForEmail(identifier, { redirectTo: `${window.location.origin}/connexion`, captchaToken: captcha ?? undefined })
    nouveauCaptcha()
    // Même message que l'adresse ait un compte ou non (pas d'énumération des comptes).
    if (err && messageAuth(err) !== MESSAGE_GENERIQUE) setError(messageAuth(err))
    else setNotice("Si un compte existe pour cette adresse, un email de réinitialisation vient d'être envoyé.")
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setNotice(null)

    if (!EMAIL_RE.test(identifier)) {
      setError("La connexion par téléphone n'est pas encore disponible : utilisez une adresse email.")
      return
    }

    if (captchaManquant) { setError('Cochez la case de vérification anti-robot.'); return }
    if (mode === 'register' && !consentement) { setError("Merci d'accepter la politique de confidentialité pour créer un compte."); return }

    setSubmitting(true)
    try {
      if (mode === 'login') {
        const { error: authError } = await supabase.auth.signInWithPassword({ email: identifier, password, options: { captchaToken: captcha ?? undefined } })
        if (authError) throw authError
      } else {
        // Le profil et l'appartenance à la paroisse sont créés côté base (trigger handle_new_user).
        const { data, error: authError } = await supabase.auth.signUp({
          email: identifier, password,
          options: { captchaToken: captcha ?? undefined, data: { nom: nom.trim(), parish_id: paroisseId || courante?.id || null } },
        })
        if (authError) throw authError
        if (!data.session) {
          setNotice('Compte créé ! Vérifiez votre boîte mail pour confirmer votre adresse avant de vous connecter.')
          setMode('login')
        }
      }
    } catch (err) {
      setError(messageAuth(err))
    } finally {
      setSubmitting(false)
      nouveauCaptcha()
    }
  }

  return (
    <Page etroit titre={mode === 'login' ? 'Me connecter' : 'Créer mon compte'}
      intro="Un compte gratuit pour confier une intention, suivre une formation et retrouver vos demandes. Le reste du site est ouvert à tous.">
      <div style={{ marginBottom: 32 }}>
        <Choix label="Compte" valeur={mode} onChange={setMode} options={[{ cle: 'login', texte: "J'ai un compte" }, { cle: 'register', texte: 'Créer un compte' }]} />
      </div>
      <form onSubmit={handleSubmit} className="formulaire">
        {mode === 'register' && (
          <>
            <Champ label="Nom et prénom">{id => <input id={id} type="text" autoComplete="name" value={nom} onChange={e => setNom(e.target.value)} required className="saisie" />}</Champ>
            {paroisses.length > 0 && (
              <Champ label="Ma paroisse">
                {id => (
                  <select id={id} value={paroisseId || courante?.id || ''} onChange={e => setParoisseId(e.target.value)} className="saisie">
                    {paroisses.map(p => <option key={p.id} value={p.id}>{p.nom}</option>)}
                  </select>
                )}
              </Champ>
            )}
          </>
        )}
        <Champ label="Adresse email">
          {id => <input id={id} type="text" inputMode="email" autoCapitalize="none" autoComplete={mode === 'login' ? 'username' : 'email'} value={identifier} onChange={e => setIdentifier(e.target.value.trim())} required className="saisie" />}
        </Champ>
        <div>
          <MotDePasse key={mode} label="Mot de passe" valeur={password} onChange={setPassword} nouveau={mode === 'register'} />
          {mode === 'login' && <button type="button" onClick={motDePasseOublie} className="lien-bouton">Mot de passe oublié ?</button>}
        </div>
        {mode === 'register' && (
          <label className="coche">
            <input type="checkbox" checked={consentement} onChange={e => setConsentement(e.target.checked)} />
            <span>J&apos;accepte la <a href="/confidentialite" target="_blank" rel="noopener" style={{ color: 'var(--azur)', textDecoration: 'underline' }}>politique de confidentialité</a>. Mes données servent uniquement à la vie de ma paroisse.</span>
          </label>
        )}
        <Captcha onJeton={setCaptcha} cycle={cycleCaptcha} />
        {error && <Message erreur>{error}</Message>}
        {notice && <Message>{notice}</Message>}
        <button type="submit" disabled={submitting} className="bouton">{submitting ? 'Veuillez patienter…' : mode === 'login' ? 'Me connecter' : 'Créer mon compte'}</button>
      </form>
    </Page>
  )
}
