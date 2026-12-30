'use client'

import { useParoisse } from '../contexts/ParoisseContext'
import { Ligne, MaParoisse, Page } from '../components/Page'
import { ContactsParoisse } from './HorairesPage'

export function ContactPage() {
  const { courante } = useParoisse()
  return (
    <Page titre="Nous contacter" intro="Choisissez votre paroisse, puis appelez, écrivez ou venez." enTete={<MaParoisse />}>
      <section>
        <h2>{courante?.nom ?? 'Cathédrale Sacré-Cœur'}</h2>
        <ContactsParoisse paroisse={courante} />
        {courante?.horaires.permanence && <p style={{ marginTop: 16 }}>Permanence du secrétariat : {courante.horaires.permanence}</p>}
      </section>
      <section className="lignes">
        <Ligne to="/demarches" titre="Envoyer un message">Une question, un baptême, un mariage, des obsèques</Ligne>
        <Ligne to="/horaires" titre="Horaires des messes">Venir prier avec nous</Ligne>
        <Ligne to="/signaler" titre="Signaler une inquiétude">Pour un enfant ou un jeune, en toute confidentialité</Ligne>
      </section>
    </Page>
  )
}
