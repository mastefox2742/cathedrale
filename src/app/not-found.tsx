import Link from 'next/link'
import { Cadre } from '../components/layout/Cadre'
import { Page } from '../components/Page'

export default function NotFound() {
  return (
    <Cadre>
      <Page titre="Cette page n'existe pas" intro="Le lien est peut-être ancien ou mal saisi.">
        <div className="rangee">
          <Link href="/" className="bouton">Retour à l&apos;accueil</Link>
          <Link href="/horaires" className="bouton clair">Horaires des messes</Link>
          <Link href="/recherche" className="bouton clair">Rechercher</Link>
        </div>
      </Page>
    </Cadre>
  )
}
