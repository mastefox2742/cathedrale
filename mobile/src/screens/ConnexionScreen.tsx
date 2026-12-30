import { useEffect, useState } from 'react'
import { useNavigation } from '@react-navigation/native'
import type { Session } from '@supabase/supabase-js'
import { View, Text, ActivityIndicator, Alert, Linking } from 'react-native'
import { Screen } from '../components/Screen'
import { BackHeader, Card, TuileIcone, TitreSection, LigneLien, Badge, PrimaryButton, Champ } from '../components/ui'
import { Appui, Cascade } from '../components/mouvement'
import { Icon } from '../components/Icon'
import { DesignIcon } from '../components/DesignIcon'
import { r, f, ombre, alpha } from '../theme/design'
import { useTheme, creerStyles } from '../theme/theme'
import { supabase } from '../services/supabase'
import { getMesRoles } from '../services/staff'
import { getMesFormations, type FormationProgress } from '../services/formations'
import { getCours, getModules, type Cours, type Module } from '../services/catechisme'
import { getModulesTermines } from '../services/moduleProgress'
import { CodeMfa } from '../components/securite/CodeMfa'
import { CaptchaMobile, CAPTCHA_ACTIF } from '../components/securite/CaptchaMobile'
import { messageAuth } from '../lib/messagesAuth'

type Mode = 'login' | 'register'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function ConnexionScreen() {
  const { d } = useTheme()
  const [session, setSession] = useState<Session | null | undefined>(undefined)

  // Compte équipé de la double authentification : code demandé après le mot de passe.
  const [codeRequis, setCodeRequis] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session) { setCodeRequis(false); return }
    supabase.auth.mfa.getAuthenticatorAssuranceLevel().then(({ data }) => {
      setCodeRequis(data?.nextLevel === 'aal2' && data.currentLevel !== 'aal2')
    })
  }, [session])

  if (session === undefined) {
    return (
      <Screen entete={<BackHeader title="Mon espace" />}>
        <ActivityIndicator color={d.titre} style={{ marginTop: 80 }} />
      </Screen>
    )
  }

  if (session && codeRequis) {
    return (
      <Screen entete={<BackHeader title="Mon espace" />}>
        <CodeMfa onSucces={() => setCodeRequis(false)} onAnnuler={() => { supabase.auth.signOut() }} />
      </Screen>
    )
  }
  return session ? <ProfilView session={session} /> : <ConnexionForm />
}

function ProfilView({ session }: { session: Session }) {
  const { d, t } = useTheme()
  const styles = useStyles()
  const navigation = useNavigation<any>()
  const [estStaff, setEstStaff] = useState(false)
  useEffect(() => { getMesRoles(session.user.id).then(r => setEstStaff(r.estStaff)).catch(() => {}) }, [session.user.id])
  const [signingOut, setSigningOut] = useState(false)
  const [mesFormations, setMesFormations] = useState<FormationProgress[]>([])
  const [coursMap, setCoursMap] = useState<Record<string, Cours>>({})
  const [loadingFormations, setLoadingFormations] = useState(true)
  const [prochaineLecon, setProchaineLecon] = useState<{ cours: Cours; module: Module } | null>(null)
  const email = session.user.email ?? ''
  const initial = email.charAt(0).toUpperCase() || '?'

  useEffect(() => {
    Promise.all([getMesFormations(session.user.id), getCours()])
      .then(([progress, cours]) => {
        setMesFormations(progress)
        setCoursMap(Object.fromEntries(cours.filter((c) => c.id).map((c) => [c.id as string, c])))
      })
      .catch(() => {})
      .finally(() => setLoadingFormations(false))
  }, [session.user.id])

  useEffect(() => {
    const enCours = mesFormations.find((f) => f.statut === 'en_cours')
    const cours = enCours ? coursMap[enCours.cours_id] : undefined
    if (!enCours || !cours?.id) { setProchaineLecon(null); return }
    Promise.all([getModules(cours.id), getModulesTermines(session.user.id, cours.id)])
      .then(([modules, termines]) => {
        const suivant = modules.find((m) => m.id && !termines.has(m.id))
        setProchaineLecon(suivant ? { cours, module: suivant } : null)
      })
      .catch(() => setProchaineLecon(null))
  }, [mesFormations, coursMap, session.user.id])

  async function handleSignOut() {
    setSigningOut(true)
    const { error } = await supabase.auth.signOut()
    setSigningOut(false)
    if (error) Alert.alert('Erreur', error.message)
  }

  return (
    <Screen entete={<BackHeader title="Mon espace" />}>
      <Cascade style={{ paddingHorizontal: 16, paddingTop: 16, gap: 12 }}>
        <View style={[styles.profil, ombre.sm]}>
          <View style={styles.avatar}><Text style={styles.avatarTexte}>{initial}</Text></View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={[t.grand, { color: d.white }]}>Bonjour</Text>
            <Text style={[t.sous, { color: alpha(d.white, 0.8) }]} numberOfLines={1}>{email}</Text>
          </View>
        </View>

        {prochaineLecon && (
          <LigneLien emoji={prochaineLecon.module.emoji} titre={prochaineLecon.module.titre} sous={`Prochaine leçon · ${prochaineLecon.cours.titre}`} onPress={() => navigation.navigate('Formations')} style={{ borderColor: d.accent }} />
        )}

        <TitreSection titre="Mes formations" style={{ marginTop: 14 }} />
        {loadingFormations ? <ActivityIndicator color={d.titre} /> : mesFormations.length === 0 ? (
          <LigneLien icone="graduation-cap" ton="or" titre="Commencer une formation" sous="Aucune formation commencée pour l'instant" onPress={() => navigation.navigate('Formations')} />
        ) : mesFormations.map(x => {
          const c = coursMap[x.cours_id]
          const fini = x.statut === 'termine'
          return (
            <Card key={x.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 }}>
              <TuileIcone emoji={c?.emoji ?? '📘'} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={t.titre} numberOfLines={2}>{c?.titre ?? 'Formation'}</Text>
                {fini && (
                  <Appui onPress={() => Linking.openURL(`${process.env.EXPO_PUBLIC_SITE_URL}/attestation/${x.cours_id}`)} hitSlop={8} style={{ alignSelf: 'flex-start' }}>
                    <Text style={t.or}>Voir l'attestation</Text>
                  </Appui>
                )}
              </View>
              <Badge label={fini ? 'Terminé' : 'En cours'} color={fini ? d.chart3 : d.or} background={alpha(fini ? d.chart3 : d.accent, 0.14)} />
            </Card>
          )
        })}

        {estStaff && <LigneLien icone="shield-check" titre="Espace de l'équipe" sous="Rôles et alertes à traiter" onPress={() => navigation.navigate('EspaceStaff')} />}

        <PrimaryButton variante="danger" label="Se déconnecter" chargement={signingOut} onPress={handleSignOut} style={{ marginTop: 18 }} />
      </Cascade>
    </Screen>
  )
}

function ConnexionForm() {
  const { d, t } = useTheme()
  const styles = useStyles()
  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [captcha, setCaptcha] = useState<string | null>(null)
  const [cycleCaptcha, setCycleCaptcha] = useState(0)
  const [consentement, setConsentement] = useState(false)

  async function submit() {
    if (!EMAIL_RE.test(email)) {
      Alert.alert('Adresse invalide', 'Merci de saisir une adresse email valide.')
      return
    }
    if (CAPTCHA_ACTIF && !captcha) { Alert.alert('Vérification', 'Patientez pendant la vérification anti-robot, puis réessayez.'); return }
    if (mode === 'register' && !consentement) { Alert.alert('Confidentialité', "Merci d'accepter la politique de confidentialité pour créer un compte."); return }
    setSubmitting(true)
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password, options: { captchaToken: captcha ?? undefined } })
        if (error) throw error
      } else {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { captchaToken: captcha ?? undefined } })
        if (error) throw error
        if (!data.session) {
          Alert.alert('Compte créé !', 'Vérifiez votre boîte mail pour confirmer votre adresse avant de vous connecter.')
          setMode('login')
        }
      }
    } catch (err) {
      Alert.alert('Erreur', messageAuth(err))
    } finally {
      setSubmitting(false)
      setCycleCaptcha(c => c + 1)
    }
  }

  return (
    <Screen entete={<BackHeader title="Mon espace" />}>
      <Cascade style={{ paddingHorizontal: 16, paddingTop: 24, gap: 16 }}>
        <View style={{ alignItems: 'center' }}>
          <TuileIcone icone="mdi:cross" ton="plein" taille={60} />
          <Text style={[t.grand, { marginTop: 16, textAlign: 'center' }]}>Votre espace paroissial</Text>
          <Text style={[t.sous, { marginTop: 4, textAlign: 'center', maxWidth: 310 }]}>
            Pour demander une prière et suivre une formation.
          </Text>
        </View>

        <View style={styles.onglets}>
          {([['login', 'Se connecter'], ['register', 'Créer un compte']] as const).map(([cle, label]) => (
            <Appui key={cle} onPress={() => setMode(cle)} accessibilityRole="tab" accessibilityState={{ selected: mode === cle }} style={[styles.onglet, mode === cle && [styles.ongletActif, ombre.sm]]}>
              <Text style={[t.lien, mode !== cle && { color: d.mutedForeground, fontFamily: f.medium }]}>{label}</Text>
            </Appui>
          ))}
        </View>

        <Champ label="Votre adresse email" icone="envelope" value={email} onChangeText={setEmail} placeholder="prenom.nom@email.com" autoCapitalize="none" autoComplete="email" keyboardType="email-address" />
        <Champ
          label="Mot de passe" icone="lock-key" value={password} onChangeText={setPassword} placeholder="••••••••" autoCapitalize="none"
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'} secureTextEntry={!showPassword}
          apres={
            <Appui onPress={() => setShowPassword(v => !v)} hitSlop={12} accessibilityLabel={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}>
              <Icon name={showPassword ? 'eye' : 'eye-slash'} size={19} color={d.mutedForeground} />
            </Appui>
          }
        />

        {mode === 'register' && (
          <Appui onPress={() => setConsentement(v => !v)} enfoncement={0.99} accessibilityRole="checkbox" accessibilityState={{ checked: consentement }} style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
            <View style={[styles.case, consentement && { backgroundColor: d.valide, borderColor: d.valide }]}>{consentement && <DesignIcon name="solar:check-read-bold" size={16} color={d.white} />}</View>
            <Text style={[t.sous, { flex: 1 }]}>
              J&apos;accepte la{' '}
              <Text style={{ color: d.titre, textDecorationLine: 'underline' }} onPress={() => Linking.openURL(`${process.env.EXPO_PUBLIC_SITE_URL ?? 'https://cathedrale.vercel.app'}/confidentialite`)}>politique de confidentialité</Text>
              {' '}: mes données servent uniquement à la vie de ma paroisse.
            </Text>
          </Appui>
        )}
        <CaptchaMobile onJeton={setCaptcha} cycle={cycleCaptcha} />

        <PrimaryButton label={mode === 'login' ? 'Se connecter' : 'Créer mon compte'} chargement={submitting} onPress={submit} />

        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8 }}>
          <Icon name="lock" size={16} color={d.chart3} />
          <Text style={[t.petit, { flexShrink: 1 }]}>Vos données sont réservées aux activités pastorales.</Text>
        </View>
      </Cascade>
    </Screen>
  )
}

const useStyles = creerStyles(d => ({
  profil: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: d.primary, borderRadius: r['2xl'], padding: 18 },
  avatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: d.accent, alignItems: 'center', justifyContent: 'center' },
  avatarTexte: { fontFamily: f.extrabold, fontSize: 24, color: d.navy },
  onglets: { flexDirection: 'row', backgroundColor: d.muted, borderRadius: r.xl, padding: 4 },
  onglet: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 44, borderRadius: r.lg },
  ongletActif: { backgroundColor: d.card },
  case: { width: 24, height: 24, borderRadius: 7, borderWidth: 1.5, borderColor: d.mutedForeground, backgroundColor: d.card, alignItems: 'center', justifyContent: 'center' },
}))
