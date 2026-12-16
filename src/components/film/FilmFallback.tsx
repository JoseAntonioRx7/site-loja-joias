import { filmChapters, filmHero, filmOutro } from '../../data/film'
import { scrollToSelector } from '../../animations/smoothScroll'

const REASONS = {
  'no-webgl': 'Seu navegador não ativou o WebGL, então mostramos a apresentação em imagens geradas a partir do mesmo modelo 3D.',
  'reduced-motion': 'Seu sistema pede menos movimento, então mostramos a apresentação em imagens estáticas do mesmo modelo 3D.',
  error: 'A cena 3D não pôde ser carregada neste dispositivo. Esta é a versão em imagens, geradas a partir do mesmo modelo.',
}

/** Versão estática do filme: mesmos capítulos, com quadros renderizados do modelo (public/renders/film-0X.webp). */
export function FilmFallback({ reason }: { reason: keyof typeof REASONS }) {
  return (
    <section className="film-static" aria-label="Apresentação do Solitário Aurora">
      <div className="film-static__hero">
        <img src="/assets/jewelry/film/film-00.webp" alt="Solitário Aurora em ouro amarelo sobre fundo preto, com reflexo no tampo" width={1600} height={1000} />
        <div className="film-static__hero-text">
          <p className="film__collection">{filmHero.collection}</p>
          <h1 className="film__title">
            <span className="film__line">{filmHero.title[0]}</span> <span className="film__line">{filmHero.title[1]}</span>
          </h1>
          <p className="film__sub">{filmHero.subtitle}</p>
          <button type="button" className="btn btn--light" onClick={() => scrollToSelector('#colecao')}>
            {filmHero.cta}
          </button>
        </div>
      </div>
      <p className="film-static__note">{REASONS[reason]}</p>
      <ol className="film-static__chapters">
        {filmChapters.map((c, i) => (
          <li key={c.num} className="film-static__chapter">
            <img src={`/assets/jewelry/film/film-0${i + 1}.webp`} alt="" loading="lazy" width={1600} height={1000} />
            <div>
              <p className="film__chapter">
                <span className="film__chapter-num">{c.num}</span>
                {c.title}
              </p>
              <h2 className="film__heading">{c.heading}</h2>
              {c.text && <p className="film__text">{c.text}</p>}
            </div>
          </li>
        ))}
      </ol>
      <div className="film-static__outro">
        <h2 className="film__outro-title">{filmOutro.title}</h2>
        <p className="film__text">{filmOutro.text}</p>
      </div>
    </section>
  )
}
