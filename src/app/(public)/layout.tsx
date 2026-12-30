import { Suspense, type ReactNode } from 'react'
import { Cadre } from '../../components/layout/Cadre'
import { Chargement } from '../../components/Page'

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <Cadre>
      <Suspense fallback={<div className="cadre page-corps"><Chargement /></div>}>{children}</Suspense>
    </Cadre>
  )
}
