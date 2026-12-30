import type { Metadata } from 'next'
import { EvequePage } from '../../../views/EvequePage'
import { ARCHEVEQUE } from '../../../config/eveques'

export const metadata: Metadata = { title: "L'archevêque", description: ARCHEVEQUE.resume }

export default function Page() {
  return <EvequePage slug={ARCHEVEQUE.slug} />
}
