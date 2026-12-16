import type { GemKind } from '../three/jewelry/gemMaterial'
import type { MetalId } from './metals'
import type { PieceId } from '../three/jewelry/pieces'

/**
 * Catálogo demonstrativo. Nomes, descrições, preços e especificações são ILUSTRATIVOS.
 * Medidas citadas descrevem o modelo 3D, não uma peça real. Não há certificação nem procedência.
 */

export type CategoryId = 'aneis' | 'colares' | 'brincos' | 'pulseiras' | 'braceletes'

export interface Category {
  id: CategoryId
  name: string
  /** Nome em inglês usado nos títulos editoriais. */
  title: string
  blurb: string
  /** Produto cuja imagem representa a categoria. */
  cover: string
}

export const CATEGORIES: Category[] = [
  { id: 'aneis', name: 'Anéis', title: 'Rings', blurb: 'Solitários, meias alianças e alianças lisas.', cover: 'aurora' },
  { id: 'colares', name: 'Colares', title: 'Necklaces', blurb: 'Pingentes de pedra única em corrente fina.', cover: 'orbe' },
  { id: 'brincos', name: 'Brincos', title: 'Earrings', blurb: 'Pontos de luz para usar todos os dias.', cover: 'ponto-de-luz' },
  { id: 'pulseiras', name: 'Pulseiras', title: 'Bracelets', blurb: 'Linhas contínuas de pedras.', cover: 'rio' },
  { id: 'braceletes', name: 'Braceletes', title: 'Bangles', blurb: 'Ouro maciço em formas puras.', cover: 'arco' },
]

export type SizeKind = 'ring' | 'necklace' | 'bracelet' | 'none'

export const SIZE_OPTIONS: Record<SizeKind, { label: string; values: string[]; help: string }> = {
  ring: { label: 'Aro', values: ['10', '12', '14', '16', '18', '20', '22', '24', '26'], help: 'Não sabe o aro? No atendimento medimos sem compromisso.' },
  necklace: { label: 'Comprimento', values: ['40 cm', '45 cm', '50 cm'], help: 'Comprimentos ilustrativos; ajustáveis sob consulta.' },
  bracelet: { label: 'Comprimento', values: ['16 cm', '17 cm', '18 cm', '19 cm'], help: 'Meça o pulso e acrescente cerca de 1 cm.' },
  none: { label: '', values: [], help: '' },
}

export interface Product {
  slug: string
  name: string
  category: CategoryId
  /** Peça 3D usada no visualizador e nas imagens. */
  piece: PieceId
  gem?: GemKind
  metals: MetalId[]
  defaultMetal: MetalId
  /** Frase curta (listagens). */
  tagline: string
  description: string
  stone?: string
  cut?: string
  dimensions: string
  /** Peso: somente quando a joalheria informar. */
  weight?: string
  sizes: SizeKind
  /** Preço ilustrativo em centavos; null = sob consulta. */
  price: number | null
  availability: 'pronta-entrega' | 'sob-encomenda' | 'consulta'
  /** Peça de alto valor: destaca a consulta privada. */
  highValue?: boolean
  isNew?: boolean
}

export const PRODUCTS: Product[] = [
  {
    slug: 'aurora',
    name: 'Solitário Aurora',
    category: 'aneis',
    piece: 'solitaire',
    gem: 'diamond',
    metals: ['yellow', 'white', 'rose'],
    defaultMetal: 'yellow',
    tagline: 'Seis garras e ombros em catedral.',
    description:
      'Um brilhante redondo preso por seis garras finas, sobre ombros que sobem até a cabeça da joia. A galeria aberta deixa a luz entrar também pelas laterais da pedra.',
    stone: 'Diamante (ilustrativo)',
    cut: 'Brilhante redondo, 57 facetas',
    dimensions: 'Pedra de 6,5 mm · aro de 2,1 mm (modelo 3D)',
    sizes: 'ring',
    price: 1890000,
    availability: 'sob-encomenda',
    highValue: true,
  },
  {
    slug: 'linha',
    name: 'Meia aliança Linha',
    category: 'aneis',
    piece: 'halfEternity',
    gem: 'diamond',
    metals: ['yellow', 'white', 'rose'],
    defaultMetal: 'white',
    tagline: 'Quinze pedras na metade visível do aro.',
    description: 'Pedras pequenas alinhadas sobre a metade superior do aro, presas por garras compartilhadas. Combina com o solitário ou funciona sozinha.',
    stone: 'Diamantes (ilustrativo)',
    cut: 'Brilhante redondo',
    dimensions: 'Pedras de 2 mm · aro de 2,4 mm (modelo 3D)',
    sizes: 'ring',
    price: 760000,
    availability: 'pronta-entrega',
    isNew: true,
  },
  {
    slug: 'essencial',
    name: 'Aliança Essencial',
    category: 'aneis',
    piece: 'band',
    metals: ['yellow', 'white', 'rose'],
    defaultMetal: 'yellow',
    tagline: 'Meia-cana polida, interior anatômico.',
    description: 'A forma mais simples: um aro de perfil arredondado e polimento espelhado. O interior levemente abaulado torna o uso diário mais confortável.',
    dimensions: 'Largura de 2,6 mm (modelo 3D)',
    sizes: 'ring',
    price: 420000,
    availability: 'pronta-entrega',
  },
  {
    slug: 'orbe',
    name: 'Pingente Orbe',
    category: 'colares',
    piece: 'pendant',
    gem: 'sapphire',
    metals: ['yellow', 'white', 'rose'],
    defaultMetal: 'yellow',
    tagline: 'Safira em aro fechado, corrente veneziana.',
    description: 'Uma pedra azul envolvida por um aro liso de ouro, suspensa por uma argola discreta. A corrente fina deixa o pingente como único ponto de cor.',
    stone: 'Safira azul (ilustrativo)',
    cut: 'Brilhante redondo',
    dimensions: 'Pedra de 7 mm (modelo 3D)',
    sizes: 'necklace',
    price: 980000,
    availability: 'sob-encomenda',
    isNew: true,
  },
  {
    slug: 'ponto-de-luz',
    name: 'Brincos Ponto de Luz',
    category: 'brincos',
    piece: 'studs',
    gem: 'diamond',
    metals: ['yellow', 'white', 'rose'],
    defaultMetal: 'white',
    tagline: 'Quatro garras, tarraxa de pressão.',
    description: 'O par mais versátil da coleção: uma pedra em cada lóbulo, presa por quatro garras baixas para ficar rente à orelha.',
    stone: 'Diamantes (ilustrativo)',
    cut: 'Brilhante redondo',
    dimensions: 'Pedras de 5 mm (modelo 3D)',
    sizes: 'none',
    price: 690000,
    availability: 'pronta-entrega',
  },
  {
    slug: 'rio',
    name: 'Pulseira Rio',
    category: 'pulseiras',
    piece: 'tennis',
    gem: 'diamond',
    metals: ['yellow', 'white', 'rose'],
    defaultMetal: 'yellow',
    tagline: 'Uma linha contínua de pedras articuladas.',
    description: 'Cada pedra tem o próprio engaste de quatro garras, ligado ao seguinte por uma articulação curta. A pulseira acompanha o pulso sem dobrar as pedras.',
    stone: 'Diamantes (ilustrativo)',
    cut: 'Brilhante redondo',
    dimensions: 'Pedras de 2,6 mm (modelo 3D)',
    sizes: 'bracelet',
    price: 2450000,
    availability: 'consulta',
    highValue: true,
  },
  {
    slug: 'arco',
    name: 'Bracelete Arco',
    category: 'braceletes',
    piece: 'bangle',
    metals: ['yellow', 'white', 'rose'],
    defaultMetal: 'yellow',
    tagline: 'Ouro maciço de perfil oval.',
    description: 'Um único arco de ouro com seção oval e acabamento espelhado. Sem fecho aparente: a forma é a joia.',
    dimensions: 'Seção de 6 × 4 mm (modelo 3D)',
    sizes: 'bracelet',
    price: 1340000,
    availability: 'sob-encomenda',
  },
]

export const productBySlug = (slug: string) => PRODUCTS.find((p) => p.slug === slug)
export const productsIn = (c: CategoryId) => PRODUCTS.filter((p) => p.category === c)
export const categoryById = (id: string) => CATEGORIES.find((c) => c.id === id)

export const AVAILABILITY: Record<Product['availability'], string> = {
  'pronta-entrega': 'Pronta entrega (exemplo)',
  'sob-encomenda': 'Sob encomenda (exemplo)',
  consulta: 'Disponível sob consulta',
}

export const CARE = [
  'Guarde cada peça separada, em estojo ou bolsa macia, para evitar atritos.',
  'Retire a joia para nadar, praticar esportes ou usar produtos de limpeza.',
  'Limpe com água morna, sabão neutro e escova macia; seque com pano sem fiapos.',
  'Revise garras e fechos periodicamente no atendimento da joalheria.',
]

/** Imagem de produto gerada a partir do modelo 3D (scripts/capture-posters.mjs). */
export const productImage = (slug: string, view: 'hero' | 'top' | 'detail' | 'dark' = 'hero', metal?: MetalId) =>
  `/assets/jewelry/products/${slug}-${view}${metal && view === 'hero' ? `-${metal}` : ''}.webp`
