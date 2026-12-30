'use client'

import { Page } from '../components/Page'

/** Attribution exigée par les licences Creative Commons. Photos recadrées ou réduites, et converties en WebP. */
const CREDITS = [
  { photo: '/photos/basilique.webp', titre: "Basilique Sainte-Anne du Congo, Brazzaville", auteur: "Henri van der Noot", licence: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Brazzaville_-_Basilique_Sainte-Anne-du-Congo.jpg' },
  { photo: '/photos/bapteme.webp', titre: "Baptism in catholic", auteur: "IGANZE", licence: 'CC0', source: 'https://commons.wikimedia.org/wiki/File:Baptism_in_catholic.jpg' },
  { photo: '/photos/priere.webp', titre: "Renewal of Baptismal vows in the Catholic faith", auteur: "Sayvhior", licence: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Renewal_of_Baptismal_vows_in_the_Catholic_faith.jpg' },
  { photo: '/photos/messe.webp', titre: "Catholic communion Mass", auteur: "Bright Kwame Ayisi (Kwameghana)", licence: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Catholic_communion_Mass.jpg' },
  { photo: '/photos/enfants.webp', titre: "Children Kneeling in Prayer with Rosary", auteur: "Johnnybam", licence: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Children_Kneeling_in_Prayer_with_Rosary.jpg' },
  { photo: '/photos/homelie.webp', titre: "Bible Reading", auteur: "Nibeza", licence: 'CC0', source: 'https://commons.wikimedia.org/wiki/File:Bible_Reading.jpg' },
  { photo: '/photos/bible.webp', titre: "Holy bible book", auteur: "Leon Brooks", licence: 'domaine public', source: 'https://commons.wikimedia.org/wiki/File:Holy_bible_book.jpg' },
  { photo: '/photos/chapelet.webp', titre: "Rosary", auteur: "Daniel Tibi", licence: 'domaine public', source: 'https://commons.wikimedia.org/wiki/File:Rosary_2006-01-16.jpg' },
  { photo: '/photos/bougie.webp', titre: "Sanctuaire cardinal Émile Biayenda, la bougie", auteur: "Christ Divin MPIAYA", licence: 'CC BY 4.0', source: 'https://commons.wikimedia.org/wiki/File:SANCTUAIRE_CARDINAL_EMILE_BIAYENDA-2.jpg' },
  { photo: '/photos/chemin.webp', titre: "Sanctuaire cardinal Émile Biayenda, le chemin de la foi", auteur: "Christ Divin MPIAYA", licence: 'CC BY 4.0', source: 'https://commons.wikimedia.org/wiki/File:SANCTUAIRE_CARDINAL_EMILE_BIAYENDA-16.jpg' },
  { photo: '/photos/autel.webp', titre: "Sanctuaire cardinal Émile Biayenda, l'autel des prières", auteur: "Christ Divin MPIAYA", licence: 'CC BY 4.0', source: 'https://commons.wikimedia.org/wiki/File:SANCTUAIRE_CARDINAL_EMILE_BIAYENDA-17.jpg' },
  { photo: '/personnes/manamika.webp', titre: "Mgr Bienvenu Manamika Bafouakouahou", auteur: "François-Etienne", licence: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Bienvenu_Manamika_Bafouakouahou.jpg' },
  { photo: '/personnes/milandou.webp', titre: "Mgr Anatole Milandou", auteur: "François-Etienne", licence: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Anatole_Milandou.jpg' },
  { photo: '/personnes/biechy.webp', titre: "Mgr Paul Biéchy", auteur: "Spiritains", licence: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:19511221_Mgr_Paul_Biechy_Orchies.jpg' },
  { photo: '/personnes/guichard.webp', titre: "Mgr Firmin Guichard", auteur: "auteur inconnu", licence: 'domaine public', source: 'https://commons.wikimedia.org/wiki/File:Mgr_Firmin_Guichard.jpg' },
  { photo: '/personnes/augouard.webp', titre: "Mgr Prosper Augouard", auteur: "auteur inconnu, BnF", licence: 'domaine public', source: 'https://commons.wikimedia.org/wiki/File:Prosper_Philippe_Augouard_-_BNF.jpg' },
  { photo: '/personnes/carrie.webp', titre: "Mgr Hippolyte Carrie", auteur: "Archives des Spiritains, Guy Pannier", licence: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Monseigneur-Carrie-loango-congo.jpg' },
  { photo: '/personnes/ordination-1946.webp', titre: "Ordination à Brazzaville, 1946", auteur: "Archives Spiritains", licence: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Brazzaville_1946_Ordination_Gassongo_Loubassou_Youlou_Mbemba_Dangui.jpg' },
  { photo: '/personnes/leon-13.webp', titre: "Le pape Léon XIII", auteur: "d’après Franz von Lenbach", licence: 'domaine public', source: 'https://commons.wikimedia.org/wiki/File:Pope_Leo_XIII.jpg' },
  { photo: '/personnes/de-gaulle.webp', titre: "Le général de Gaulle", auteur: "Office of War Information", licence: 'domaine public', source: 'https://commons.wikimedia.org/wiki/File:De_Gaulle-OWI.jpg' },
  { photo: '/personnes/youlou.webp', titre: "L'abbé Fulbert Youlou, 1963", auteur: "auteur inconnu", licence: 'CC BY-SA 3.0 NL', source: 'https://commons.wikimedia.org/wiki/File:Fulbert_Youlou_1963.jpg' },
  { photo: '/personnes/jean-paul-2.webp', titre: "Le pape Jean-Paul II, 2004", auteur: "Eric Draper", licence: 'domaine public', source: 'https://commons.wikimedia.org/wiki/File:John_Paul_II_Medal_of_Freedom_2004.jpg' },
]

export function CreditsPage() {
  return (
    <Page etroit titre="Crédits photos" intro="Ces photos viennent de Wikimedia Commons. Merci à leurs auteurs.">
      <ul className="lignes">
        {CREDITS.map(c => (
          <li key={c.photo} className="ligne fixe credit">
            <img src={c.photo} alt="" width={96} height={72} loading="lazy" />
            <span><strong>{c.titre}</strong><span>{c.auteur}, {c.licence}. <a href={c.source} target="_blank" rel="noopener noreferrer">Voir l&apos;original</a>. Image recadrée ou réduite.</span></span>
          </li>
        ))}
      </ul>
    </Page>
  )
}
