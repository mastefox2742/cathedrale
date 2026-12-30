import { useEffect, useState } from 'react'
import { parse } from 'node-html-parser'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { View, Text, Platform } from 'react-native'
import { Screen } from '../components/Screen'
import { BackHeader, Card, EtatVide, PrimaryButton, TitreSection } from '../components/ui'
import { Appui, Apparition, Cascade } from '../components/mouvement'
import { Icon } from '../components/Icon'
import { SkeletonList } from '../components/Skeleton'
import { r, f } from '../theme/design'
import { dateDuJour } from '../lib/dates'
import { useTheme, creerStyles } from '../theme/theme'

const CACHE_PREFIX = 'aelf_cache_v1_'

interface Lecture {
  titre: string
  ref: string
  contenu: string
  isEvangile: boolean
}

interface LiturgieData {
  date: string
  fete: string
  lectures: Lecture[]
}

function stripHtml(html: string) {
  return html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()
}

function parseAelf(html: string, dateStr: string): LiturgieData {
  const root = parse(html)
  const fete = (root.querySelector('.fete') || root.querySelector('.celebration_name'))?.text.trim() ?? ''

  const lectures: Lecture[] = root.querySelectorAll('.lecture').map((el) => {
    const titre = el.querySelector('h4')?.text.trim() ?? ''
    const refRaw = el.querySelector('h5')?.text.trim() ?? ''
    const refMatch = refRaw.match(/\(([^)]+)\)/)
    const ref = refMatch ? refMatch[1] : refRaw.replace(/«[^»]*»/g, '').trim()

    el.querySelectorAll('h4').forEach((h) => h.remove())
    el.querySelectorAll('h5').forEach((h) => h.remove())
    el.querySelectorAll('.lecture_link').forEach((h) => h.remove())

    const t = titre.toLowerCase()
    return {
      titre,
      ref,
      contenu: stripHtml(el.innerHTML.trim()),
      isEvangile: t.includes('évangile') || t.includes('evangile'),
    }
  })

  const date = new Date(dateStr + 'T12:00:00').toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })

  return { date, fete, lectures }
}

async function fetchLiturgie(date: string): Promise<LiturgieData> {
  const res = await fetch(`https://www.aelf.org/${date}/romain/messe`, {
    headers: { 'User-Agent': Platform.select({ ios: 'Mozilla/5.0 (iPhone)', android: 'Mozilla/5.0 (Android)', default: 'Mozilla/5.0' }) },
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return parseAelf(await res.text(), date)
}

async function getCachedLiturgie(date: string): Promise<LiturgieData | null> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_PREFIX + date)
    return raw ? (JSON.parse(raw) as LiturgieData) : null
  } catch {
    return null
  }
}

async function setCachedLiturgie(date: string, data: LiturgieData) {
  try {
    await AsyncStorage.setItem(CACHE_PREFIX + date, JSON.stringify(data))
  } catch {
    // cache best-effort — pas grave si indisponible
  }
}

function LectureCard({ lecture, defaultOpen = false }: { lecture: Lecture; defaultOpen?: boolean }) {
  const { d, t } = useTheme()
  const styles = useStyles()
  const [open, setOpen] = useState(defaultOpen)

  return (
    <Card style={[{ padding: 0 }, lecture.isEvangile && { borderColor: d.accent }]}>
      <Appui onPress={() => setOpen(v => !v)} enfoncement={0.985} accessibilityState={{ expanded: open }} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 }}>
        <View style={{ flex: 1 }}>
          <Text style={[t.titre, { fontSize: 18, lineHeight: 25 }]}>{lecture.titre || lecture.ref}</Text>
          {!!lecture.titre && !!lecture.ref && <Text style={t.sous}>{lecture.ref}</Text>}
        </View>
        <View style={{ transform: [{ rotate: open ? '-90deg' : '90deg' }] }}><Icon name="caret-right" size={18} color={d.mutedForeground} /></View>
      </Appui>
      {open && <Apparition style={{ paddingHorizontal: 16, paddingBottom: 18 }}><Text style={styles.lecture}>{lecture.contenu}</Text></Apparition>}
    </Card>
  )
}

export function LiturgieScreen() {
  const { d, t } = useTheme()
  const styles = useStyles()
  const [selectedDate, setSelectedDate] = useState(dateDuJour())
  const [data, setData] = useState<LiturgieData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    let cancelled = false
    let hadCache = false
    let receivedFresh = false
    setError(false)
    setData(null)
    setLoading(true)

    getCachedLiturgie(selectedDate).then((cached) => {
      if (cancelled || !cached || receivedFresh) return
      hadCache = true
      setData(cached)
      setLoading(false)
    })

    fetchLiturgie(selectedDate)
      .then((fresh) => {
        if (cancelled) return
        receivedFresh = true
        setData(fresh)
        setCachedLiturgie(selectedDate, fresh)
      })
      .catch(() => {
        if (!cancelled && !hadCache) setError(true)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => { cancelled = true }
  }, [selectedDate])

  function changeDate(delta: number) {
    const d = new Date(selectedDate + 'T12:00:00')
    d.setDate(d.getDate() + delta)
    setSelectedDate(d.toISOString().split('T')[0])
  }

  const isToday = selectedDate === dateDuJour()

  return (
    <Screen entete={<BackHeader title="Évangile du jour" />}>
      <View style={{ paddingHorizontal: 16, paddingTop: 16, gap: 12 }}>
        <Card style={{ gap: 14 }}>
          <View style={styles.date}>
            <Appui onPress={() => changeDate(-1)} enfoncement={0.88} style={styles.fleche} accessibilityLabel="Jour précédent">
              <Icon name="caret-right" size={16} color={d.titre} style={{ transform: [{ rotate: '180deg' }] }} />
            </Appui>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text style={styles.jour}>{jourLong(selectedDate)}</Text>
              {data?.fete ? <Text style={[t.sous, { textAlign: 'center' }]}>{data.fete}</Text> : null}
            </View>
            <Appui onPress={() => changeDate(1)} enfoncement={0.88} style={styles.fleche} accessibilityLabel="Jour suivant">
              <Icon name="caret-right" size={16} color={d.titre} />
            </Appui>
          </View>
          {!isToday && <PrimaryButton petit variante="clair" label="Revenir à aujourd'hui" onPress={() => setSelectedDate(dateDuJour())} />}
        </Card>

        {loading && !data && <SkeletonList count={3} />}

        {error && !loading && !data && (
          <EtatVide icone="book-open" texte="Les lectures ne sont pas disponibles pour cette date. Vérifiez votre connexion, puis réessayez.">
            <PrimaryButton petit label="Réessayer" onPress={() => { setLoading(true); fetchLiturgie(selectedDate).then(setData).catch(() => setError(true)).finally(() => setLoading(false)) }} />
          </EtatVide>
        )}

        {data && (
          <Cascade key={selectedDate} style={{ gap: 12 }}>
            {data.lectures.filter(l => l.isEvangile).map((l, i) => <LectureCard key={`ev-${i}`} lecture={l} defaultOpen />)}
            {data.lectures.some(l => !l.isEvangile) && <TitreSection titre="Les autres lectures" style={{ marginTop: 8 }} />}
            {data.lectures.filter(l => !l.isEvangile).map((l, i) => <LectureCard key={`l-${i}`} lecture={l} />)}
            {data.lectures.length === 0 && <EtatVide icone="book-open" texte="Aucune lecture trouvée pour cette date." />}
            <Text style={[t.petit, { textAlign: 'center', marginTop: 4 }]}>Textes : AELF</Text>
          </Cascade>
        )}
      </View>
    </Screen>
  )
}

function jourLong(iso: string) {
  return new Date(iso + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
}

const useStyles = creerStyles(d => ({
  date: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  fleche: { width: 44, height: 44, borderRadius: r.full, backgroundColor: d.secondary, alignItems: 'center', justifyContent: 'center' },
  jour: { fontFamily: f.bold, fontSize: 18, lineHeight: 24, color: d.titre, textAlign: 'center' },
  lecture: { fontFamily: f.regular, fontSize: 19, lineHeight: 31, color: d.foreground },
}))
