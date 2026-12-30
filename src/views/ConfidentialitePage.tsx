import Link from 'next/link'
import type { ReactNode } from 'react'
import { Page } from '../components/Page'

/**
 * Politique de confidentialité (RGPD et législation congolaise sur les données
 * personnelles). Texte de travail : à relire et adopter par l'archevêché.
 */

const DUREES: [string, string][] = [
  ['Compte (nom, email, téléphone, paroisse)', "Jusqu'à la suppression du compte par la personne, ou 3 ans sans connexion"],
  ['Démarches pastorales (baptême, mariage…)', '3 ans après le traitement de la demande, sauf inscription aux registres paroissiaux'],
  ['Intentions de prière', '1 an'],
  ['Dons', '10 ans (obligations comptables)'],
  ['Suivi de catéchèse des enfants, consentements parentaux', "Durée de l'inscription, puis 1 an"],
  ['Signalements (protection des mineurs)', 'Durée de la procédure, puis archivage restreint selon la charte de protection des mineurs'],
  ['Jetons de notification', "Jusqu'à la désactivation des notifications ou 6 mois d'inactivité"],
  ['Journaux techniques (sécurité)', '30 jours, sans données personnelles identifiantes'],
]

function Section({ titre, children }: { titre: string; children: ReactNode }) {
  return <section><h2>{titre}</h2>{children}</section>
}

export function ConfidentialitePage() {
  return (
    <Page etroit titre="Vos données personnelles" intro="Ce que nous gardons, pourquoi, et comment vous gardez la main.">
      <p className="message" style={{ marginBottom: 32 }}>Document de travail, à relire et adopter par l&apos;archevêché avant publication officielle.</p>
      <div className="texte">
      <Section titre="Qui est responsable de vos données ?">
        <p>L'Archidiocèse de Brazzaville (Archevêché, avenue de la Paix, Brazzaville, République du Congo) est responsable des données collectées sur ce site et dans l'application mobile. Chaque paroisse n'accède qu'aux données qui la concernent.</p>
      </Section>

      <Section titre="Quelles données, et pourquoi ?">
        <p>Nous collectons uniquement ce qui est nécessaire à la vie pastorale :</p>
        <ul>
          <li><strong>Compte</strong> : nom, email, téléphone (facultatif), paroisse — pour vous connecter et vous rattacher à votre paroisse.</li>
          <li><strong>Démarches</strong> (baptême, mariage, obsèques…) : les informations du formulaire — pour que la paroisse traite votre demande.</li>
          <li><strong>Intentions de prière, témoignages</strong> : le texte que vous confiez, publié seulement si vous l'acceptez et après relecture.</li>
          <li><strong>Dons</strong> : montant, moyen de paiement, référence — pour la comptabilité et votre reçu.</li>
          <li><strong>Catéchèse des enfants</strong> : prénom, nom, présences, progression, consentements parentaux — pour l'accompagnement, visibles par les parents et l'équipe de catéchèse.</li>
          <li><strong>Signalements</strong> : ce que vous choisissez d'indiquer, anonymement si vous le souhaitez — traités par le seul responsable de la protection des mineurs.</li>
        </ul>
        <p>Nous ne vendons ni ne cédons aucune donnée, et n'utilisons aucun cookie publicitaire ou de mesure d'audience.</p>
      </Section>

      <Section titre="Cookies">
        <p>Le site n'utilise que des cookies strictement nécessaires : maintien de votre connexion et sécurité (vérification anti-robot). Ils ne nécessitent pas de consentement et ne servent à aucun suivi.</p>
      </Section>

      <Section titre="Combien de temps ?">
        <div>
          <table className="tableau">
            <tbody>
              {DUREES.map(([d, t]) => (
                <tr key={d}>
                  <th scope="row">{d}</th>
                  <td>{t}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section titre="Qui y a accès ?">
        <p>Les équipes paroissiales et diocésaines, chacune limitée à son rôle (par exemple, un catéchiste ne voit que les enfants de sa paroisse). Les comptes d'administration sont protégés par une double authentification.</p>
        <p>Prestataires techniques, qui n'utilisent pas vos données pour leur propre compte : Supabase (hébergement de la base de données, chiffrée), Vercel (hébergement du site), Google Firebase (envoi des notifications, si vous les activez), Cloudflare (vérification anti-robot).</p>
      </Section>

      <Section titre="Vos droits">
        <p>Vous pouvez à tout moment consulter, corriger, exporter ou supprimer vos données : depuis votre <Link href="/connexion">compte</Link> (rubrique « Mes données personnelles » : export au format JSON et suppression du compte), ou en écrivant au secrétariat de votre paroisse.</p>
        <p>Vous pouvez aussi retirer un consentement (notifications, publication d'un témoignage, image d'un enfant) et vous opposer à un traitement. Si vous estimez que vos droits ne sont pas respectés, vous pouvez saisir l'autorité de protection des données compétente.</p>
      </Section>

      <Section titre="Sécurité">
        <p>Connexions chiffrées (HTTPS), accès limités par rôle et par paroisse dans la base de données, double authentification pour l'administration, protection contre les robots et les tentatives répétées. En cas d'incident touchant vos données, vous serez informé dans les meilleurs délais (72 heures au plus pour l'autorité compétente).</p>
      </Section>
      </div>
    </Page>
  )
}
