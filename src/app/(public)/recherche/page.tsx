import type { Metadata } from 'next'
import { RecherchePage } from '../../../views/RecherchePage'

export const metadata: Metadata = { title: "Rechercher", description: "Chercher une page, une paroisse, une annonce ou une homélie." }

export default function Page() {
  return <RecherchePage />
}
