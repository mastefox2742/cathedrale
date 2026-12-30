import type { Metadata } from 'next'
import { HorairesPage } from '../../../views/HorairesPage'

export const metadata: Metadata = { title: 'Horaires des messes' }

export default function Page() {
  return <HorairesPage />
}
