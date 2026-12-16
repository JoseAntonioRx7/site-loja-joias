import { linkProps } from '../router'

export default function NotFound() {
  return (
    <div className="page notfound container">
      <h1 className="display display--xl">Página não encontrada.</h1>
      <p className="lead">O endereço pode ter mudado ou a joia saiu da coleção. Veja as peças disponíveis ou volte ao início.</p>
      <div className="notfound__actions">
        <a {...linkProps('/colecao')} className="btn btn--dark">
          Ver a coleção
        </a>
        <a {...linkProps('/')} className="btn btn--ghost">
          Voltar ao início
        </a>
      </div>
    </div>
  )
}
