'use client'

import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from '../lib/navigation'
import { getEvenements, type Evenement, type PublicCible } from '../services/evenements'
import { getDirectsAVenir, getPlaylistsPubliques, type Direct, type Playlist } from '../services/mediation'
import { getMediasPublics, formatSize, type Media } from '../services/medias'
import { LecteurVideo } from '../components/LecteurVideo'
import { VideoCard } from '../components/VideoCard'
import { Champ, Chargement, Choix, Page, Vide } from '../components/Page'

const PAR_PAGE = 12

const FILTRES: { cle: PublicCible | 'tous'; texte: string }[] = [
  { cle: 'tous', texte: 'Toutes' },
  { cle: 'decouvre', texte: 'Je découvre' },
  { cle: 'baptise', texte: 'Je suis baptisé' },
  { cle: 'prier', texte: 'Je veux prier' },
  { cle: 'conversion', texte: 'Je veux me convertir' },
  { cle: 'jeunes', texte: 'Jeunes' },
  { cle: 'famille', texte: 'Famille' },
]

function fmtDebut(iso: string) {
  return new Date(iso).toLocaleString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Brazzaville' })
}

export function TvPage() {
  const [params, setParams] = useSearchParams()
  const [videos, setVideos] = useState<Evenement[]>([])
  const [directs, setDirects] = useState<Direct[]>([])
  const [playlists, setPlaylists] = useState<Playlist[]>([])
  const [medias, setMedias] = useState<Media[]>([])
  const [loading, setLoading] = useState(true)
  const [recherche, setRecherche] = useState('')
  const [nombre, setNombre] = useState(PAR_PAGE)

  const filtre = (params.get('public') as PublicCible | 'tous') || 'tous'

  function filtrer(v: PublicCible | 'tous') {
    setParams(v === 'tous' ? {} : { public: v }, { replace: true })
    setNombre(PAR_PAGE)
  }

  useEffect(() => {
    Promise.all([
      getEvenements().catch(() => []),
      getDirectsAVenir().catch(() => []),
      getPlaylistsPubliques().catch(() => []),
      getMediasPublics().catch(() => []),
    ]).then(([v, d, p, m]) => { setVideos(v); setDirects(d); setPlaylists(p); setMedias(m) })
      .finally(() => setLoading(false))
  }, [])

  const enDirect = [
    ...directs.filter(d => d.statut === 'en_direct').map(d => ({ key: d.id, evId: undefined as string | undefined, titre: d.titre, url: d.url, desc: d.description })),
    ...videos.filter(v => v.type === 'live' && v.estEnLive).map(v => ({ key: v.id ?? v.url, evId: v.id, titre: v.titre, url: v.url, desc: v.description })),
  ]
  const aVenir = directs.filter(d => d.statut === 'programme')

  const parId = useMemo(() => new Map(videos.map(v => [v.id, v])), [videos])
  const playlistsFiltrees = playlists
    .filter(p => filtre === 'tous' || p.publicCible === filtre)
    .map(p => ({ ...p, videos: p.evenementIds.map(id => parId.get(id)).filter((v): v is Evenement => !!v) }))
    .filter(p => p.videos.length > 0)

  const q = recherche.trim().toLowerCase()
  const replays = videos.filter(v => {
    if (filtre !== 'tous' && v.publicCible !== filtre) return false
    if (q && !`${v.titre} ${v.description} ${v.intervenant ?? ''} ${v.theme ?? ''}`.toLowerCase().includes(q)) return false
    return true
  })

  const presents = FILTRES.filter(f => f.cle === 'tous' || videos.some(v => v.publicCible === f.cle) || playlists.some(p => p.publicCible === f.cle))

  return (
    <Page titre="Vidéos et directs" intro="Suivre une messe de chez vous, écouter un enseignement, revoir une célébration.">
      {enDirect.map(l => {
        const yt = /(?:v=|youtu\.be\/|live\/|embed\/)([\w-]+)/.exec(l.url)?.[1]
        const fb = /facebook\.com|fb\.watch/.test(l.url)
        return (
          <section key={l.key}>
            <p className="direct-badge">En direct</p>
            <h2 style={{ margin: '14px 0 20px' }}>{l.titre}</h2>
            {yt || fb
              ? <div className="cadre-video"><LecteurVideo evenementId={l.evId} platform={fb ? 'facebook' : 'youtube'} videoId={yt} url={l.url} titre={l.titre} /></div>
              : <a href={l.url} target="_blank" rel="noopener noreferrer" className="bouton">Regarder le direct</a>}
            {l.desc && <p style={{ marginTop: 16 }}>{l.desc}</p>}
          </section>
        )
      })}

      {loading ? <Chargement /> : (
        <>
          {aVenir.length > 0 && (
            <section>
              <h2>Prochains directs</h2>
              <div className="lignes">
                {aVenir.map(d => (
                  <a key={d.id} href={d.url} target="_blank" rel="noopener noreferrer" className="ligne">
                    <span><strong>{d.titre}</strong><span>{[fmtDebut(d.debut), d.intervenant].filter(Boolean).join(', ')}</span></span>
                  </a>
                ))}
              </div>
            </section>
          )}

          <section>
            <h2>Revoir</h2>
            {videos.length > 0 && (
              <>
                {videos.length > 6 && <div className="outils"><Champ label="Chercher une vidéo">{id => <input id={id} type="search" value={recherche} onChange={e => { setRecherche(e.target.value); setNombre(PAR_PAGE) }} className="saisie" />}</Champ></div>}
                {presents.length > 2 && <div style={{ marginBottom: 32 }}><Choix label="Vidéos pour" options={presents} valeur={filtre} onChange={filtrer} /></div>}
              </>
            )}
            {replays.length === 0 ? <Vide>{q ? 'Aucune vidéo ne correspond à votre recherche.' : 'Aucune vidéo pour le moment. Les prochaines messes filmées apparaîtront ici.'}</Vide> : (
              <>
                <div className="videos">{replays.slice(0, nombre).map(v => <VideoCard key={v.id} ev={v} />)}</div>
                {replays.length > nombre && <p style={{ marginTop: 32 }}><button type="button" onClick={() => setNombre(n => n + PAR_PAGE)} className="bouton clair">Voir plus de vidéos</button></p>}
              </>
            )}
          </section>

          {!q && playlistsFiltrees.map(p => (
            <section key={p.id}>
              <h2>{p.titre}</h2>
              {p.description && <p>{p.description}</p>}
              <div className="videos">{p.videos.map(v => <VideoCard key={v.id} ev={v} />)}</div>
            </section>
          ))}

          {medias.length > 0 && (
            <section>
              <h2>Photos et documents</h2>
              <div className="lignes">
                {medias.map(m => (
                  <a key={m.id} href={m.url} target="_blank" rel="noopener noreferrer" className="ligne annonce">
                    <span><strong>{m.nom}</strong><span>{[m.categorie, m.taille && formatSize(m.taille)].filter(Boolean).join(', ')}</span></span>
                    {m.type === 'photo' && <img src={m.url} alt="" loading="lazy" />}
                  </a>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </Page>
  )
}
