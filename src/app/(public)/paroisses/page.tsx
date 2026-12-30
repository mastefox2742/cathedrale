import type { Metadata } from 'next'
import { ParoissesPage } from '../../../views/ParoissesPage'

export const metadata: Metadata = { title: 'Trouver une paroisse' }

export default function Page() {
  return <ParoissesPage />
}
