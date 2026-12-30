'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useAuth } from '../contexts/AuthContext'
import { useParoisse } from '../contexts/ParoisseContext'
import { getParoisseBySlug, rejoindreParoisse, type Paroisse } from '../services/paroisses'
import { supabase } from '../services/supabase'
import { VideoCard } from '../components/VideoCard'
import { FicheAnnonce } from '../components/FicheAnnonce'
import { Chargement, Ligne, Message, Page } from '../components/Page'
import { ContactsParoisse, TableauMesses } from './HorairesPage'
import { messesDe } from '../lib/horaires'
import { dateBrazzaville } from '../lib/moment'
import type { Evenement } from '../services/evenements'

interface AnnonceParoisse { id: string; titre: string; description: string; date: string }
interface GroupeParoisse { id: string; titre: string; horaire: string | null }
interface HomelieParoisse { id: string; titre: string; pretre: string; date: string }

export function ParoissePage() {
  const { slug } = useParams<{ slug: string }>()
  const { user, appartenances, refresh } = useAuth()
  const { courante, choisir } = useParoisse()
  const [paroisse, setParoisse] = useState<Paroisse | null>(null)
  const [annonces, setAnnonces] = useState<AnnonceParoisse[]>([])
  const [groupes, setGroupes] = useState<GroupeParoisse[]>([])
  const [videos, setVideos] = useState<Evenement[]>([])
  const [homelies, setHomelies] = useState<HomelieParoisse[]>([])
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    if (!slug) return
    getParoisseBySlug(slug).then(async p => {
      setParoisse(p)
      if (!p) return
      // Contenus propres à cette paroisse (indépendamment de la paroisse choisie dans l'en-tête).
      const [a, g, v, h] = await Promise.all([
        supabase.from('annonces').select('id, titre, description, date').eq('parish_id', p.id).eq('publie', true).order('date', { ascending: false }).limit(4),
        supabase.from('groupes').select('id, titre, horaire').eq('parish_id', p.id).eq('publie', true).order('titre'),
        supabase.from('evenements').select('*').eq('parish_id', p.id).eq('publie', true).order('date', { ascending: false }).limit(3),
        supabase.from('homelies').select('id, titre, pretre, date').eq('parish_id', p.id).eq('publie', true).order('date', { ascending: false }).limit(4),
      ])
      setAnnonces(a.data ?? [])
      setGroupes(g.data ?? [])
      setVideos((v.data ?? []).map(r => ({
        id: r.id, titre: r.titre, description: r.description, type: r.type, platform: r.platform, url: r.url,
        videoId: r.video_id ?? undefined, thumbnail: r.thumbnail ?? undefined, date: r.date, heure: r.heure ?? undefined,
        publie: r.publie, theme: r.theme ?? undefined, intervenant: r.intervenant ?? undefined,
      })))
      setHomelies(h.data ?? [])
    }).catch(() => setParoisse(null)).finally(() => setLoading(false))
  }, [slug])

  const retour = { to: '/paroisses', label: 'Toutes les paroisses' }
  if (loading) return <Page titre="Paroisse" retour={retour}><Chargement /></Page>
  if (!paroisse) return <Page titre="Paroisse introuvable" retour={retour}><Link href="/paroisses" className="bouton">Voir la liste des paroisses</Link></Page>

  const estCourante = courante?.id === paroisse.id
  const estMembre = appartenances.some(a => a.parishId === paroisse.id)
  const { latitude: lat, longitude: lon, horaires } = paroisse
  const carte = lat != null && lon != null
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${lon - 0.006}%2C${lat - 0.004}%2C${lon + 0.006}%2C${lat + 0.004}&layer=mapnik&marker=${lat}%2C${lon}`
    : null

  async function rejoindre() {
    if (!paroisse) return
    try {
      await rejoindreParoisse(paroisse.id)
      await refresh()
      setNotice('Vous êtes maintenant membre de cette paroisse.')
    } catch {
      setNotice('Une erreur est survenue. Merci de réessayer.')
    }
  }

  return (
    <Page photo={paroisse.photoUrl} titre={paroisse.nom} intro={paroisse.cure ? `Curé : ${paroisse.cure}` : undefined} retour={retour}
      enTete={
        <div className="rangee">
          {!estCourante && <button type="button" onClick={() => choisir(paroisse.id)} className="bouton blanc">Choisir comme ma paroisse</button>}
          {user && !estMembre && <button type="button" onClick={rejoindre} className="bouton blanc">Devenir membre</button>}
          {estCourante && <p><strong>C&apos;est votre paroisse sur ce site.</strong></p>}
        </div>
      }>
      {notice && <Message erreur={notice.startsWith('Une erreur')}>{notice}</Message>}

      <section>
        <h2>Horaires des messes</h2>
        <TableauMesses messes={messesDe(paroisse)} />
        {horaires.confessions && <p style={{ marginTop: 18 }}><strong>Confessions :</strong> {horaires.confessions}</p>}
        {horaires.permanence && <p style={{ marginTop: 8 }}><strong>Permanence :</strong> {horaires.permanence}</p>}
      </section>

      <section className="duo">
        <div>
          <h2>Venir et nous joindre</h2>
          <ContactsParoisse paroisse={paroisse} />
          {paroisse.description && <p style={{ marginTop: 20 }}>{paroisse.description}</p>}
        </div>
        {carte
          ? <iframe title={`Plan : ${paroisse.nom}`} src={carte} loading="lazy" style={{ width: '100%', aspectRatio: '4 / 3', border: 0, borderRadius: 16 }} />
          : paroisse.photoUrl && <img src={paroisse.photoUrl} alt={paroisse.nom} loading="lazy" style={{ width: '100%', borderRadius: 16 }} />}
      </section>

      {annonces.length > 0 && (
        <section>
          <h2>Annonces</h2>
          <div className="lignes">{annonces.map(a => <FicheAnnonce key={a.id} titre={a.titre} texte={a.description} date={a.date} />)}</div>
        </section>
      )}
      {groupes.length > 0 && (
        <section>
          <h2>Groupes</h2>
          <ul className="texte">{groupes.map(g => <li key={g.id}><strong>{g.titre}</strong>{g.horaire && `, ${g.horaire}`}</li>)}</ul>
        </section>
      )}
      {videos.length > 0 && <section><h2>Vidéos</h2><div className="videos">{videos.map(v => <VideoCard key={v.id} ev={v} />)}</div></section>}
      {homelies.length > 0 && (
        <section>
          <h2>Homélies</h2>
          <div className="lignes">{homelies.map(h => <Ligne key={h.id} to="/homelies" titre={h.titre}>{h.pretre}, le {dateBrazzaville({ day: 'numeric', month: 'long' }, new Date(h.date.slice(0, 10) + 'T12:00:00Z'))}</Ligne>)}</div>
        </section>
      )}
    </Page>
  )
}
