import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { View, Text, Linking } from 'react-native'
import { Screen } from '../components/Screen'
import { BackHeader, Card, TuileIcone, TitreSection, EtatVide, PrimaryButton } from '../components/ui'
import { Cascade } from '../components/mouvement'
import { Icon } from '../components/Icon'
import { SkeletonList } from '../components/Skeleton'
import { useTheme } from '../theme/theme'
import { supabase } from '../services/supabase'
import { getMesRoles, getAlertes, marquerLue, ROLE_LABELS, type MesRoles, type Alerte } from '../services/staff'
import { CodeMfa } from '../components/securite/CodeMfa'

/**
 * Espace staff : rôles de la personne et alertes à traiter (démarches,
 * intentions, adhésions, dons, signalements…). La base ne renvoie que les
 * alertes que la personne a le droit de voir. La gestion complète se fait
 * dans l'administration du site.
 */
export function EspaceStaffScreen() {
  const { d, t } = useTheme()
  const [session, setSession] = useState<Session | null>(null)
  const [roles, setRoles] = useState<MesRoles | null>(null)
  const [alertes, setAlertes] = useState<Alerte[]>([])
  const [loading, setLoading] = useState(true)
  // Les droits de staff n'existent qu'après la double authentification (niveau aal2).
  const [mfaOk, setMfaOk] = useState(false)

  async function charger() {
    const { data } = await supabase.auth.getSession()
    setSession(data.session)
    if (!data.session) { setLoading(false); return }
    const r = await getMesRoles(data.session.user.id).catch(() => null)
    setRoles(r)
    const { data: niveau } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
    const ok = niveau?.currentLevel === 'aal2'
    setMfaOk(ok)
    if (r?.estStaff && ok) setAlertes(await getAlertes(data.session.user.id).catch(() => []))
    setLoading(false)
  }

  useEffect(() => { charger() }, [])

  function ouvrir(a: Alerte) {
    if (session) marquerLue(session.user.id, a.id).catch(() => {})
    setAlertes(l => l.map(x => x.id === a.id ? { ...x, lue: true } : x))
    Linking.openURL(`${process.env.EXPO_PUBLIC_SITE_URL}${a.lien}`)
  }

  const nonLues = alertes.filter(a => !a.lue).length

  if (!loading && roles?.estStaff && !mfaOk) {
    return (
      <Screen entete={<BackHeader title="Espace staff" subtitle="Double authentification" />}>
        <CodeMfa obligatoire onSucces={() => { setLoading(true); charger() }} />
      </Screen>
    )
  }

  return (
    <Screen entete={<BackHeader title="Espace staff" subtitle="Rôles et alertes à traiter" />}>
      <Cascade style={{ paddingHorizontal: 16, paddingTop: 16, gap: 12 }}>
        {loading && <SkeletonList count={3} />}
        {!loading && !roles?.estStaff && <EtatVide icone="shield-check" texte="Cet espace est réservé aux personnes ayant un rôle dans l'archidiocèse ou une paroisse." />}
        {!loading && roles?.estStaff && (
          <Card style={{ gap: 6 }}>
            <Text style={[t.titre, { fontSize: 17 }]}>Mes rôles</Text>
            {roles.global && <Text style={t.corps}>{ROLE_LABELS[roles.global] ?? roles.global} · archidiocèse</Text>}
            {roles.paroisses.map((p, i) => <Text key={i} style={t.corps}>{ROLE_LABELS[p.role] ?? p.role} · {p.paroisse}</Text>)}
          </Card>
        )}
        {!loading && roles?.estStaff && <TitreSection titre="Alertes" sous={nonLues > 0 ? `${nonLues} non lue${nonLues > 1 ? 's' : ''}` : 'Tout est lu'} style={{ marginTop: 12 }} />}
        {!loading && roles?.estStaff && alertes.length === 0 && <EtatVide icone="bell" texte="Aucune alerte à traiter." />}
        {!loading && roles?.estStaff && alertes.map(a => (
          <Card key={a.id} onPress={() => ouvrir(a)} style={[{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 }, !a.lue && { borderColor: d.accent }]}>
            <TuileIcone icone={a.type === 'signalement' ? 'shield-check-fill' : 'bell-ringing'} ton={a.type === 'signalement' ? 'rouge' : 'bleu'} />
            <View style={{ flex: 1 }}>
              <Text style={a.lue ? t.corps : t.titre}>{a.titre}</Text>
              <Text style={t.petit}>{new Date(a.createdAt).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</Text>
            </View>
            <Icon name="arrow-up-right" size={16} color={d.mutedForeground} />
          </Card>
        ))}
        {!loading && roles?.estStaff && <PrimaryButton label="Ouvrir l'administration" icon="arrow-up-right" onPress={() => Linking.openURL(`${process.env.EXPO_PUBLIC_SITE_URL}/admin`)} style={{ marginTop: 8 }} />}
      </Cascade>
    </Screen>
  )
}
