import { createLucideIcon } from 'lucide-react'

/** Symboles absents de lucide (sa « Cross » est une croix médicale), dessinés dans le même trait. */
export const Croix = createLucideIcon('Croix', [
  ['path', { d: 'M12 2v20', key: 'a' }],
  ['path', { d: 'M6 8h12', key: 'b' }],
])

export const Mitre = createLucideIcon('Mitre', [
  ['path', { d: 'M5 20c-1-6 1-12 7-17 6 5 8 11 7 17z', key: 'a' }],
  ['path', { d: 'M5 16h14', key: 'b' }],
  ['path', { d: 'M12 7v6', key: 'c' }],
  ['path', { d: 'M10 9h4', key: 'd' }],
])
