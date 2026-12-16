import { site } from '../../config/site'
import { CATEGORIES } from '../../data/catalog'
import { linkProps } from '../../router'
import { Wordmark } from './Header'

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__top">
        <Wordmark className="wordmark--footer" />
        <p className="footer__quote">Beauty that becomes timeless.</p>
      </div>
      <div className="footer__cols">
        <div>
          <p className="footer__label">Navegação</p>
          <ul>
            <li>
              <a {...linkProps('/colecao')}>Coleção</a>
            </li>
            <li>
              <a {...linkProps('/#servicos')}>Serviços</a>
            </li>
            <li>
              <a {...linkProps('/#historia')}>Nossa história</a>
            </li>
            <li>
              <a {...linkProps('/#atendimento')}>Agendar atendimento</a>
            </li>
          </ul>
        </div>
        <div>
          <p className="footer__label">Coleções</p>
          <ul>
            {CATEGORIES.map((c) => (
              <li key={c.id}>
                <a {...linkProps(`/colecao/${c.id}`)}>{c.name}</a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="footer__label">Contato</p>
          <ul>
            <li>
              <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
            </li>
            <li>{site.contact.phone}</li>
            <li>{site.contact.address}</li>
            <li>{site.contact.hours}</li>
          </ul>
        </div>
        <div>
          <p className="footer__label">Redes e políticas</p>
          <ul>
            {site.social.map((s) => (
              <li key={s.label}>
                <a href={s.url} target="_blank" rel="noopener noreferrer">
                  {s.label}
                  <span className="sr-only"> (abre em nova aba)</span>
                </a>
              </li>
            ))}
            <li>
              <a {...linkProps('/politicas')}>Privacidade, trocas e garantia</a>
            </li>
          </ul>
        </div>
      </div>
      <div className="footer__legal">
        <p>{site.disclaimer}</p>
        <p>
          © {new Date().getFullYear()} {site.brand} {site.descriptor} · marca demonstrativa
        </p>
        <p className="footer__dev">Desenvolvido por {site.developer}.</p>
      </div>
    </footer>
  )
}
