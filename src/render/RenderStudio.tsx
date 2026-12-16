import { lazy, Suspense, useEffect, useMemo, useRef } from 'react'
import { buildFilmTimeline, CHAPTER_DURATIONS, CHAPTER_STARTS, createFilmState, FILM_LENGTH } from '../animations/timelines/filmTimeline'
import { metalRef } from '../state/metal'
import type { FilmInput } from '../three/scenes/FilmScene'
import type { PieceId } from '../three/jewelry/pieces'
import type { MetalId } from '../three/jewelry/metals'
import type { GemKind } from '../three/jewelry/gemMaterial'
import type { ViewAngle } from '../three/scenes/ProductScene'

const ProductScene = lazy(() => import('../three/scenes/ProductScene'))
const FilmScene = lazy(() => import('../three/scenes/FilmScene'))

declare global {
  interface Window {
    __renderReady?: boolean
  }
}

/**
 * Estúdio de captura (usado por scripts/capture-posters.mjs).
 * ?render=piece&piece=solitaire&metal=yellow&angle=hero&tone=ivory
 * ?render=film&frame=0..5        (0 = hero, 1..4 = capítulos, 5 = fim da transição)
 */
export default function RenderStudio() {
  const q = new URLSearchParams(window.location.search)
  useEffect(() => {
    document.documentElement.classList.add('is-render')
    const id = window.setTimeout(() => (window.__renderReady = true), Number(q.get('wait') ?? 2500))
    return () => window.clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <div className="render-studio">
      <Suspense fallback={null}>
        {q.get('render') === 'film' ? (
          <FilmFrame frame={Number(q.get('frame') ?? 0)} layout={q.get('layout') === 'mobile' ? 'mobile' : 'desktop'} />
        ) : (
        <ProductScene
          piece={(q.get('piece') ?? 'solitaire') as PieceId}
          metal={(q.get('metal') ?? 'yellow') as MetalId}
          gem={(q.get('gem') ?? undefined) as GemKind | undefined}
          angle={(q.get('angle') ?? 'hero') as ViewAngle}
          tone={q.get('tone') === 'dark' ? 'dark' : 'ivory'}
          quality={q.get('quality') === 'low' ? 'low' : 'high'}
          interactive={false}
          wire={q.has('wire')}
          capture
        />
        )}
      </Suspense>
    </div>
  )
}

function FilmFrame({ frame, layout }: { frame: number; layout: 'desktop' | 'mobile' }) {
  const input = useRef<FilmInput>({ px: 0, py: 0, yaw: 0, pitch: 0, dragging: false })
  const state = useMemo(() => {
    const s = createFilmState(layout)
    const tl = buildFilmTimeline({ state: s, layout, hero: document.createElement('div'), panels: Array.from({ length: 4 }, () => document.createElement('div')), outro: null })
    const time = frame === 0 ? 0 : frame === 5 ? FILM_LENGTH : CHAPTER_STARTS[frame - 1] + CHAPTER_DURATIONS[frame - 1] * 0.62
    tl.seek(time, false)
    tl.kill()
    s.intro = 1
    return s
  }, [frame, layout])
  return <FilmScene state={state} quality="high" active metal={metalRef} input={input} />
}
