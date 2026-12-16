import { useSyncExternalStore } from 'react'

/**
 * Roteador mínimo (History API) — sem dependência extra.
 * Rotas: /  ·  /colecao  ·  /colecao/:categoria  ·  /joia/:slug  ·  /politicas
 * Em hospedagem estática, configure o fallback para index.html (public/_redirects e 404.html já incluídos).
 */

export type Route =
  | { name: 'home'; hash?: string }
  | { name: 'catalog'; category?: string }
  | { name: 'product'; slug: string }
  | { name: 'policies' }
  | { name: 'notfound' }

export function parse(path: string, hash = ''): Route {
  const parts = path.replace(/\/+$/, '').split('/').filter(Boolean).map(decodeURIComponent)
  if (parts.length === 0) return { name: 'home', hash: hash.replace('#', '') || undefined }
  if (parts[0] === 'colecao') return { name: 'catalog', category: parts[1] }
  if (parts[0] === 'joia' && parts[1]) return { name: 'product', slug: parts[1] }
  if (parts[0] === 'politicas') return { name: 'policies' }
  return { name: 'notfound' }
}

const listeners = new Set<() => void>()
let snapshot = `${location.pathname}${location.hash}`
const emit = () => {
  snapshot = `${location.pathname}${location.hash}`
  listeners.forEach((l) => l())
}
window.addEventListener('popstate', emit)

export function navigate(to: string, opts: { replace?: boolean } = {}) {
  const url = new URL(to, location.origin)
  if (url.pathname === location.pathname && url.hash === location.hash) return
  if (opts.replace) history.replaceState(null, '', url.pathname + url.search + url.hash)
  else history.pushState(null, '', url.pathname + url.search + url.hash)
  emit()
}

export function useRoute(): Route {
  const key = useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => snapshot,
  )
  const [path, hash = ''] = key.split('#')
  return parse(path, hash ? `#${hash}` : '')
}

/** Props para um <a> interno: mantém o link real (abrir em nova aba funciona) e navega sem recarregar. */
export function linkProps(to: string, onNavigate?: () => void) {
  return {
    href: to,
    onClick: (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      e.preventDefault()
      onNavigate?.()
      navigate(to)
    },
  }
}
