import { BookOpen, BookOpenText, CalendarDays, Camera, Church, Clock3, Compass, FileText, Flower2, Footprints, GraduationCap, HandCoins, HandHeart, Landmark, LifeBuoy, MapPin, Mic, Milestone, PlayCircle, Search, ShieldCheck, UserRound, Users, type LucideIcon } from 'lucide-react'
import { Mitre } from '../components/icones'

export interface Illustration { icone: LucideIcon; photo?: string; /** Point de la photo à garder visible. */ cadrage?: string }

/** Icône et photo de chaque page. Les listes, le menu et les bandeaux de titre lisent ce tableau. */
const ILLUSTRATIONS: Record<string, Illustration> = {
  '/horaires': { icone: Clock3, photo: '/photos/messe.webp' },
  '/prier': { icone: HandHeart, photo: '/photos/bougie.webp' },
  '/prier/chapelet': { icone: Flower2, photo: '/photos/chapelet.webp' },
  '/prier/mur': { icone: HandHeart, photo: '/photos/priere.webp', cadrage: '50% 62%' },
  '/liturgie': { icone: BookOpenText, photo: '/photos/bible.webp' },
  '/decouvrir-la-foi': { icone: Compass, photo: '/photos/chemin.webp' },
  '/parcours': { icone: Footprints, photo: '/photos/chemin.webp' },
  '/catechese': { icone: GraduationCap, photo: '/photos/enfants.webp', cadrage: '50% 30%' },
  '/tv': { icone: PlayCircle, photo: '/photos/messe.webp' },
  '/homelies': { icone: Mic, photo: '/photos/homelie.webp', cadrage: '50% 40%' },
  '/paroisses': { icone: Church, photo: '/photos/basilique.webp' },
  '/groupes': { icone: Users, photo: '/photos/messe.webp', cadrage: '20% 60%' },
  '/annonces': { icone: CalendarDays, photo: '/photos/facade.webp' },
  '/demarches': { icone: FileText, photo: '/photos/bapteme.webp' },
  '/archidiocese': { icone: Landmark, photo: '/cathedrale.webp', cadrage: '50% 35%' },
  '/archeveque': { icone: Mitre, photo: '/photos/facade.webp' },
  '/eveques': { icone: Mitre, photo: '/photos/facade.webp' },
  '/cathedrale': { icone: Church, photo: '/photos/facade.webp' },
  '/histoire': { icone: Milestone, photo: '/cathedrale-carte-postale-1900.jpg' },
  '/contact': { icone: MapPin, photo: '/photos/facade.webp' },
  '/dons': { icone: HandCoins, photo: '/cathedrale.webp', cadrage: '50% 35%' },
  '/connexion': { icone: UserRound },
  '/recherche': { icone: Search },
  '/signaler': { icone: LifeBuoy },
  '/chartes': { icone: ShieldCheck },
  '/confidentialite': { icone: ShieldCheck },
  '/credits': { icone: Camera },
}

/** Celle de la page, sinon celle de sa section (/paroisses/sainte-anne → /paroisses). */
export function illustration(chemin: string): Illustration {
  let c = chemin.split(/[?#]/)[0]
  while (c.length > 1) {
    if (ILLUSTRATIONS[c]) return ILLUSTRATIONS[c]
    c = c.slice(0, c.lastIndexOf('/'))
  }
  return { icone: BookOpen }
}
