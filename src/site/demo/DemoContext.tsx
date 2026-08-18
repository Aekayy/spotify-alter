import { createContext, useContext, type ReactNode } from 'react'
import { useDemo } from './useDemo'

type Demo = ReturnType<typeof useDemo>

const Ctx = createContext<Demo | null>(null)

/**
 * One demo instance shared across the page, so a version card in the showcase
 * can load itself into the player further up rather than the two sections each
 * owning a separate AudioContext.
 */
export function DemoProvider({ children }: { children: ReactNode }) {
  const demo = useDemo()
  return <Ctx.Provider value={demo}>{children}</Ctx.Provider>
}

export function useDemoContext(): Demo {
  const v = useContext(Ctx)
  if (!v) throw new Error('useDemoContext must be used inside <DemoProvider>')
  return v
}
