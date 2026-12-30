import type { Metadata } from 'next'
import { HistoirePage } from '../../../views/HistoirePage'

export const metadata: Metadata = { title: 'Notre histoire' }

export default function Page() {
  return <HistoirePage />
}
