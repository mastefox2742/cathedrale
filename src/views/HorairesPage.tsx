'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { getServicesParoissiaux, type ServiceParoissial } from '../services/servicesParoissiaux'
import { useParoisse } from '../contexts/ParoisseContext'
import { couvreJour, messesDe } from '../lib/horaires'
import { MaParoisse, Page, Vide } from '../components/Page'
import type { HoraireMesse, Paroisse } from '../services/paroisses'

const contactHref = (c: string) => c.includes('@') ? `mailto:${c}` : `tel:${c.replace(/\s/g, '')}`

export function TableauMesses({ messes }: { messes: HoraireMesse[] | null }) {
  if (!messes) return <Vide>Cette paroisse n&apos;a pas encore indiqué ses horaires. Appelez-la avant de vous déplacer.</Vide>
  return (
    <table className="horaires">
      <tbody>
        {messes.map(m => (
          <tr key={m.jour} className={couvreJour(m.jour) ? 'jour' : undefined}>
            <th scope="row">{m.jour}</th>
            <td>{m.horaires.map(h => <span key={h}>{h}</span>)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** Adresse et contacts renseignés par la paroisse ; à défaut, l'adresse de la cathédrale. */
export function ContactsParoisse({ paroisse: p }: { paroisse: Paroisse | null }) {
  const carte = p?.latitude != null && p.longitude != null
    ? `https://www.openstreetmap.org/?mlat=${p.latitude}&mlon=${p.longitude}#map=17/${p.latitude}/${p.longitude}`
    : `https://www.openstreetmap.org/search?query=${encodeURIComponent(`${p?.nom ?? 'Cathédrale Sacré-Cœur'} Brazzaville`)}`
  const adresse = p ? [p.adresse, p.quartier, p.ville].filter(Boolean).join(', ') : 'Avenue de la Paix, Centre-ville, Brazzaville'
  return (
    <div className="contacts">
      <a href={carte} target="_blank" rel="noopener noreferrer"><MapPin size={24} aria-hidden="true" />{adresse} (voir le plan)</a>
      {p?.telephone && <a href={contactHref(p.telephone)}><Phone size={24} aria-hidden="true" />Appeler le {p.telephone}</a>}
      {p?.whatsapp && <a href={`https://wa.me/${p.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer"><MessageCircle size={24} aria-hidden="true" />WhatsApp {p.whatsapp}</a>}
      {p?.email && <a href={contactHref(p.email)}><Mail size={24} aria-hidden="true" />{p.email}</a>}
    </div>
  )
}

export function HorairesPage() {
  const [services, setServices] = useState<ServiceParoissial[]>([])
  const { courante } = useParoisse()
  const cathedrale = !courante || courante.slug === 'cathedrale-sacre-coeur'
  const confessions = courante?.horaires.confessions ?? (cathedrale ? 'Samedi de 15h à 17h, dimanche de 8h à 9h45' : null)

  useEffect(() => { getServicesParoissiaux().then(setServices).catch(() => {}) }, [])

  return (
    <Page titre="Horaires des messes" enTete={<MaParoisse />}>
      <TableauMesses messes={messesDe(courante)} />

      <section className="duo">
        <div>
          <h2>Se confesser</h2>
          <p>{confessions ?? 'Demandez un rendez-vous à la paroisse.'}</p>
        </div>
        <div>
          <h2>Baptême et mariage</h2>
          <p style={{ marginBottom: 16 }}>Ils se préparent avec la paroisse, sur rendez-vous. Pour un mariage, prévenez au moins deux mois avant.</p>
          <Link href="/demarches" className="bouton">Faire une demande</Link>
        </div>
      </section>

      <section>
        <h2>Venir et nous joindre</h2>
        <ContactsParoisse paroisse={courante} />
        {courante?.horaires.permanence && <p style={{ marginTop: 16 }}>Permanence du secrétariat : {courante.horaires.permanence}</p>}
      </section>

      {services.length > 0 && (
        <section>
          <h2>Les services de la paroisse</h2>
          <div>
            {services.map(s => (
              <details key={s.id} className="pliant">
                <summary>{s.nom}</summary>
                <div className="texte">
                  <p>{s.description}</p>
                  {s.horaire && <p><strong>{s.horaire}</strong></p>}
                  {s.contact && <p><a href={contactHref(s.contact)}>{s.contact}</a></p>}
                </div>
              </details>
            ))}
          </div>
        </section>
      )}
    </Page>
  )
}
