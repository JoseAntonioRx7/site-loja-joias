import { useEffect, useState } from 'react'
import { site } from '../../config/site'
import { linkProps, useRoute } from '../../router'

const NAV = [
  { label: 'Coleção', to: '/colecao' },
  { label: 'Categorias', to: '/#categorias' },
  { label: 'Serviços', to: '/#servicos' },
  { label: 'Nossa história', to: '/#historia' },
]

export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`wordmark ${className}`}>
      <span className="wordmark__name">{site.brand}</span>
      <span className="wordmark__desc">{site.descriptor}</span>
    </span>
  )
}

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const route = useRoute()
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])
  useEffect(() => setOpen(false), [route])

  const close = () => setOpen(false)
  const current = (to: string) => (to === '/colecao' && route.name === 'catalog' ? 'page' : undefined)

  return (
    <header className={`header ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''}`}>
      <nav className="header__nav" aria-label="Principal">
        <ul>
          {NAV.map((item) => (
            <li key={item.to}>
              <a {...linkProps(item.to, close)} aria-current={current(item.to)}>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <a {...linkProps('/')} className="header__brand" aria-label={`${site.brand} ${site.descriptor} — início`}>
        <Wordmark />
      </a>
      <a {...linkProps('/#atendimento', close)} className="header__cta">
        Agendar atendimento
      </a>
      <button type="button" className="header__menu" aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen((o) => !o)}>
        <span className="sr-only">{open ? 'Fechar menu' : 'Abrir menu'}</span>
        <span className="header__menu-line" aria-hidden="true" />
        <span className="header__menu-line" aria-hidden="true" />
      </button>
      <div id="mobile-nav" className="header__drawer" hidden={!open}>
        <ul>
          {[...NAV, { label: 'Agendar atendimento', to: '/#atendimento' }].map((item) => (
            <li key={item.to}>
              <a {...linkProps(item.to, close)}>{item.label}</a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  )
}
