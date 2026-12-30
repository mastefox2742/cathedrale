import { useEffect, useMemo, useState } from 'react'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { View, Text, Pressable, ScrollView, Switch, Image, Platform, Share, Modal, KeyboardAvoidingView } from 'react-native'
import { Entete, EtatVide, Chip, BandePuces, PrimaryButton, Champ } from '../../components/ui'
import { Appui, Apparition, Cascade } from '../../components/mouvement'
import { SkeletonList } from '../../components/Skeleton'
import { DesignIcon } from '../../components/DesignIcon'
import { r, f, ombre, alpha } from '../../theme/design'
import { useTheme, creerStyles } from '../../theme/theme'
import { getTemoignagesApprouves, getCategories, deposerTemoignage, rendreGloire, type Temoignage, type Categorie } from '../../services/temoignages'

const IMG_TEMOIGNAGE = require('../../../assets/archidiocese/temoignage.jpeg')
const CLE_GLOIRE = 'temoignages-gloire'

/** Filtres de la maquette, regroupant les catégories de la base. */
const FILTRES: { label: string; slugs: string[] }[] = [
  { label: 'Conversions', slugs: ['conversion'] },
  { label: 'Familles', slugs: ['famille'] },
  { label: 'Jeunes', slugs: ['jeunes', 'vocation'] },
  { label: 'Guérisons', slugs: ['guerison', 'priere-exaucee'] },
]

function ilYa(iso: string) {
  const jours = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000)
  if (jours <= 0) return "Aujourd'hui"
  if (jours === 1) return 'Hier'
  if (jours < 7) return `Il y a ${jours} jours`
  if (jours < 14) return 'Il y a 1 semaine'
  if (jours < 31) return `Il y a ${Math.floor(jours / 7)} semaines`
  return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
}

function initiales(nom: string | null) {
  if (!nom) return '✝'
  return nom.split(/[\s&-]+/).filter(Boolean).slice(0, 2).map(m => m[0].toUpperCase()).join('')
}

/** Première phrase, utilisée comme citation du témoignage à la une. */
function phrase(texte: string) {
  const m = texte.match(/^.{20,160}?[.!?»](\s|$)/)
  return (m ? m[0] : texte.slice(0, 140)).trim()
}

export function TemoignagesArchidioceseScreen() {
  const { d } = useTheme()
  const s = useStyles()
  const [temoignages, setTemoignages] = useState<Temoignage[]>([])
  const [categories, setCategories] = useState<Categorie[]>([])
  const [filtre, setFiltre] = useState<number | null>(null)
  const [chargement, setChargement] = useState(true)
  const [dejaRendus, setDejaRendus] = useState<Set<string>>(new Set())
  const [ouvert, setOuvert] = useState<string | null>(null)
  const [formulaire, setFormulaire] = useState(false)

  useEffect(() => {
    getTemoignagesApprouves().then(setTemoignages).catch(() => setTemoignages([])).finally(() => setChargement(false))
    getCategories().then(setCategories).catch(() => {})
    AsyncStorage.getItem(CLE_GLOIRE).then(v => setDejaRendus(new Set(JSON.parse(v ?? '[]')))).catch(() => {})
  }, [])

  const slugDe = useMemo(() => new Map(categories.map(c => [c.id, c.slug])), [categories])
  const libelleDe = useMemo(() => new Map(categories.map(c => [c.id, c.libelle])), [categories])
  const visibles = filtre === null ? temoignages
    : temoignages.filter(t => t.category_id && FILTRES[filtre].slugs.includes(slugDe.get(t.category_id) ?? ''))
  const une = visibles.find(t => t.mis_en_avant) ?? null
  const liste = visibles.filter(t => t !== une)

  async function gloire(t: Temoignage) {
    if (dejaRendus.has(t.id)) return
    const suivants = new Set(dejaRendus).add(t.id)
    setDejaRendus(suivants)
    setTemoignages(ts => ts.map(x => x.id === t.id ? { ...x, nb_gloire: x.nb_gloire + 1 } : x))
    AsyncStorage.setItem(CLE_GLOIRE, JSON.stringify([...suivants])).catch(() => {})
    try {
      const total = await rendreGloire(t.id)
      if (total != null) setTemoignages(ts => ts.map(x => x.id === t.id ? { ...x, nb_gloire: total } : x))
    } catch { /* compteur local conservé */ }
  }

  function partager(t: Temoignage) {
    Share.share({ message: `« ${phrase(t.contenu)} »${t.auteur_nom ? ` — ${t.auteur_nom}` : ''}` }).catch(() => {})
  }

  return (
    <View style={s.page}>
      <Entete
        retour titre="Témoignages"
        actions={<PrimaryButton petit label="Raconter le mien" onPress={() => setFormulaire(true)} />}
      />

      <ScrollView contentContainerStyle={{ paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        {/* ── Filtres ── */}
        {temoignages.length <= 6 ? <View style={{ height: 16 }} /> : <BandePuces>
          <Chip label="Tous" active={filtre === null} onPress={() => setFiltre(null)} />
          {FILTRES.map((x, i) => <Chip key={x.label} label={x.label} active={filtre === i} onPress={() => setFiltre(i)} />)}
        </BandePuces>}

        {chargement && <View style={{ paddingHorizontal: 16 }}><SkeletonList count={2} /></View>}

        {/* ── Témoignage du mois ── */}
        {une && (
          <Apparition style={{ paddingHorizontal: 16, paddingBottom: 16 }}>
            <View style={[s.carteUne, ombre.xs]}>
              <View style={{ height: 176 }}>
                <Image source={IMG_TEMOIGNAGE} style={{ width: '100%', height: '100%' }} />
                <View style={[s.badgeMois, ombre.xs]}><Text style={s.badgeMoisTexte}>Témoignage du mois</Text></View>
              </View>
              <View style={{ padding: 16 }}>
                <View style={[s.row, { gap: 8, marginBottom: 8, flexWrap: 'wrap' }]}>
                  <Text style={s.nom}>{une.auteur_nom || 'Anonyme'}</Text>
                  {!!une.paroisse && <Text style={s.meta}>· {une.paroisse}</Text>}
                </View>
                <Text style={s.citationUne}>« {phrase(une.contenu)} »</Text>
                {ouvert === une.id && <Text style={s.extrait}>{une.contenu}</Text>}
                <View style={s.piedUne}>
                  <Appui onPress={() => gloire(une)} style={s.bouton}>
                    <DesignIcon name="solar:heart-bold" size={14} color={d.destructive} />
                    <Text style={s.compteur}>Gloire à Dieu ({une.nb_gloire})</Text>
                  </Appui>
                  {une.contenu.length > phrase(une.contenu).length + 2 && <Appui onPress={() => setOuvert(ouvert === une.id ? null : une.id)} style={s.bouton}>
                    <Text style={s.lire}>{ouvert === une.id ? 'Refermer' : 'Lire la suite'}</Text>
                    <DesignIcon name="solar:arrow-right-linear" size={16} color={d.titre} />
                  </Appui>}
                </View>
              </View>
            </View>
          </Apparition>
        )}

        {/* ── Liste ── */}
        <Cascade depart={1} style={{ paddingHorizontal: 16, gap: 12 }}>
          {!chargement && visibles.length === 0 && (
            <EtatVide icone="solar:chat-square-like-bold" texte="Aucun témoignage publié pour le moment. Le vôtre peut être le premier." />
          )}
          {liste.map(t => {
            const rendu = dejaRendus.has(t.id)
            return (
              <Appui key={t.id} onPress={() => setOuvert(ouvert === t.id ? null : t.id)} style={[s.carte, ombre.xs]}>
                <View style={[s.row, { alignItems: 'flex-start', gap: 12 }]}>
                  <View style={s.avatar}><Text style={s.avatarTexte}>{initiales(t.auteur_nom)}</Text></View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <View style={[s.row, { justifyContent: 'space-between', gap: 8 }]}>
                      <Text style={[s.nom, { flex: 1 }]} numberOfLines={1}>{t.auteur_nom || 'Anonyme'}</Text>
                      <Text style={s.date}>{ilYa(t.created_at)}</Text>
                    </View>
                    {!!(t.category_id && libelleDe.get(t.category_id)) && (
                      <Text style={s.categorie}>{libelleDe.get(t.category_id)}</Text>
                    )}
                    <Text style={s.texte} numberOfLines={ouvert === t.id ? undefined : 4}>« {t.contenu} »</Text>
                    <View style={s.pied}>
                      <Appui onPress={() => gloire(t)} style={s.bouton} accessibilityLabel="Gloire à Dieu">
                        <DesignIcon name={rendu ? 'solar:heart-bold' : 'solar:heart-linear'} size={16} color={rendu ? d.destructive : d.mutedForeground} />
                        <Text style={[s.action, { fontFamily: f.semibold }]}>Gloire à Dieu ({t.nb_gloire})</Text>
                      </Appui>
                      <Appui onPress={() => partager(t)} style={s.bouton}>
                        <DesignIcon name="solar:share-linear" size={16} color={d.mutedForeground} />
                        <Text style={s.action}>Partager</Text>
                      </Appui>
                    </View>
                  </View>
                </View>
              </Appui>
            )
          })}
        </Cascade>

      </ScrollView>

      <FormulaireTemoignage visible={formulaire} categories={categories} onClose={() => setFormulaire(false)} />
    </View>
  )
}

function FormulaireTemoignage({ visible, categories, onClose }: { visible: boolean; categories: Categorie[]; onClose: () => void }) {
  const { d, t } = useTheme()
  const s = useStyles()
  const insets = useSafeAreaInsets()
  const [contenu, setContenu] = useState('')
  const [nom, setNom] = useState('')
  const [anonyme, setAnonyme] = useState(false)
  const [categorieId, setCategorieId] = useState<string | null>(null)
  const [envoi, setEnvoi] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [envoye, setEnvoye] = useState(false)

  function fermer() {
    onClose()
    if (envoye) { setContenu(''); setNom(''); setAnonyme(false); setCategorieId(null); setEnvoye(false); setMessage(null) }
  }

  async function envoyer() {
    if (contenu.trim().length < 10) { setMessage('Écrivez au moins quelques mots (10 caractères minimum).'); return }
    setEnvoi(true); setMessage(null)
    try {
      await deposerTemoignage(contenu.trim(), anonyme ? undefined : (nom.trim() || undefined), categorieId ?? undefined)
      setEnvoye(true)
      setMessage("Merci ! Votre témoignage sera publié après relecture par l'équipe pastorale.")
    } catch {
      setMessage('Une erreur est survenue. Réessayez.')
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={fermer}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.fond}>
        <Pressable style={{ flex: 1 }} onPress={fermer} accessibilityLabel="Fermer" />
        <View style={[s.feuille, { paddingBottom: insets.bottom + 16 }]}>
          <View style={[s.row, { justifyContent: 'space-between', marginBottom: 4 }]}>
            <Text style={[t.titre, { fontSize: 18, lineHeight: 24 }]}>Raconter mon histoire</Text>
            <Appui onPress={fermer}><Text style={s.lire}>Fermer</Text></Appui>
          </View>
          <Text style={[s.meta, { marginBottom: 12 }]}>Une grâce reçue, une prière exaucée… Votre témoignage sera relu avant publication.</Text>
          {envoye ? (
            <View style={[s.appel, { marginBottom: 8 }]}>
              <DesignIcon name="solar:check-circle-bold" size={22} color={d.chart3} />
              <Text style={[s.texte, { flex: 1, marginTop: 0 }]}>{message}</Text>
            </View>
          ) : (
            <>
              {categories.length > 0 && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, marginBottom: 10 }}>
                  {categories.map(c => (
                    <Chip key={c.id} label={c.libelle} active={categorieId === c.id} onPress={() => setCategorieId(categorieId === c.id ? null : c.id)} />
                  ))}
                </ScrollView>
              )}
              <Champ value={contenu} onChangeText={setContenu} accessibilityLabel="Votre témoignage" placeholder="Écrivez votre témoignage…" multiline maxLength={2000} />
              <View style={[s.row, { gap: 8, marginTop: 10 }]}>
                <Switch value={anonyme} onValueChange={setAnonyme} trackColor={{ true: d.accent }} />
                <Text style={s.meta}>Publier anonymement</Text>
              </View>
              {!anonyme && (
                <View style={{ marginTop: 10 }}><Champ value={nom} onChangeText={setNom} accessibilityLabel="Votre nom" placeholder="Votre nom (facultatif)" /></View>
              )}
              {!!message && <Text style={[s.meta, { color: d.destructive, marginTop: 8 }]}>{message}</Text>}
              <PrimaryButton icon="paper-plane-tilt-fill" label="Envoyer mon témoignage" chargement={envoi} onPress={envoyer} style={{ marginTop: 14 }} />
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}

const useStyles = creerStyles(d => ({
  page: { flex: 1, backgroundColor: d.background },
  row: { flexDirection: 'row', alignItems: 'center' },


  carteUne: { backgroundColor: d.card, borderWidth: 1, borderColor: d.border, borderRadius: r['2xl'], overflow: 'hidden' },
  badgeMois: { position: 'absolute', top: 12, left: 12, backgroundColor: d.accent, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  badgeMoisTexte: { fontFamily: f.extrabold, fontSize: 13, color: d.navy },
  nom: { fontFamily: f.bold, fontSize: 16, lineHeight: 22, color: d.titre },
  meta: { fontFamily: f.regular, fontSize: 15, color: d.mutedForeground },
  citationUne: { fontFamily: f.bold, fontSize: 18, lineHeight: 26, color: d.titre },
  extrait: { fontFamily: f.regular, fontSize: 15, lineHeight: 21, color: d.mutedForeground, marginTop: 8 },
  piedUne: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, paddingTop: 4, borderTopWidth: 1, borderTopColor: alpha(d.border, 0.6) },
  bouton: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44 },
  compteur: { fontFamily: f.regular, fontSize: 14, color: d.mutedForeground },
  lire: { fontFamily: f.bold, fontSize: 15, color: d.titre },

  carte: { backgroundColor: d.card, borderWidth: 1, borderColor: d.border, borderRadius: r['2xl'], padding: 16 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: d.secondary, borderWidth: 1, borderColor: d.border, alignItems: 'center', justifyContent: 'center' },
  avatarTexte: { fontFamily: f.bold, fontSize: 16, color: d.titre },
  date: { fontFamily: f.regular, fontSize: 13, color: d.mutedForeground },
  categorie: { fontFamily: f.bold, fontSize: 13, color: d.or, marginTop: 2 },
  texte: { fontFamily: f.regular, fontSize: 16, lineHeight: 24, color: d.foreground, marginTop: 8 },
  pied: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 12, paddingTop: 2, borderTopWidth: 1, borderTopColor: alpha(d.border, 0.5) },
  action: { fontFamily: f.regular, fontSize: 15, color: d.mutedForeground },

  appel: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: d.secondary, borderWidth: 1, borderColor: d.border, borderRadius: r['2xl'], padding: 16 },
  fond: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  feuille: { backgroundColor: d.card, borderTopLeftRadius: r['2xl'], borderTopRightRadius: r['2xl'], padding: 16 },
}))
