import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { EvequePage } from '../../../../views/EvequePage'
import { ARCHEVEQUE, EVEQUES } from '../../../../config/eveques'

type Props = { params: Promise<{ slug: string }> }

export const generateStaticParams = () => EVEQUES.map(e => ({ slug: e.slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const e = EVEQUES.find(x => x.slug === slug)
  return e ? { title: e.nom, description: e.resume } : {}
}

export default async function Page({ params }: Props) {
  const { slug } = await params
  if (slug === ARCHEVEQUE.slug) redirect('/archeveque')
  if (!EVEQUES.some(e => e.slug === slug)) notFound()
  return <EvequePage slug={slug} />
}
