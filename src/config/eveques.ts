import type { Chapitre } from '../components/Recit'

/**
 * Vie de chaque évêque de Brazzaville, dans l'ordre du temps. Ne rien ajouter ici sans source.
 * Quand les sources se contredisent, le texte reste général. À relire par la curie avant la mise en ligne.
 */
export interface Eveque {
  slug: string
  nom: string
  /** Années à la tête de l'Église de Brazzaville. */
  dates: string
  role: string
  devise?: { texte: string; traduction?: string }
  photo?: string
  /** Photo trop petite pour être agrandie. */
  petite?: boolean
  resume: string
  reperes: { date: string; texte: string }[]
  recit: Chapitre[]
  sources: { nom: string; lien: string }[]
}

const CH = (id: string) => ({ nom: 'Catholic-Hierarchy', lien: `https://www.catholic-hierarchy.org/bishop/${id}.html` })
const WIKI = (page: string) => ({ nom: 'Wikipédia', lien: `https://fr.wikipedia.org/wiki/${page}` })

export const EVEQUES: Eveque[] = [
  {
    slug: 'hippolyte-carrie', nom: 'Mgr Hippolyte Carrie', dates: '1886 à 1890', role: 'Vicaire apostolique du Congo français', photo: '/personnes/carrie.webp',
    resume: 'Fils de paysans du Beaujolais, il est le premier évêque du Congo français. C’est lui qui choisit le terrain où s’élève aujourd’hui la cathédrale.',
    reperes: [
      { date: '1842', texte: 'Il naît le 10 février à Propières, en France.' },
      { date: '1867', texte: 'Il est ordonné prêtre.' },
      { date: '1869', texte: 'Il part pour l’Afrique.' },
      { date: '1886', texte: 'Il est ordonné évêque à Paris, le 24 octobre.' },
      { date: '1887', texte: 'Il achète le terrain de la mission de Brazzaville.' },
      { date: '1904', texte: 'Il meurt à Loango, le 13 octobre.' },
    ],
    recit: [
      { titre: 'Un fils de cultivateurs', textes: ['Hippolyte Carrie grandit dans une famille modeste, à Propières, un petit village des monts du Beaujolais. Il entre au grand séminaire de Lyon en 1862, puis rejoint les missionnaires spiritains.', 'À peine ordonné prêtre, il est envoyé au Portugal pour ouvrir un séminaire destiné au Congo. En novembre 1869, il embarque pour l’Afrique. Il y passera le reste de sa vie.'] },
      { titre: 'De la côte vers l’intérieur', textes: ['En 1878, il prend la tête de la préfecture apostolique du Congo, à Landana, sur la côte. En 1883, il fonde la mission de Loango. La même année, il envoie le père Prosper Augouard vers l’intérieur du pays : c’est la naissance de Linzolo, la première mission près de Brazzaville.'] },
      { titre: 'Le premier évêque', textes: ['En 1886, le pape Léon XIII crée le vicariat apostolique du Congo français. Mgr Carrie en est le premier évêque, avec son siège à Loango.', 'L’année suivante, il cherche un terrain à Brazzaville. On lui conseille une colline, à quinze cents mètres du fleuve. L’acte de vente est signé le 4 septembre 1887. La mission prend le nom de son saint patron, saint Hippolyte.', 'En 1890, Rome partage l’immense territoire en deux. Mgr Carrie garde la côte. L’intérieur, avec Brazzaville, est confié à Mgr Augouard.'], photo: '/personnes/leon-13.webp', alt: 'Le pape Léon XIII', cadrage: '50% 8%', legende: 'Le pape Léon XIII' },
    ],
    sources: [WIKI('Hippolyte_Carrie'), { nom: 'Wikipédia, la cathédrale', lien: 'https://fr.wikipedia.org/wiki/Cath%C3%A9drale_du_Sacr%C3%A9-C%C5%93ur_de_Brazzaville' }],
  },
  {
    slug: 'prosper-augouard', nom: 'Mgr Prosper Augouard', dates: '1890 à 1921', role: 'Vicaire apostolique, bâtisseur de la cathédrale', photo: '/personnes/augouard.webp',
    resume: 'Fils de menuisier, infatigable voyageur du fleuve, il a bâti la cathédrale et fondé des missions jusqu’en Oubangui. On l’a appelé « l’apôtre du Congo ».',
    reperes: [
      { date: '1852', texte: 'Il naît le 17 septembre à Poitiers.' },
      { date: '1876', texte: 'Il est ordonné prêtre.' },
      { date: '1883', texte: 'Il fonde la mission de Linzolo.' },
      { date: '1890', texte: 'Il est ordonné évêque, le 23 novembre.' },
      { date: '1894', texte: 'Il inaugure la cathédrale, le 3 mai.' },
      { date: '1915', texte: 'Le pape Benoît XV lui donne le titre d’archevêque.' },
      { date: '1921', texte: 'Il meurt à Paris, le 3 octobre.' },
    ],
    recit: [
      { titre: 'L’appel de l’Afrique', textes: ['Prosper Augouard est le fils d’un menuisier de Poitiers. Jeune homme, il s’engage comme volontaire pendant la guerre de 1870. Ordonné prêtre en 1876, il entend le récit d’un missionnaire revenu de Zanzibar. Sa décision est prise : il entre chez les Spiritains et part pour l’Afrique dès l’année suivante.'] },
      { titre: 'Linzolo, puis Brazzaville', textes: ['Il remonte vers l’intérieur du pays et atteint le Stanley-Pool, là où le fleuve s’élargit devant l’actuelle Brazzaville. En 1883, il fonde la mission de Linzolo.', 'Nommé évêque en 1890, il choisit Brazzaville comme siège. Il rapporte de France, dans ses bagages, les pièces de deux machines à briques.'] },
      { titre: 'Le bâtisseur', textes: ['Il pose la première brique de la cathédrale en 1892. Deux ans plus tard, elle est inaugurée. Il y ajoute deux tours en 1904, avec deux cloches offertes par ses amis pour ses vingt-cinq ans de prêtrise.', 'Autour d’elle s’élèvent des écoles, des dortoirs, des ateliers. En 1892 arrivent les sœurs de Saint-Joseph de Cluny, qui se consacrent aux filles et à leurs mères.'], photo: '/cathedrale-construction-1892.jpg', alt: 'Le chantier de la cathédrale en 1892', legende: 'Le chantier de la cathédrale, en 1892' },
      { titre: 'L’évêque du fleuve', textes: ['Il parcourt le Congo et l’Oubangui à bord de bateaux à vapeur. Le premier s’appelle le Léon XIII. Toujours en mouvement, l’évêque reçoit un surnom : Diata Diata, « vite, vite ». Il fonde des missions jusque près de Bangui.', 'Mgr Augouard est aussi un homme de son temps. Il travaille main dans la main avec l’administration coloniale et le revendique. C’est une part de son histoire, qu’il faut connaître avec le reste.', 'Une statue de granit bleu est inaugurée devant la cathédrale le 11 septembre 1926. Elle y est toujours.'] },
    ],
    sources: [WIKI('Prosper_Philippe_Augouard')],
  },
  {
    slug: 'firmin-guichard', nom: 'Mgr Firmin Guichard', dates: '1922 à 1935', role: 'Vicaire apostolique', photo: '/personnes/guichard.webp', petite: true,
    resume: 'Ce Breton a appuyé l’Église sur les catéchistes de village. Sous sa conduite, le nombre de fidèles passe de 18 000 à 52 000.',
    reperes: [
      { date: '1884', texte: 'Il naît le 19 novembre à Corps-Nuds, en Bretagne.' },
      { date: '1910', texte: 'Il est ordonné prêtre, le 28 octobre.' },
      { date: '1911', texte: 'Il est appelé au Congo.' },
      { date: '1922', texte: 'Il est ordonné évêque dans la cathédrale, le 12 novembre.' },
      { date: '1935', texte: 'Malade, il quitte sa charge.' },
      { date: '1936', texte: 'Il meurt en Bretagne, le 27 avril.' },
    ],
    recit: [
      { titre: 'L’enfant de l’épicière', textes: ['Firmin Guichard perd son père à onze ans. Sa mère tient une petite épicerie pour nourrir la famille. Il entre chez les Spiritains en 1906 et devient prêtre quatre ans plus tard.', 'Mgr Augouard l’appelle au Congo. Il commence à Boundji, dans le Nord, puis revient à Brazzaville en 1915 pour tenir les comptes de la mission. En 1920, il soigne lui-même le vieil évêque malade.'] },
      { titre: 'Une Église de catéchistes', textes: ['Devenu évêque en 1922, il organise la vie des villages autour des catéchistes. Il ouvre des écoles rurales et deux orphelinats, et fait former des religieuses infirmières.', 'Il s’oppose aux mariages forcés, qui touchent parfois de très jeunes filles.', 'Quatre grandes missions naissent sous sa conduite : Kindamba, Makoua, Mindouli et Voka.'] },
      { titre: 'Mort à cinquante et un ans', textes: ['Épuisé, il rentre en France en 1934. Le 27 avril 1936, il s’éteint juste après avoir célébré la messe. Il repose dans l’église de son village natal.'] },
    ],
    sources: [WIKI('Firmin_Guichard')],
  },
  {
    slug: 'paul-biechy', nom: 'Mgr Paul Biéchy', dates: '1936 à 1954', role: 'Vicaire apostolique', photo: '/personnes/biechy.webp', petite: true,
    resume: 'Cet Alsacien a ordonné les deux premiers prêtres noirs de Brazzaville. Toute sa vie, il a voulu un clergé congolais.',
    reperes: [
      { date: '1887', texte: 'Il naît le 28 juin à Hattstatt, en Alsace.' },
      { date: '1912', texte: 'Il est ordonné prêtre.' },
      { date: '1913', texte: 'Il part au Nigeria, où il reste dix-sept ans.' },
      { date: '1936', texte: 'Il est ordonné évêque, le 6 juin.' },
      { date: '1938', texte: 'Il ordonne les premiers prêtres noirs de Brazzaville.' },
      { date: '1954', texte: 'Il quitte sa charge pour raison de santé.' },
      { date: '1960', texte: 'Il meurt à Strasbourg, en juillet.' },
    ],
    recit: [
      { titre: 'Dix-sept ans au Nigeria', textes: ['Paul Biéchy est un Spiritain alsacien. Avant Brazzaville, il passe dix-sept ans au Nigeria, à ouvrir des écoles et des chapelles. Il forme ensuite de jeunes frères missionnaires en France.'] },
      { titre: 'Le 29 mai 1938', textes: ['Deux ans après son arrivée, il vit le plus beau jour de la jeune Église. Dans la cathédrale, il ordonne prêtres Auguste Roch Nkounkou et Eugène Nkakou. Ce sont les premiers prêtres noirs de Brazzaville.', 'Former des prêtres du pays reste son grand souci. Le petit séminaire de Mbamou et le grand séminaire reçoivent tous ses soins.'] },
      { titre: 'La ville grandit, l’Église aussi', textes: ['Il fonde la paroisse Saint-François de Bacongo en 1937, puis Sainte-Anne. Après la guerre, de nouvelles paroisses naissent dans les quartiers. D’autres missions s’ouvrent dans le Nord, à Ouesso ou à Lékana.', 'Pendant la Seconde Guerre mondiale, il préside la Croix-Rouge de l’Afrique-Équatoriale française.'] },
      { titre: 'Il choisit de rester', textes: ['En 1954, malade, il laisse sa charge. Mais il ne veut pas quitter le pays. Il s’installe à Dongou, une mission pauvre du Nord, et y fonde une paroisse. Un cancer l’oblige à rentrer en Alsace, où il meurt en 1960.'] },
    ],
    sources: [WIKI('Paul_Bi%C3%A9chy')],
  },
  {
    slug: 'michel-bernard', nom: 'Mgr Michel Bernard', dates: '1954 à 1964', role: 'Premier archevêque, en 1955',
    resume: 'Premier archevêque de Brazzaville, il a préparé son propre départ pour laisser la place à un pasteur congolais.',
    reperes: [
      { date: '1911', texte: 'Il naît le 16 novembre à Avranches, en Normandie.' },
      { date: '1938', texte: 'Il est ordonné prêtre, le 29 septembre.' },
      { date: '1950', texte: 'Il devient évêque à Conakry, en Guinée.' },
      { date: '1954', texte: 'Il est nommé à Brazzaville.' },
      { date: '1955', texte: 'Brazzaville devient archidiocèse, le 14 septembre.' },
      { date: '1964', texte: 'Il laisse sa place à Mgr Mbemba.' },
      { date: '1993', texte: 'Il meurt le 2 janvier, près de Paris.' },
    ],
    recit: [
      { titre: 'Du Cameroun à la Guinée', textes: ['Michel Bernard entre chez les Spiritains à dix-huit ans. Il enseigne puis exerce son ministère au Cameroun, où il dirige les écoles catholiques de Douala. À trente-neuf ans, il devient évêque à Conakry, en Guinée, au milieu d’une population surtout musulmane.'] },
      { titre: 'Le premier archevêque', textes: ['Il arrive à Brazzaville en 1954. L’année suivante, le 14 septembre 1955, le pape Pie XII élève la ville au rang d’archidiocèse. Mgr Bernard en est le premier archevêque.', 'La ville grandit vite. Il fonde des paroisses, comme Saint-Kisito et Saint-Charles-Lwanga. Il développe les séminaires, les écoles secondaires et professionnelles, et donne toute leur place aux laïcs. En 1958, il regroupe les paroisses en doyennés.'], photo: '/photos/facade.webp', alt: 'La façade de la cathédrale' },
      { titre: 'Passer la main', textes: ['Le pays devient indépendant en 1960. Mgr Bernard sait que l’Église doit être conduite par un fils du pays. Il choisit à ses côtés l’abbé Théophile Mbemba, et l’ordonne évêque en février 1962. Deux ans plus tard, il lui cède la place.', 'Il repart alors en mission. À la demande du pape Paul VI, il devient évêque en Mauritanie, un pays entièrement musulman, où il reste huit ans.'] },
    ],
    sources: [WIKI('Michel_Bernard_(archev%C3%AAque)')],
  },
  {
    slug: 'theophile-mbemba', nom: 'Mgr Théophile Mbemba', dates: '1964 à 1971', role: 'Premier archevêque congolais', photo: '/personnes/mbemba.webp', petite: true,
    resume: 'Premier Congolais à la tête de l’archidiocèse, il a tenu bon dans des années difficiles et fondé une congrégation de religieuses congolaises.',
    reperes: [
      { date: '1917', texte: 'Il naît le 6 mai, près de Brazzaville.' },
      { date: '1946', texte: 'Il est ordonné prêtre, le 9 juin.' },
      { date: '1956', texte: 'Il devient curé de Notre-Dame du Rosaire, à Bacongo.' },
      { date: '1962', texte: 'Il est ordonné évêque au stade Éboué, le 11 février.' },
      { date: '1964', texte: 'Il devient archevêque de Brazzaville.' },
      { date: '1971', texte: 'Il meurt à Brazzaville, le 14 juin.' },
    ],
    recit: [
      { titre: 'Un long chemin vers la prêtrise', textes: ['Théophile Mbemba est baptisé à huit ans, à Kindamba. Écolier à Brazzaville, il décide de devenir prêtre. La route est longue : il étudie au Cameroun, puis à Libreville, avant de revenir à Brazzaville.', 'Il est ordonné prêtre le 9 juin 1946, avec quatre autres jeunes Congolais, dont Fulbert Youlou, futur président de la République.'], photo: '/personnes/ordination-1946.webp', alt: 'Cinq prêtres le jour de leur ordination à Brazzaville, en 1946', cadrage: '50% 20%', legende: 'L’ordination de 1946. Théophile Mbemba est le deuxième à partir de la droite' },
      { titre: 'Curé de Bacongo', textes: ['Il enseigne au petit séminaire de Mbamou, puis sert à Linzolo et à Voka. En 1956, il est nommé curé de Notre-Dame du Rosaire de Bacongo. Deux ans plus tard, il devient curé-doyen de Brazzaville.', 'Le 11 février 1962, au stade Éboué, il est ordonné évêque. En 1964, il devient le premier archevêque congolais de Brazzaville. Il participe au concile Vatican II, à Rome.'] },
      { titre: 'Une Église qui se prend en main', textes: ['Il fonde les Sœurs congolaises du Rosaire et donne un nouvel élan aux Frères de Saint-Joseph. Il encourage les vocations et crée le collège populaire Mi-Mbemba. Dans ses lettres aux fidèles, il parle du développement et du sort des veuves.', 'Ce sont aussi des années de tension. L’État prend en charge les écoles catholiques. Mgr Mbemba défend l’Église avec calme et fermeté.', 'Homme de culture, il écrit en français et en ladi, sa langue maternelle, sur l’histoire et le folklore de son peuple.'] },
      { titre: 'Il repose dans la cathédrale', textes: ['La maladie lui fait peu à peu perdre la vue. En 1970, il reçoit l’aide de Mgr Émile Biayenda, qui lui succède à sa mort, le 14 juin 1971. Sa tombe est dans la cathédrale.'] },
    ],
    sources: [{ nom: 'Dictionnaire biographique des chrétiens d’Afrique', lien: 'https://dacb.org/fr/stories/congo/mbemba-theophile/' }, { nom: 'Site de la chorale Théophile Mbemba', lien: 'https://sites.google.com/site/theophilembemba' }, CH('bmbemba')],
  },
  {
    slug: 'emile-biayenda', nom: 'Cardinal Émile Biayenda', dates: '1971 à 1977', role: 'Premier cardinal congolais', photo: '/cardinal-biayenda.webp',
    resume: 'On l’appelle « le bon cardinal ». Il a donné sa vie en 1977, après avoir appelé tout un pays à la paix. L’Église étudie sa béatification.',
    reperes: [
      { date: '1927', texte: 'Il naît dans le Pool, près de Kindamba.' },
      { date: '1938', texte: 'Il est baptisé, le 7 mai.' },
      { date: '1958', texte: 'Il est ordonné prêtre, le 26 octobre.' },
      { date: '1970', texte: 'Il est ordonné évêque à Rome, le 17 mai.' },
      { date: '1971', texte: 'Il devient archevêque de Brazzaville, le 14 juin.' },
      { date: '1973', texte: 'Le pape Paul VI le crée cardinal, le 5 mars.' },
      { date: '1977', texte: 'Il est enlevé et tué, le 22 mars.' },
    ],
    recit: [
      { titre: 'Un enfant du Pool', textes: ['Émile Biayenda naît en 1927 à Maléla-Bombé, près de Mpangala, dans le district de Kindamba. Il est baptisé à onze ans, le 7 mai 1938, et fait sa première communion le lendemain.', 'Il entre au petit séminaire de Mbamou en 1944. On raconte qu’un jour, un élève y casse une grande bouteille de verre et risque le renvoi. Émile s’accuse à sa place. Renvoyé chez lui, il marche trois jours et trois nuits pour en rapporter une autre. On n’apprit la vérité que plus tard.'] },
      { titre: 'Prêtre, et prisonnier', textes: ['Il est ordonné prêtre le 26 octobre 1958. Peu avant, il écrivait à Dieu : « Je me donne à vous, je me consacre à vous pour toujours. »', 'Il sert dans les paroisses de Brazzaville et accompagne la Légion de Marie. Vers 1965, accusé à tort d’avoir distribué des tracts, il passe quarante-quatre jours en prison. Il y est torturé.', 'L’Église l’envoie ensuite étudier à Lyon. Il y apprend la théologie et la sociologie, et consacre son travail aux coutumes et au développement chez les Bakongo.'] },
      { titre: 'L’archevêque des pauvres', textes: ['De retour en 1969, il est ordonné évêque à Rome l’année suivante. Le 14 juin 1971, à la mort de Mgr Mbemba, il devient archevêque de Brazzaville. Il préside aussi la Conférence épiscopale du Congo.', 'Le 5 mars 1973, le pape Paul VI le crée cardinal. C’est le premier cardinal du pays. À son retour, une foule immense l’attend pour une messe d’action de grâce.', 'Il parle du développement, défend les plus démunis et dénonce l’injustice, dans un pays où l’Église n’est pas toujours libre.'] },
      { titre: 'Mars 1977', textes: ['Le 18 mars 1977, le président Marien Ngouabi est assassiné. Le pays peut basculer dans la violence. Le cardinal lance un appel : que ceux du Nord, du Sud, de l’Est et de l’Ouest ne fassent rien qui menace la paix.', 'On lui conseille de fuir. Il aurait répondu : « Où laisserais-je ce peuple qui m’a été confié ? »', 'Le 22 mars, il est enlevé dans sa maison, à côté de la cathédrale, et tué dans la nuit. Il avait cinquante ans. Les circonstances de sa mort n’ont jamais été pleinement éclaircies.'] },
      { titre: 'Vers la béatification', textes: ['Il repose dans la cathédrale, où les fidèles viennent prier sur sa tombe. Sa cause est ouverte depuis 1995 : il porte le titre de serviteur de Dieu. L’enquête menée à Brazzaville s’est achevée en 2003, et Rome l’a validée le 29 mai 2015.', 'Fin 2023, le dossier sur sa vie était terminé et remis aux théologiens de Rome. En 2015, la grande avenue Foch de Brazzaville a pris son nom.'], photo: '/photos/bougie.webp', alt: 'Une bougie allumée' },
    ],
    sources: [{ nom: 'Vatican News, 2023', lien: 'https://www.vaticannews.va/fr/eglise/news/2023-11/le-cardinal-biayinda-un-martyr-pour-l-unite-et-de-paix.html' }, { nom: 'Université catholique de Lyon', lien: 'https://www.ucly.fr/emile-biayenda/' }, { nom: 'Aleteia', lien: 'https://fr.aleteia.org/2021/12/27/congo-brazzaville-la-tombe-de-lunique-cardinal-issu-du-congo-profanee/' }, WIKI('%C3%89mile_Biayenda'), CH('bbiayenda')],
  },
  {
    slug: 'barthelemy-batantu', nom: 'Mgr Barthélémy Batantu', dates: '1978 à 2001', role: 'Archevêque', devise: { texte: 'Scio enim cui credidi', traduction: 'Je sais en qui j’ai mis ma confiance' },
    resume: 'Curé, éducateur et musicien, il a fait entrer les chants du pays dans la liturgie, avant de guider l’archidiocèse pendant vingt-deux ans.',
    reperes: [
      { date: '1925', texte: 'Il naît en juillet à Mayala, près de Linzolo.' },
      { date: '1938', texte: 'Il est baptisé, le 23 avril.' },
      { date: '1959', texte: 'Il est ordonné prêtre, le 28 juin.' },
      { date: '1978', texte: 'Il est nommé archevêque, en novembre.' },
      { date: '1979', texte: 'Il est ordonné évêque, le 11 février.' },
      { date: '2001', texte: 'Il prend sa retraite.' },
      { date: '2004', texte: 'Il meurt à Brazzaville, le 26 avril.' },
    ],
    recit: [
      { titre: 'De Linzolo au séminaire', textes: ['Barthélémy Batantu suit le catéchisme à Linzolo et reçoit le baptême à douze ans. Il va à l’école à Bacongo, puis à la cathédrale. Entré au petit séminaire en 1945, il est ordonné prêtre en 1959 par Mgr Michel Bernard, et complète ses études à Angers.'] },
      { titre: 'Dix-huit ans à Bacongo', textes: ['En 1960, il est nommé à Notre-Dame du Rosaire de Bacongo, auprès de l’abbé Théophile Mbemba. Il y reste dix-huit ans, d’abord vicaire, puis curé.', 'Passionné de musique, il fonde les Scholas populaires et compose des chants pour la messe comme pour la vie de tous les jours. Il veut que la foi s’exprime dans la culture du pays. Il écrira même un chant en l’honneur de Mgr Mbemba.'], photo: '/photos/messe.webp', alt: 'Une assemblée à la messe' },
      { titre: 'Archevêque après le drame', textes: ['Après la mort du cardinal Biayenda, l’archidiocèse reste plus d’un an sans archevêque. L’abbé Louis Badila assure l’intérim. En novembre 1978, l’abbé Batantu est choisi.', 'Il conduit l’Église de Brazzaville pendant vingt-deux ans. En 1980, le pape Jean-Paul II vient dans la cathédrale. En 1987, une partie du territoire devient le diocèse de Kinkala.'], photo: '/personnes/jean-paul-2.webp', alt: 'Le pape Jean-Paul II', cadrage: '50% 8%', legende: 'Jean-Paul II, photographié en 2004' },
      { titre: 'Ses dernières années', textes: ['À soixante-quinze ans, il remet sa charge au pape. Le 1er avril 2001, il transmet l’archidiocèse à Mgr Milandou et se retire à la paroisse Notre-Dame de l’Assomption.'] },
    ],
    sources: [WIKI('Barth%C3%A9lemy_Batantu'), { nom: 'Site de la chorale Théophile Mbemba', lien: 'https://sites.google.com/site/theophilembemba' }],
  },
  {
    slug: 'anatole-milandou', nom: 'Mgr Anatole Milandou', dates: '2001 à 2021', role: 'Archevêque émérite', photo: '/personnes/milandou.webp',
    resume: 'Ordonné prêtre par le cardinal Biayenda, il a été le premier évêque de Kinkala, puis archevêque de Brazzaville pendant vingt ans.',
    reperes: [
      { date: '1946', texte: 'Il naît le 18 mars à Nsamouna.' },
      { date: '1974', texte: 'Il est ordonné prêtre, le 23 juin.' },
      { date: '1983', texte: 'Il est ordonné évêque, le 28 août.' },
      { date: '1987', texte: 'Il devient le premier évêque de Kinkala.' },
      { date: '2001', texte: 'Il est nommé archevêque de Brazzaville.' },
      { date: '2021', texte: 'Il remet sa charge, en novembre.' },
    ],
    recit: [
      { titre: 'Ordonné par le cardinal', textes: ['Anatole Milandou est ordonné prêtre le 23 juin 1974 par le cardinal Émile Biayenda. En 1983, il devient évêque auxiliaire, pour aider Mgr Batantu. Il est ordonné au stade Éboué, lors des fêtes du centenaire de l’évangélisation du Congo.'] },
      { titre: 'Le premier évêque de Kinkala', textes: ['En 1987, le diocèse de Kinkala est créé dans le Pool. Il en est le premier évêque, et y reste plus de treize ans. De 1997 à 2003, il préside aussi la Conférence épiscopale du Congo.'] },
      { titre: 'Vingt ans à Brazzaville', textes: ['Le pape Jean-Paul II le nomme archevêque de Brazzaville le 23 janvier 2001. Il prend sa charge le 1er avril.', 'En trente-huit ans d’épiscopat, il a ordonné près de trois cents prêtres et deux cents diacres. En novembre 2021, à soixante-quinze ans, il remet la crosse à Mgr Manamika.'], photo: '/photos/autel.webp', alt: 'L’autel d’une église' },
    ],
    sources: [CH('bmilandou'), { nom: 'Vatican News, 2021', lien: 'https://www.vaticannews.va/fr/afrique/news/2021-11/congo-brazzaville-un-nouvel-archeveque-a-brazzaville.html' }, { nom: 'Wikipédia', lien: 'https://en.wikipedia.org/wiki/Anatole_Milandou' }],
  },
  {
    slug: 'bienvenu-manamika', nom: 'Mgr Bienvenu Manamika Bafouakouahou', dates: 'Depuis 2021', role: 'Notre archevêque', devise: { texte: 'Lux Domino' }, photo: '/personnes/manamika.webp',
    resume: 'Il est allé annoncer l’Évangile sur la place du marché. Depuis novembre 2021, il est l’archevêque de Brazzaville.',
    reperes: [
      { date: '1964', texte: 'Il naît le 16 octobre.' },
      { date: '1993', texte: 'Il est ordonné prêtre, le 29 août.' },
      { date: '2013', texte: 'Il est ordonné évêque, le 25 août. Il est le premier évêque de Dolisie.' },
      { date: '2020', texte: 'Le pape François le nomme archevêque coadjuteur de Brazzaville.' },
      { date: '2021', texte: 'Il devient archevêque de Brazzaville, le 21 novembre.' },
      { date: '2022', texte: 'Il reçoit le pallium, le 7 août.' },
    ],
    recit: [
      { titre: 'Prêtre dans le Pool', textes: ['Bienvenu Manamika est originaire du Pool, près de Kinkala. Ordonné prêtre en 1993, il accompagne d’abord les jeunes du petit séminaire de Mindouli.', 'Il étudie le droit de l’Église à Salamanque, en Espagne, puis devient curé en France, à Paray. Rentré au pays, il est curé de la cathédrale de Kinkala et vicaire général. Il suit aussi la Caritas et un collège.'] },
      { titre: 'L’évêque du marché', textes: ['En 2013, le pape François crée le diocèse de Dolisie et le choisit comme premier évêque. Pour rejoindre les gens, il va prêcher sur la place du marché avec une religieuse et un laïc, sept jours de suite. Il danse avec la foule le premier jour, puis invite chacun à prier.'], photo: '/photos/homelie.webp', alt: 'Un prêtre prêche' },
      { titre: 'Archevêque de Brazzaville', textes: ['Nommé auprès de Mgr Milandou en 2020, il lui succède le 21 novembre 2021. Le 7 août 2022, sur la place mariale de la cathédrale, il reçoit le pallium, l’ornement des archevêques. Le même jour, il ordonne dix-neuf prêtres.', 'En 2024, il donne à l’archidiocèse un directoire de 376 articles, pour éclairer la prière, la vie des prêtres et la gestion des biens. Il a aussi présidé la Conférence épiscopale du Congo et porte la cause du cardinal Biayenda.'] },
    ],
    sources: [{ nom: 'Vatican News, 2021', lien: 'https://www.vaticannews.va/fr/afrique/news/2021-11/congo-brazzaville-un-nouvel-archeveque-a-brazzaville.html' }, { nom: 'Vatican News, 2022', lien: 'https://www.vaticannews.va/fr/afrique/news/2022-08/congo-brazzaville-monseigneur-manamika-recoit-son-pallium.html' }, { nom: 'Vatican News, 2024', lien: 'https://www.vaticannews.va/fr/eglise/news/2024-07/republique-du-congo-un-directoire-diocesain-pour-l-archidioces.html' }, { nom: 'ACI Africa', lien: 'https://aciafrica.org/news/1185/congolese-bishop-known-for-marketplace-preaching-elevated-as-brazzaville-coadjutor' }],
  },
]

export const ARCHEVEQUE = EVEQUES[EVEQUES.length - 1]

/** L'archevêque actuel garde son adresse courte, déjà connue. */
export const lienEveque = (e: Eveque) => (e === ARCHEVEQUE ? '/archeveque' : `/eveques/${e.slug}`)
