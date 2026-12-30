import type { Metadata } from 'next'
import { ArchidiocesePage } from '../../../views/ArchidiocesePage'

export const metadata: Metadata = { title: "L'archidiocèse", description: "L'archidiocèse de Brazzaville : son archevêque, ses paroisses, sa cathédrale et son histoire." }

export default function Page() {
  return <ArchidiocesePage />
}
