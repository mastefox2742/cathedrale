import type { Metadata } from 'next'
import { DonsPage } from '../../../views/DonsPage'

export const metadata: Metadata = { title: 'Faire un don' }

export default function Page() {
  return <DonsPage />
}
