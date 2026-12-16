import { useSyncExternalStore } from 'react'
import type { MetalId } from '../data/metals'

/**
 * Liga escolhida pelo visitante (compartilhada entre o hero e as páginas de produto).
 * `metalRef` é lido a cada frame pela cena 3D, sem re-renderizar o React.
 */
let current: MetalId = 'yellow'
const listeners = new Set<() => void>()
export const metalRef: { current: MetalId } = { current }

export function setMetal(m: MetalId) {
  if (m === current) return
  current = m
  metalRef.current = m
  listeners.forEach((l) => l())
}

export function useMetalChoice(): MetalId {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => current,
  )
}
