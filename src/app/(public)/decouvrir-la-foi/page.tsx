import type { Metadata } from 'next'
import { DecouvrirFoiPage } from '../../../views/DecouvrirFoiPage'

export const metadata: Metadata = { title: 'Découvrir la foi', description: 'Premiers pas dans la foi, baptême des adultes et formation chrétienne, à votre rythme.' }

export default function Page() {
  return <DecouvrirFoiPage />
}
