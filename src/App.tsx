import { lazy, Suspense, useEffect } from 'react'
import { Header } from './components/layout/Header'
import { Footer } from './components/layout/Footer'
import { startSmoothScroll, stopSmoothScroll, scrollToSelector, scrollToY } from './animations/smoothScroll'
import { ScrollTrigger } from './animations/gsap'
import { useReducedMotion } from './utils/hooks'
import { forceFullMotion } from './utils/device'
import { site } from './config/site'
import { useRoute } from './router'
import { Home } from './pages/Home'

const Catalog = lazy(() => import('./pages/Catalog'))
const ProductPage = lazy(() => import('./pages/ProductPage'))
const Policies = lazy(() => import('./pages/Policies'))
const NotFound = lazy(() => import('./pages/NotFound'))

export default function App() {
  const reduced = useReducedMotion() && !forceFullMotion()
  const route = useRoute()

  useEffect(() => {
    if (reduced) return
    startSmoothScroll()
    const refresh = () => ScrollTrigger.refresh()
    document.fonts?.ready.then(refresh)
    window.addEventListener('load', refresh)
    return () => {
      window.removeEventListener('load', refresh)
      stopSmoothScroll()
    }
  }, [reduced])

  // Troca de página: topo (ou âncora), tom do cabeçalho e recálculo dos gatilhos de scroll
  const key = route.name === 'product' ? `p:${route.slug}` : route.name === 'catalog' ? `c:${route.category ?? ''}` : route.name
  useEffect(() => {
    if (route.name !== 'home') document.documentElement.dataset.headerTone = 'light'
    const hash = route.name === 'home' ? route.hash : undefined
    const id = window.setTimeout(() => {
      if (hash) scrollToSelector(`#${hash}`)
      else scrollToY(0, true)
      ScrollTrigger.refresh()
    }, 60)
    return () => window.clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, route.name === 'home' ? route.hash : ''])

  useEffect(() => {
    const titles: Record<string, string> = {
      catalog: 'Coleção',
      product: 'Joia',
      policies: 'Políticas',
      notfound: 'Página não encontrada',
    }
    const base = `${site.brand} ${site.descriptor} — Website modelo`
    document.title = route.name === 'home' ? `${site.brand} ${site.descriptor} — The art of precious · Website modelo` : `${titles[route.name]} · ${base}`
  }, [route.name])

  return (
    <>
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>
      <Header />
      <main id="top">
        {route.name === 'home' && <Home />}
        <Suspense fallback={<div className="page-loading" role="status">Carregando…</div>}>
          {route.name === 'catalog' && <Catalog category={route.category} />}
          {route.name === 'product' && <ProductPage slug={route.slug} />}
          {route.name === 'policies' && <Policies />}
          {route.name === 'notfound' && <NotFound />}
        </Suspense>
      </main>
      <Footer />
    </>
  )
}
