import type { Metadata } from 'next'
import { CathedralePage } from '../../../views/CathedralePage'

export const metadata: Metadata = { title: "La cathédrale du Sacré-Cœur", description: "Visiter la plus ancienne cathédrale d'Afrique centrale encore conservée, à Brazzaville." }

export default function Page() {
  return <CathedralePage />
}
