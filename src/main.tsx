import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/bodoni-moda'
import '@fontsource-variable/manrope'
import './styles/tokens.css'
import './styles/base.css'
import './styles/film.css'
import './styles/sections.css'
import RenderStudio from './render/RenderStudio'

const App = lazy(() => import('./App'))

// ?render=… abre o estúdio de captura usado por scripts/capture-posters.mjs
const isRender = new URLSearchParams(window.location.search).has('render')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isRender ? (
      <RenderStudio />
    ) : (
      <Suspense fallback={null}>
        <App />
      </Suspense>
    )}
  </StrictMode>,
)
