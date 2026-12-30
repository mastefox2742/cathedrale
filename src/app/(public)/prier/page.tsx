import type { Metadata } from 'next'
import { PrierPage } from '../../../views/PrierPage'

export const metadata: Metadata = { title: 'Prier', description: 'Évangile du jour, prière du matin et du soir, chapelet, intentions de prière, neuvaines.' }

export default function Page() {
  return <PrierPage />
}
