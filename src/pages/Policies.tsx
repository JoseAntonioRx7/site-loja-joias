import { site } from '../config/site'
import { linkProps } from '../router'

const SECTIONS = [
  {
    id: 'privacidade',
    title: 'Privacidade',
    body: [
      'O formulário de atendimento pede nome, e-mail e, se você quiser, telefone, data preferida e uma mensagem. Esses dados servem apenas para responder ao seu pedido.',
      'Enquanto o envio não estiver configurado, o formulário apenas valida os campos e avisa que nada foi enviado. Ao publicar o site, a joalheria deve descrever aqui onde os dados ficam guardados, por quanto tempo e como solicitar a exclusão, conforme a LGPD.',
    ],
  },
  {
    id: 'trocas',
    title: 'Trocas e devoluções',
    body: [
      'Texto de exemplo. Informe o prazo de arrependimento para compras a distância, as condições para troca (peça sem uso, com embalagem e nota) e as exceções, como peças sob medida ou gravadas.',
    ],
  },
  {
    id: 'garantia',
    title: 'Garantia e manutenção',
    body: [
      'Texto de exemplo. Descreva o que a garantia cobre, por quanto tempo e quais serviços de manutenção a joalheria oferece, como polimento e revisão de garras.',
    ],
  },
  {
    id: 'precos',
    title: 'Preços e especificações',
    body: [
      'Todos os preços, pesos, medidas e materiais exibidos neste site são ilustrativos. As imagens das joias são geradas a partir de modelos 3D e não representam peças reais em estoque.',
    ],
  },
]

export default function Policies() {
  return (
    <div className="page policies container">
      <nav className="crumbs" aria-label="Você está em">
        <a {...linkProps('/')}>Início</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Políticas</span>
      </nav>
      <h1 className="display display--xl">Políticas.</h1>
      <p className="lead">Modelos de texto para a joalheria adaptar. Revise com a assessoria jurídica antes de publicar.</p>
      <nav className="policies__toc" aria-label="Nesta página">
        {SECTIONS.map((s) => (
          <a key={s.id} href={`#${s.id}`}>
            {s.title}
          </a>
        ))}
      </nav>
      {SECTIONS.map((s) => (
        <section key={s.id} id={s.id} className="policies__section" aria-labelledby={`${s.id}-t`}>
          <h2 id={`${s.id}-t`} className="display display--sm">
            {s.title}
          </h2>
          {s.body.map((b) => (
            <p key={b}>{b}</p>
          ))}
        </section>
      ))}
      <p className="caption">
        Dúvidas: <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
      </p>
    </div>
  )
}
