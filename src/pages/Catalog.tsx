import { formatPrice } from '../components/sections/appointmentActions'
import { Img } from '../components/ui/Img'
import { Reveal } from '../components/ui/Reveal'
import { CATEGORIES, categoryById, PRODUCTS, productImage, productsIn, type CategoryId } from '../data/catalog'
import { linkProps } from '../router'
import NotFound from './NotFound'

/** /colecao e /colecao/:categoria */
export default function Catalog({ category }: { category?: string }) {
  const cat = category ? categoryById(category) : undefined
  if (category && !cat) return <NotFound />
  const items = cat ? productsIn(cat.id as CategoryId) : PRODUCTS

  return (
    <div className="page catalog">
      <header className="page-head container">
        <nav className="crumbs" aria-label="Você está em">
          <a {...linkProps('/')}>Início</a>
          <span aria-hidden="true">/</span>
          {cat ? <a {...linkProps('/colecao')}>Coleção</a> : <span aria-current="page">Coleção</span>}
          {cat && (
            <>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{cat.name}</span>
            </>
          )}
        </nav>
        <h1 className="display display--xl">{cat ? `${cat.title}.` : 'The collection.'}</h1>
        <p className="lead">{cat ? cat.blurb : 'Sete joias em ouro 18k, todas modeladas em 3D. Gire cada uma na página da peça.'}</p>
      </header>

      <div className="container">
        <nav className="filters" aria-label="Categorias">
          <a {...linkProps('/colecao')} className={`filter ${!cat ? 'is-active' : ''}`} aria-current={!cat ? 'page' : undefined}>
            Todas <span className="filter__count">{PRODUCTS.length}</span>
          </a>
          {CATEGORIES.map((c) => (
            <a key={c.id} {...linkProps(`/colecao/${c.id}`)} className={`filter ${cat?.id === c.id ? 'is-active' : ''}`} aria-current={cat?.id === c.id ? 'page' : undefined}>
              {c.name} <span className="filter__count">{productsIn(c.id).length}</span>
            </a>
          ))}
        </nav>

        <ul className={`catalog__list ${items.length < 3 ? 'catalog__list--few' : ''}`}>
          {items.map((p, i) => (
            <li key={p.slug} className="catalog__item">
              <Reveal delay={(i % 3) * 90}>
                <a {...linkProps(`/joia/${p.slug}`)} className="product-card">
                  <span className="product-card__media">
                    <Img src={productImage(p.slug, 'hero', p.defaultMetal)} alt="" width={1000} height={1250} />
                    <Img className="product-card__alt" src={productImage(p.slug, 'top')} alt="" width={1000} height={1250} />
                    {p.isNew && <span className="product-card__flag">Novo</span>}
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
        <p className="catalog__note">Imagens geradas a partir dos modelos 3D do site. Preços e especificações ilustrativos.</p>
      </div>
    </div>
  )
}
