import Svg, { Circle, G, Path } from 'react-native-svg'

/**
 * Façade de la cathédrale Sacré-Cœur de Brazzaville, au trait : flèche à
 * degrés, pignon et son disque « Dieu est amour », galerie d'arcades, deux
 * tours ajourées, trois portails. Seule la moitié droite est décrite ;
 * l'autre est son reflet.
 */

/** Arc brisé : pieds en x1/x2 à la hauteur « bas », naissance « ns », pointe « p ». */
function ogive(x1: number, x2: number, bas: number, ns: number, p: number) {
  const c = (x1 + x2) / 2
  const h = p + (ns - p) * 0.3
  return `M${x1} ${bas}V${ns}Q${x1} ${h} ${c} ${p}Q${x2} ${h} ${x2} ${ns}V${bas}`
}

const FORT = [
  // Flèche à degrés, puis pignon
  'M0 36H4V54H7V74H10V96H13V116H18V124L80 160',
  // Tour : garde-corps, corniche, corps
  'M76 92V84H143V92Z M80 92V290 M139 92V290 M80 168H139',
  // Portails et sol
  ogive(29, 67, 290, 236, 206),
  ogive(89, 130, 290, 222, 182),
  'M20 290V234Q20 211 0 199', // demi-portail central
  'M0 290H156 M0 296H162',
].join(' ')

const FIN = [
  // Garde-corps de la tour
  ...Array.from({ length: 9 }, (_, i) => `M${82 + i * 7} 84V92`),
  // Galerie d'arcades
  'M7 192V178Q7 172 0 167',
  ...[7, 21, 35, 49, 63].map(x => ogive(x, x + 14, 192, 178, 167)),
  'M0 192H80',
  // Porte et piédroits
  'M13 290V240H0 M24 290V238 M20 238H29',
  // Panneau ajouré de la tour
  'M94 101H125V161H94Z',
  ...[0, 1, 2, 3, 4].flatMap(l => [0, 1, 2].map(c => ogive(97.5 + c * 9, 104.5 + c * 9, 111 + l * 11, 108 + l * 11, 104 + l * 11) + 'Z')),
  // Statue dans la niche
  'M102 290V262H117V290 M105 262V246Q105 240 109.5 240Q114 240 114 246V262',
  ogive(94, 125, 290, 225, 190),
].join(' ')

export const FACADE = { largeur: 340, hauteur: 300 } as const

export function Facade({ largeur, couleur }: { largeur: number; couleur: string }) {
  const moitie = (
    <>
      <Path d={FIN} stroke={couleur} strokeWidth={0.8} strokeOpacity={0.55} fill="none" strokeLinejoin="round" />
      <Path d={FORT} stroke={couleur} strokeWidth={1.7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  )
  return (
    <Svg width={largeur} height={(largeur * FACADE.hauteur) / FACADE.largeur} viewBox="-170 0 340 300">
      {moitie}
      <G transform="scale(-1,1)">{moitie}</G>
      <Circle cx={0} cy={144} r={11} stroke={couleur} strokeWidth={1.5} fill="none" />
      <Circle cx={0} cy={144} r={7.5} stroke={couleur} strokeWidth={0.7} strokeOpacity={0.6} fill="none" />
    </Svg>
  )
}
