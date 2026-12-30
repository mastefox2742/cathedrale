import type { Metadata } from 'next'
import { GroupesPage } from '../../../views/GroupesPage'

export const metadata: Metadata = { title: 'Groupes et jeunesse', description: 'Prière, chorale, jeunesse, service : trouver un groupe de la paroisse et le rejoindre.' }

export default function Page() {
  return <GroupesPage />
}
