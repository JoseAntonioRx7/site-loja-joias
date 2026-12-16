/**
 * Configuração central do website modelo. Para adaptar a uma joalheria real, comece por aqui
 * e por src/data/catalog.ts. Todos os valores são DEMONSTRATIVOS.
 */
export const site = {
  /** Nome exibido no logotipo (texto, sem marca registrada de terceiros). */
  brand: 'Modelo',
  descriptor: 'Joalheria',
  /** true exibe as marcações de website modelo. */
  demo: true,
  /** Moeda dos preços ilustrativos. `showPrices: false` troca o preço por "Sob consulta". */
  currency: 'BRL',
  showPrices: true,

  contact: {
    email: 'atendimento@suajoalheria.com.br',
    phone: '(00) 0000-0000',
    whatsapp: '',
    address: 'Endereço da joalheria (exemplo)',
    hours: 'Atendimento com hora marcada (exemplo)',
    /**
     * URL que recebe POST JSON com os campos do formulário de atendimento.
     * Vazio = o formulário valida os campos e avisa que o envio não está configurado.
     */
    formEndpoint: '',
  },

  social: [
    { label: 'Instagram', url: 'https://www.instagram.com/' },
    { label: 'Pinterest', url: 'https://www.pinterest.com/' },
  ],

  developer: 'TIentrega',
  disclaimer: 'Website modelo demonstrativo para joalherias. Produtos e informações ilustrativos.',
} as const

export const brandName = `${site.brand} ${site.descriptor}`
