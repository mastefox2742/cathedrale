import type { Metadata } from 'next'
import { CreditsPage } from '../../../views/CreditsPage'

export const metadata: Metadata = { title: 'Crédits photos' }

export default function Page() {
  return <CreditsPage />
}
