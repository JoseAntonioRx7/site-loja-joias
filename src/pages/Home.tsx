import { useEffect, useRef, useState } from 'react'
import { JewelFilm } from '../components/film/JewelFilm'
import { AppointmentSection } from '../components/sections/Appointment'
import { formatPrice, requestAppointment } from '../components/sections/appointmentActions'
import { Img } from '../components/ui/Img'
import { Reveal } from '../components/ui/Reveal'
import { CATEGORIES, productBySlug, productImage, productsIn, type Product } from '../data/catalog'
import { intro, newCollection, PROCESS, SERVICES, story } from '../data/editorial'
import { METAL_INFO as METALS } from '../data/metals'
import { linkProps } from '../router'

export function Home() {
  return (
    <>
      <JewelFilm />
      <IntroSection />
      <CategoriesSection />
      <CollectionSection />
      <ServicesSection />
      <ProcessSection />
      <NewCollectionSection />
      <StorySection />
      <AppointmentSection />
    </>
  )
}

/* ------------------------------------------------------------------ Crafted with purpose */

function IntroSection() {
  return (
    <section id="conteudo" className="section intro" aria-labelledby="intro-title" tabIndex={-1}>
      <div className="container intro__grid">
        <Reveal className="intro__text">
          <h2 id="intro-title" className="display display--xl">
            {intro.title}
          </h2>
          {intro.text.map((t) => (
            <p key={t} className="lead">
              {t}
            </p>
          ))}
          <a {...linkProps('/colecao')} className="link-line">
            {intro.cta}
          </a>
        </Reveal>
        <Reveal className="intro__media" delay={120}>
          <Img src={intro.image.src} widths={[800, 1600]} sizes="(max-width: 900px) 100vw, 55vw" alt={intro.image.alt} width={1774} height={887} />
        </Reveal>
        <Reveal className="intro__detail" delay={220}>
          <Img src={productImage('aurora', 'detail')} alt="Detalhe das garras e da pedra do Solitário Aurora" width={1000} height={1250} />
          <p className="caption">Solitário Aurora, detalhe das garras. Imagem gerada a partir do modelo 3D.</p>
        </Reveal>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ Categorias */

function CategoriesSection() {
  return (
    <section id="categorias" className="section categories" aria-labelledby="categories-title">
      <div className="container">
        <Reveal className="section-head">
          <h2 id="categories-title" className="display display--lg">
            Collection categories.
          </h2>
          <p className="lead">Cinco famílias de peças, do anel ao bracelete.</p>
        </Reveal>
      </div>
      <ul className="categories__row">
        {CATEGORIES.map((c, i) => {
          const cover = productBySlug(c.cover)!
          return (
            <li key={c.id} className={`categories__item categories__item--${i}`}>
              <a {...linkProps(`/colecao/${c.id}`)} className="cat-card">
                <span className="cat-card__media">
                  <Img src={productImage(cover.slug, 'hero', cover.defaultMetal)} alt="" width={1000} height={1250} />
                </span>
                <span className="cat-card__name">{c.name}</span>
                <span className="cat-card__meta">
                  {c.title} · {productsIn(c.id).length} {productsIn(c.id).length === 1 ? 'peça' : 'peças'}
                </span>
              </a>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/* ------------------------------------------------------------------ A coleção */

const FEATURED = ['aurora', 'linha', 'orbe', 'ponto-de-luz', 'rio', 'arco']

export function ProductFacts({ p }: { p: Product }) {
  return (
    <dl className="facts">
      <div>
        <dt>Material</dt>
        <dd>Ouro 18k · {p.metals.map((m) => METALS[m].short.toLowerCase()).join(', ')}</dd>
      </div>
      {p.stone && (
        <div>
          <dt>Pedra</dt>
          <dd>{p.stone}</dd>
        </div>
      )}
      <div>
        <dt>Preço</dt>
        <dd>
          {formatPrice(p.price)} <span className="facts__note">ilustrativo</span>
        </dd>
      </div>
    </dl>
  )
}

function CollectionSection() {
  const [feature, ...rest] = FEATURED.map((s) => productBySlug(s)!)
  return (
    <section id="colecao" className="section collection" aria-labelledby="collection-title">
      <div className="container">
        <Reveal className="section-head section-head--split">
          <h2 id="collection-title" className="display display--lg">
            The collection.
          </h2>
          <a {...linkProps('/colecao')} className="link-line">
            Ver todas as joias
          </a>
        </Reveal>

        <article className="feature">
          <Reveal className="feature__media">
            <a {...linkProps(`/joia/${feature.slug}`)} tabIndex={-1} aria-hidden="true">
              <Img src={productImage(feature.slug, 'hero', feature.defaultMetal)} alt="" width={1000} height={1250} />
            </a>
          </Reveal>
          <Reveal className="feature__body" delay={120}>
            <h3 className="display display--md">{feature.name}</h3>
            <p className="lead">{feature.description}</p>
            <ProductFacts p={feature} />
            <div className="feature__actions">
              <a {...linkProps(`/joia/${feature.slug}`)} className="btn btn--dark">
                Ver a joia
              </a>
              <button type="button" className="btn btn--ghost" onClick={() => requestAppointment({ interest: feature.name, message: `Gostaria de conhecer o ${feature.name}.` })}>
                Agendar para ver de perto
              </button>
            </div>
          </Reveal>
        </article>

        <ul className="collection__list">
          {rest.map((p, i) => (
            <li key={p.slug} className={`collection__item collection__item--${i % 2 ? 'b' : 'a'}`}>
              <Reveal delay={(i % 2) * 120}>
                <a {...linkProps(`/joia/${p.slug}`)} className="product-card">
                  <span className="product-card__media">
                    <Img src={productImage(p.slug, 'hero', p.defaultMetal)} alt="" width={1000} height={1250} />
                    <Img className="product-card__alt" src={productImage(p.slug, 'top')} alt="" width={1000} height={1250} />
                  </span>
                  <span className="product-card__name">{p.name}</span>
                  <span className="product-card__tag">{p.tagline}</span>
                  <span className="product-card__price">
                    {formatPrice(p.price)} <span className="facts__note">ilustrativo</span>
                  </span>
                </a>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ Serviços */

function ServicesSection() {
  return (
    <section id="servicos" className="section services" aria-labelledby="services-title">
      <div className="container">
        <Reveal className="section-head">
          <h2 id="services-title" className="display display--lg">
            Signature services.
          </h2>
          <p className="lead">Atendimento que continua depois da compra.</p>
        </Reveal>
        <ol className="services__list">
          {SERVICES.map((s) => (
            <li key={s.num} className="service">
              <span className="service__num">{s.num}</span>
              <h3 className="service__title">
                {s.title}
                <span className="service__name">{s.name}</span>
              </h3>
              <p className="service__text">{s.text}</p>
              <button type="button" className="service__action" onClick={() => requestAppointment({ interest: s.title })}>
                Agendar<span className="sr-only"> {s.name}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ Built with purpose */

function ProcessSection() {
  const [active, setActive] = useState(0)
  const items = useRef<(HTMLLIElement | null)[]>([])
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index))
        })
      },
      { rootMargin: '-45% 0px -45% 0px' },
    )
    items.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [])
  return (
    <section id="feito-a-mao" className="section process" aria-labelledby="process-title">
      <div className="container process__grid">
        <div className="process__aside">
          <h2 id="process-title" className="display display--lg">
            Built with purpose.
            <br />
            Made to last.
          </h2>
          <ol className="process__index" aria-label="Etapas">
            {PROCESS.map((s, i) => (
              <li key={s.num} className={active === i ? 'is-active' : ''} aria-current={active === i ? 'step' : undefined}>
                <span>{s.num}</span> {s.title}
              </li>
            ))}
          </ol>
        </div>
        <ol className="process__steps">
          {PROCESS.map((s, i) => (
            <li
              key={s.num}
              ref={(el) => {
                items.current[i] = el
              }}
              data-index={i}
              className="process__step"
            >
              <div className="process__media">
                <Img
                  src={s.image.src}
                  widths={s.image.src.includes('/editorial-') ? [800, 1600] : undefined}
                  sizes="(max-width: 900px) 100vw, 55vw"
                  alt={s.image.alt}
                  width={1200}
                  height={900}
                />
              </div>
              <h3 className="process__title">
                <span className="process__num">{s.num}</span>
                {s.title}
              </h3>
              <p className="process__text">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ Nova coleção */

function NewCollectionSection() {
  const items = newCollection.products.map((s) => productBySlug(s)!)
  return (
    <section id="nova-colecao" className="section newcol" aria-labelledby="newcol-title">
      <div className="newcol__hero">
        <Img src={productImage('orbe', 'dark')} alt="Pingente Orbe com safira azul em aro de ouro, sobre fundo preto" width={1600} height={900} />
        <Reveal className="newcol__text">
          <h2 id="newcol-title" className="display display--xl">
            {newCollection.title}
          </h2>
          <p className="lead">{newCollection.text}</p>
        </Reveal>
      </div>
      <div className="container newcol__items">
        {items.map((p) => (
          <Reveal key={p.slug} className="newcol__item">
            <a {...linkProps(`/joia/${p.slug}`)} className="mini-card">
              <Img src={productImage(p.slug, 'detail')} alt="" width={1000} height={1250} />
              <span>
                <span className="mini-card__name">{p.name}</span>
                <span className="mini-card__tag">{p.tagline}</span>
              </span>
            </a>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ Nossa história */

function StorySection() {
  return (
    <section id="historia" className="section story" aria-labelledby="story-title">
      <div className="container story__grid">
        <Reveal className="story__media">
          <Img src={story.image.src} widths={[800, 1600]} sizes="(max-width: 900px) 100vw, 40vw" alt={story.image.alt} width={1600} height={1600} />
        </Reveal>
        <Reveal className="story__text" delay={120}>
          <h2 id="story-title" className="display display--xl">
            {story.title}
          </h2>
          {story.text.map((t, i) => (
            <p key={t} className={i === story.text.length - 1 ? 'caption' : 'lead'}>
              {t}
            </p>
          ))}
        </Reveal>
      </div>
    </section>
  )
}

