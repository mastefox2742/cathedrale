import { Suspense, type ReactNode } from 'react'

export default function ImprimableLayout({ children }: { children: ReactNode }) {
  return <div className="imprimable"><Suspense fallback={null}>{children}</Suspense></div>
}
