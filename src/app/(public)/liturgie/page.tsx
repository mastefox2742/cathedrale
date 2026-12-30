import type { Metadata } from 'next'
import { LiturgiePage } from '../../../views/LiturgiePage'

export const metadata: Metadata = { title: "L'Évangile du jour" }

export default function Page() {
  return <LiturgiePage />
}
