import Link from 'next/link'
import { illustration } from '../config/illustrations'

const SERVICES: { to: string; titre: string; fond?: 'or' | 'bleu' }[] = [
  { to: '/demarches', titre: 'Baptême, mariage, obsèques' },
  { to: '/paroisses', titre: 'Trouver ma paroisse' },
  { to: '/catechese', titre: 'Catéchèse', fond: 'or' },
  { to: '/groupes', titre: 'Groupes et jeunesse' },
  { to: '/decouvrir-la-foi', titre: 'Découvrir la foi', fond: 'bleu' },
]

/** Mosaïque de grandes tuiles : photo, or ou bleu du logo. */
export function Services() {
  return (
    <section className="cadre services">
      <h2>Nos services</h2>
      <div className="tuiles">
        {SERVICES.map(({ to, titre, fond }) => {
          const { icone: Icone, photo, cadrage } = illustration(to)
          return (
            <Link key={to} href={to} className={`tuile ${fond ?? 'photo'}`}>
              {!fond && <img src={photo} alt="" loading="lazy" style={{ objectPosition: cadrage }} />}
              <Icone size={fond ? 64 : 36} strokeWidth={fond ? 1.5 : 2} aria-hidden="true" />
              <strong>{titre}</strong>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
