import type { Metadata } from 'next'
import { ContactPage } from '../../../views/ContactPage'

export const metadata: Metadata = { title: "Contact", description: "Joindre l'archidiocèse de Brazzaville ou votre paroisse." }

export default function Page() {
  return <ContactPage />
}
