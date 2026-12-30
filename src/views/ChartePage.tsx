'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { getCharte, type Charte, type SlugCharte } from '../services/archidiocese'
import { Markdown } from '../components/Markdown'
import { Chargement, Page, Vide } from '../components/Page'

const TITRES: Record<SlugCharte, string> = {
  media: 'Charte média',
  'protection-mineurs': 'Charte de protection des mineurs',
}

export function ChartePage() {
  const { slug } = useParams<{ slug: SlugCharte }>()
  const [charte, setCharte] = useState<Charte | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!slug || !(slug in TITRES)) { setLoading(false); return }
    getCharte(slug).then(setCharte).catch(() => setCharte(null)).finally(() => setLoading(false))
  }, [slug])

  const titre = slug && slug in TITRES ? TITRES[slug] : 'Charte'

  return (
    <Page etroit titre={titre}>
      {loading ? <Chargement /> : !charte?.publie ? <Vide>Cette charte n&apos;est pas encore publiée.</Vide> : (
        <>
          <Markdown text={charte.contenu} />
          <p style={{ marginTop: 28 }}>Version {charte.version}, {new Date(charte.updatedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </>
      )}
      {slug === 'protection-mineurs' && <p style={{ marginTop: 28 }}><Link href="/signaler" className="bouton">Signaler une inquiétude</Link></p>}
    </Page>
  )
}
