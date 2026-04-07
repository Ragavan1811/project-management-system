import type { ReactNode } from 'react'
import { TopBar } from './TopBar'
import { SubBar } from './SubBar'
import { BottomNav } from './BottomNav'

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="app">
      <TopBar />
      <SubBar />
      <div className="app__main">{children}</div>
      <BottomNav />
    </div>
  )
}
