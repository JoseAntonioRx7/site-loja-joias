import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { gsap, ScrollTrigger } from '../../animations/gsap'
import { buildFilmTimeline, CHAPTER_DURATIONS, CHAPTER_STARTS, createFilmState, TRANSITION, TRANSITION_START } from '../../animations/timelines/filmTimeline'
import { scrollToSelector, scrollToY } from '../../animations/smoothScroll'
import { filmChapters, filmHero, filmOutro } from '../../data/film'
import { detectQuality, forceFullMotion, hasWebGL } from '../../utils/device'
import { useInView, useMediaQuery, useReducedMotion } from '../../utils/hooks'
import { metalRef } from '../../state/metal'
import { FilmFallback } from './FilmFallback'
import { ErrorBoundary } from '../ui/ErrorBoundary'
import { MetalPicker } from '../ui/MetalPicker'
import type { FilmInput } from '../../three/scenes/FilmScene'

const FilmScene = lazy(() => import('../../three/scenes/FilmScene'))
const PORTRAIT_QUERY = '(max-width: 767px), (max-aspect-ratio: 4/5)'

/**
 * Abertura: hero 3D interativo + quatro capítulos guiados pelo scroll + passagem do escuro ao marfim.
 * O scroll alimenta uma timeline GSAP (ScrollTrigger + scrub) que anima um objeto de estado; a cena 3D
 * lê esse estado a cada frame. Mouse e arraste somam-se ao roteiro sem quebrá-lo.
 */
export function JewelFilm() {
  const reduced = useReducedMotion() && !forceFullMotion()
  const [webgl] = useState(() => hasWebGL())
  if (!webgl || reduced) return <FilmFallback reason={!webgl ? 'no-webgl' : 'reduced-motion'} />
  return (
    <ErrorBoundary fallback={<FilmFallback reason="error" />}>
      <JewelFilm3D />
    </ErrorBoundary>
  )
}

function setHeaderTone(tone: 'dark' | 'light') {
  document.documentElement.dataset.headerTone = tone
}

function JewelFilm3D() {
  // Celular ou tela em retrato (tablet em pé): enquadramento vertical, joia no alto e texto embaixo
  const isMobile = useMediaQuery(PORTRAIT_QUERY)
  const layout = isMobile ? 'mobile' : 'desktop'
  const [quality] = useState(detectQuality)
  const state = useMemo(() => createFilmState(layout), [layout])
  const section = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const hero = useRef<HTMLDivElement>(null)
  const outro = useRef<HTMLDivElement>(null)
  const panels = useRef<(HTMLDivElement | null)[]>([])
  const progressBar = useRef<HTMLSpanElement>(null)
  const input = useRef<FilmInput>({ px: 0, py: 0, yaw: 0, pitch: 0, dragging: false })
  const [ready, setReady] = useState(false)
  const [active, setActive] = useState(0)
  const [dragged, setDragged] = useState(false)
  const visible = useInView(section, '200px')

  useLayoutEffect(() => {
    const sec = section.current
    if (!sec || !hero.current) return
    const tl = buildFilmTimeline({ state, layout, hero: hero.current, panels: panels.current.filter(Boolean) as Element[], outro: outro.current })
    const total = tl.duration()
    setHeaderTone('dark')
    const st = ScrollTrigger.create({
      trigger: sec,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      animation: tl,
      onUpdate: (self) => {
        const t = self.progress * total
        let idx = 0
        CHAPTER_STARTS.forEach((s, i) => {
          if (t >= s + CHAPTER_DURATIONS[i] * 0.3) idx = i + 1
        })
        if (t >= TRANSITION_START + TRANSITION * 0.35) idx = 5
        setActive((prev) => (prev === idx ? prev : idx))
        setHeaderTone(t < TRANSITION_START + TRANSITION * 0.5 ? 'dark' : 'light')
        if (progressBar.current) progressBar.current.style.transform = `scaleY(${Math.min(1, t / TRANSITION_START)})`
      },
      onLeave: () => setHeaderTone('light'),
      onEnterBack: () => setHeaderTone('dark'),
    })
    return () => {
      st.kill()
      tl.kill()
      setHeaderTone('light')
    }
  }, [state, layout])

  // Entrada cinematográfica (independe do scroll)
  useEffect(() => {
    if (!ready) return
    const tw = gsap.to(state, { intro: 1, duration: 2.6, ease: 'power3.out', delay: 0.1 })
    return () => {
      tw.kill()
    }
  }, [ready, state])

  // Ponteiro: luz e perspectiva acompanham o mouse (somente mouse fino)
  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return
    const onMove = (e: PointerEvent) => {
      input.current.px = (e.clientX / window.innerWidth) * 2 - 1
      input.current.py = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  // Arraste para girar o anel. No toque, só o gesto horizontal gira (o vertical continua rolando a página).
  useEffect(() => {
    const el = stage.current
    if (!el) return
    let id = -1
    let sx = 0
    let sy = 0
    let lx = 0
    let ly = 0
    let mode: 'pending' | 'rotate' | 'none' = 'none'
    const down = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('a,button,input,select,textarea,label,fieldset')) return
      if (state.free < 0.5) return
      id = e.pointerId
      sx = lx = e.clientX
      sy = ly = e.clientY
      mode = e.pointerType === 'mouse' ? 'rotate' : 'pending'
      if (mode === 'rotate') {
        el.setPointerCapture(id)
        input.current.dragging = true
        el.classList.add('is-dragging')
      }
    }
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id || mode === 'none') return
      if (mode === 'pending') {
        const dx = Math.abs(e.clientX - sx)
        const dy = Math.abs(e.clientY - sy)
        if (dx + dy < 8) return
        if (dx > dy * 1.2) {
          mode = 'rotate'
          input.current.dragging = true
        } else {
          mode = 'none'
          return
        }
      }
      const k = 6 / Math.max(window.innerWidth, 600)
      input.current.yaw += (e.clientX - lx) * k
      if (e.pointerType === 'mouse') input.current.pitch = Math.max(-0.85, Math.min(0.55, input.current.pitch + (e.clientY - ly) * k * 0.7))
      lx = e.clientX
      ly = e.clientY
      setDragged(true)
    }
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      id = -1
      mode = 'none'
      input.current.dragging = false
      el.classList.remove('is-dragging')
    }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
    }
  }, [state])

  const goToChapter = (i: number) => {
    const sec = section.current
    if (!sec) return
    const st = ScrollTrigger.getAll().find((s) => s.trigger === sec)
    const tl = st?.animation
    if (!st || !tl) return
    const total = tl.duration()
    const t = i === 0 ? 0 : CHAPTER_STARTS[i - 1] + CHAPTER_DURATIONS[i - 1] * 0.62
    scrollToY(st.start + (st.end - st.start) * (t / total))
  }

  const last = filmChapters.length - 1

  return (
    <section ref={section} className={`film ${ready ? 'is-ready' : ''}`} aria-label="Apresentação 3D do Solitário Aurora">
      <div ref={stage} className={`film__stage ${active === 0 ? 'is-free' : ''}`}>
        <Suspense fallback={null}>
          <FilmScene state={state} quality={quality} active={visible} metal={metalRef} input={input} onReady={() => setReady(true)} />
        </Suspense>
        {!ready && (
          <div className="film__loading" role="status">
            <span className="film__loading-line" aria-hidden="true" />
            <span className="film__loading-text">Preparando a peça</span>
          </div>
        )}

        <div className="film__overlay">
          <div ref={hero} className="film__hero">
            <p className="film__collection film__in" style={{ '--d': '250ms' } as CSSProperties}>
              {filmHero.collection}
            </p>
            <h1 className="film__title">
              {filmHero.title.map((line, i) => (
                <span key={line} className="film__line">
                  {i > 0 && <span className="sr-only"> </span>}
                  <span className="film__in" style={{ '--d': `${420 + i * 140}ms` } as CSSProperties}>
                    {line}
                  </span>
                </span>
              ))}
            </h1>
            <div className="film__hero-foot film__in" style={{ '--d': '900ms' } as CSSProperties}>
              <p className="film__sub">{filmHero.subtitle}</p>
              <button type="button" className="btn btn--light" onClick={() => scrollToSelector('#colecao')}>
                {filmHero.cta}
              </button>
            </div>
          </div>

          {filmChapters.map((c, i) => (
            <div
              key={c.num}
              ref={(el) => {
                panels.current[i] = el
              }}
              className={`film__panel film__panel--${c.align} ${i === last ? 'film__panel--final' : ''}`}
              aria-hidden={active !== i + 1}
            >
              <p className="film__chapter">
                <span className="film__chapter-num">{c.num}</span>
                {c.title}
              </p>
              <h2 className={i === last ? 'film__final-title' : 'film__heading'}>{c.heading}</h2>
              {c.text && <p className="film__text">{c.text}</p>}
            </div>
          ))}

          <div ref={outro} className="film__outro" aria-hidden={active !== 5}>
            <h2 className="film__outro-title">{filmOutro.title}</h2>
            <p className="film__text">{filmOutro.text}</p>
          </div>

          <div className={`film__controls ${active === 0 || active === 4 ? '' : 'is-hidden'}`}>
            <MetalPicker label="Escolha o metal da peça" tone="dark" tabbable={active === 0 || active === 4} />
            <p className={`film__drag ${dragged || active !== 0 ? 'is-done' : ''}`} aria-hidden="true">
              <span className="film__drag-icon" />
              {filmHero.drag}
            </p>
          </div>

          <nav className={`film__rail ${active === 5 ? 'is-hidden' : ''}`} aria-label="Capítulos da apresentação">
            <span className="film__rail-track" aria-hidden="true">
              <span ref={progressBar} className="film__rail-fill" />
            </span>
            <ol>
              {filmChapters.map((c, i) => (
                <li key={c.num}>
                  <button
                    type="button"
                    className={`film__tick ${active === i + 1 ? 'is-active' : ''} ${active > i + 1 ? 'is-past' : ''}`}
                    onClick={() => goToChapter(i + 1)}
                    aria-current={active === i + 1 ? 'step' : undefined}
                  >
                    <span className="film__tick-num">{c.num}</span>
                    <span className="film__tick-label">{c.title}</span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>

          <div className={`film__scroll ${active > 0 ? 'is-hidden' : ''}`} aria-hidden="true">
            <span className="film__scroll-line" />
            <span>{filmHero.scroll}</span>
          </div>
        </div>
      </div>
    </section>
  )
}
