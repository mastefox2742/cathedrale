import type { Metadata } from 'next'
import { DemarchesPage } from '../../../views/DemarchesPage'

export const metadata: Metadata = { title: 'Faire une demande' }

export default function Page() {
  return <DemarchesPage />
}
