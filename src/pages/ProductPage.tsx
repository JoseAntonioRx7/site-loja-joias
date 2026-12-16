import { lazy, Suspense, useEffect, useId, useRef, useState } from 'react'
import { formatPrice, requestAppointment } from '../components/sections/appointmentActions'
import { ErrorBoundary } from '../components/ui/ErrorBoundary'
import { Img } from '../components/ui/Img'
import { MetalPicker } from '../components/ui/MetalPicker'
import { AVAILABILITY, CARE, categoryById, PRODUCTS, productBySlug, productImage, SIZE_OPTIONS, type Product } from '../data/catalog'
import { METAL_INFO as METALS, type MetalId } from '../data/metals'
import { detectQuality, forceFullMotion, hasWebGL } from '../utils/device'
import { useInView, useReducedMotion } from '../utils/hooks'
import { linkProps } from '../router'
import NotFound from './NotFound'

const ProductScene = lazy(() => import('../three/scenes/ProductScene'))

type View = '3d' | 'hero' | 'top' | 'detail' | 'dark'

const VIEW_LABEL: Record<View, string> = {
  '3d': 'Em 3D',
  hero: 'Três quartos',
  top: 'Vista superior',
  detail: 'Detalhe',
  dark: 'Fundo escuro',
}

export default function ProductPage({ slug }: { slug: string }) {
  const p = productBySlug(slug)
  if (!p) return <NotFound />
  return <Product key={p.slug} p={p} />
}

function Product({ p }: { p: Product }) {
  const [metal, setMetal] = useState<MetalId>(p.defaultMetal)
  const sizes = SIZE_OPTIONS[p.sizes]
  const [size, setSize] = useState('')
  const [sizeError, setSizeError] = useState(false)
  const uid = useId()
  const cat = categoryById(p.category)!

  useEffect(() => {
    document.title = `${p.name} · ${document.title.split(' · ').slice(-1)[0]}`
  }, [p.name])

  const summary = () => [p.name, METALS[metal].label, size && `${sizes.label.toLowerCase()} ${size}`].filter(Boolean).join(', ')

  const reserve = () => {
    if (sizes.values.length && !size) {
      setSizeError(true)
      document.getElementById(`${uid}-size`)?.focus()
      return
    }
    requestAppointment({ interest: p.name, message: `Gostaria de reservar: ${summary()}.` })
  }

  const related = [...PRODUCTS.filter((o) => o.category === p.category && o.slug !== p.slug), ...PRODUCTS.filter((o) => o.category !== p.category)].slice(0, 3)

  return (
    <div className="page product">
      <div className="container">
        <nav className="crumbs" aria-label="Você está em">
          <a {...linkProps('/')}>Início</a>
          <span aria-hidden="true">/</span>
          <a {...linkProps('/colecao')}>Coleção</a>
          <span aria-hidden="true">/</span>
          <a {...linkProps(`/colecao/${cat.id}`)}>{cat.name}</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{p.name}</span>
        </nav>
      </div>

      <div className="container product__grid">
        <Gallery p={p} metal={metal} />

        <div className="product__info">
          <h1 className="display display--lg">{p.name}</h1>
          <p className="product__tag">{p.tagline}</p>
          <p className="product__price">
            {formatPrice(p.price)} <span className="facts__note">preço ilustrativo</span>
          </p>
          <p className="lead">{p.description}</p>

          <div className="product__option">
            <p className="product__option-label">Metal</p>
            <MetalPicker label={`Metal do ${p.name}`} options={p.metals} value={metal} onChange={setMetal} />
          </div>

          {sizes.values.length > 0 && (
            <fieldset className="product__option" aria-describedby={`${uid}-size-help`}>
              <legend className="product__option-label">{sizes.label}</legend>
              <div className="sizes" role="radiogroup" aria-label={sizes.label} id={`${uid}-size`} tabIndex={-1}>
                {sizes.values.map((v) => (
                  <label key={v} className={`sizes__opt ${size === v ? 'is-active' : ''}`}>
                    <input
                      type="radio"
                      name={`${uid}-size`}
                      value={v}
                      checked={size === v}
                      onChange={() => {
                        setSize(v)
                        setSizeError(false)
                      }}
                    />
                    {v}
                  </label>
                ))}
              </div>
              <p id={`${uid}-size-help`} className={sizeError ? 'field__error' : 'caption'}>
                {sizeError ? `Escolha ${sizes.label === 'Aro' ? 'o aro' : 'o comprimento'} para reservar.` : sizes.help}
              </p>
            </fieldset>
          )}

          <p className="product__availability">{AVAILABILITY[p.availability]}</p>

          <div className="product__actions">
            <button type="button" className="btn btn--dark" onClick={reserve}>
              Reservar esta joia
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => requestAppointment({ interest: p.name, message: `Gostaria de ver de perto: ${summary()}.` })}>
              Agendar para ver de perto
            </button>
          </div>
          <p className="caption">Não há pagamento on-line: a reserva abre o formulário de atendimento com a peça já preenchida.</p>

          {p.highValue && (
            <aside className="private" aria-labelledby={`${uid}-private`}>
              <h2 id={`${uid}-private`} className="private__title">
                Consulta privada
              </h2>
              <p>Para peças deste valor, uma consultora apresenta a joia com hora marcada, na joalheria ou por vídeo, e acompanha a escolha do aro e do metal.</p>
              <button type="button" className="link-line" onClick={() => requestAppointment({ interest: 'Private viewing', message: `Consulta privada: ${summary()}.` })}>
                Solicitar consulta privada
              </button>
            </aside>
          )}

          <details className="spec" open>
            <summary>Especificações</summary>
            <dl className="spec__list">
              <div>
                <dt>Categoria</dt>
                <dd>{cat.name}</dd>
              </div>
              <div>
                <dt>Material</dt>
                <dd>{METALS[metal].label}</dd>
              </div>
              {p.stone && (
                <div>
                  <dt>Pedra</dt>
                  <dd>{p.stone}</dd>
                </div>
              )}
              {p.cut && (
                <div>
                  <dt>Lapidação</dt>
                  <dd>{p.cut}</dd>
                </div>
              )}
              <div>
                <dt>Dimensões</dt>
                <dd>{p.dimensions}</dd>
              </div>
              {p.weight && (
                <div>
                  <dt>Peso</dt>
                  <dd>{p.weight}</dd>
                </div>
              )}
              {sizes.values.length > 0 && (
                <div>
                  <dt>{sizes.label}</dt>
                  <dd>
                    {sizes.values[0]} a {sizes.values[sizes.values.length - 1]}
                  </dd>
                </div>
              )}
            </dl>
            <p className="caption">Especificações ilustrativas do modelo 3D. Peso informado somente quando a joalheria cadastrar a peça real.</p>
          </details>
          <details className="spec">
            <summary>Cuidados</summary>
            <ul className="spec__care">
              {CARE.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </details>
        </div>
      </div>

      <section className="container related" aria-labelledby={`${uid}-related`}>
        <h2 id={`${uid}-related`} className="display display--md">
          Combina com
        </h2>
        <ul className="related__list">
          {related.map((r) => (
            <li key={r.slug}>
              <a {...linkProps(`/joia/${r.slug}`)} className="product-card">
                <span className="product-card__media">
                  <Img src={productImage(r.slug, 'hero', r.defaultMetal)} alt="" width={1000} height={1250} />
                </span>
                <span className="product-card__name">{r.name}</span>
                <span className="product-card__price">
                  {formatPrice(r.price)} <span className="facts__note">ilustrativo</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

function Gallery({ p, metal }: { p: Product; metal: MetalId }) {
  const reduced = useReducedMotion() && !forceFullMotion()
  const [webgl] = useState(() => hasWebGL())
  const can3d = webgl
  const [view, setView] = useState<View>(can3d && !reduced ? '3d' : 'hero')
  const stage = useRef<HTMLDivElement>(null)
  const visible = useInView(stage, '100px')
  const [quality] = useState(detectQuality)
  const views: View[] = [...(can3d ? (['3d'] as View[]) : []), 'hero', 'top', 'detail', 'dark']
  const alt = (v: View) =>
    v === 'hero'
      ? `${p.name} em ${METALS[metal].label.toLowerCase()}, vista em três quartos sobre fundo marfim`
      : v === 'top'
        ? `${p.name} visto de cima`
        : v === 'detail'
          ? `Detalhe do ${p.name}`
          : `${p.name} sobre fundo preto`

  return (
    <div className="gallery">
      <div ref={stage} className={`gallery__stage gallery__stage--${view}`}>
        {view === '3d' ? (
          <ErrorBoundary fallback={<Img src={productImage(p.slug, 'hero', metal)} alt={alt('hero')} width={1000} height={1250} eager />}>
            <Suspense fallback={<Img src={productImage(p.slug, 'hero', metal)} alt="" width={1000} height={1250} eager />}>
              <ProductScene piece={p.piece} metal={metal} gem={p.gem} tone="ivory" quality={quality} active={visible} className="gallery__canvas" />
            </Suspense>
            <p className="gallery__hint" aria-hidden="true">
              Arraste para girar a joia
            </p>
          </ErrorBoundary>
        ) : (
          <Img key={`${view}-${metal}`} src={productImage(p.slug, view, metal)} alt={alt(view)} width={1000} height={1250} eager />
        )}
      </div>
      <ul className="gallery__thumbs" aria-label="Imagens da joia">
        {views.map((v) => (
          <li key={v}>
            <button type="button" className={`gallery__thumb ${view === v ? 'is-active' : ''}`} aria-pressed={view === v} onClick={() => setView(v)}>
              {v === '3d' ? (
                <span className="gallery__thumb-3d" aria-hidden="true">
                  3D
                </span>
              ) : (
                <Img src={productImage(p.slug, v, metal)} alt="" width={200} height={250} />
              )}
              <span className="sr-only">{VIEW_LABEL[v]}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
