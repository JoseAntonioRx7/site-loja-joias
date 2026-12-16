import { useEffect, useId, useState, type FormEvent } from 'react'
import { site } from '../../config/site'
import { PRODUCTS } from '../../data/catalog'
import { SERVICES } from '../../data/editorial'
import { APPOINTMENT_EVENT, takePendingAppointment, type AppointmentPrefill } from './appointmentActions'

type Field = 'name' | 'email' | 'phone' | 'interest' | 'format' | 'date' | 'message'
type Values = Record<Field, string>
type Errors = Partial<Record<Field, string>>
type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'sent' } | { kind: 'not-configured' } | { kind: 'error' }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const today = () => new Date().toISOString().slice(0, 10)

function validate(v: Values): Errors {
  const e: Errors = {}
  if (v.name.trim().length < 2) e.name = 'Informe seu nome.'
  if (!EMAIL.test(v.email.trim())) e.email = 'Informe um e-mail válido, como nome@dominio.com.'
  if (v.phone.trim() && v.phone.replace(/\D/g, '').length < 10) e.phone = 'Informe o telefone com DDD ou deixe em branco.'
  if (!v.interest) e.interest = 'Escolha uma joia ou um serviço.'
  if (v.date && v.date < today()) e.date = 'Escolha uma data a partir de hoje.'
  if (v.message.trim().length > 0 && v.message.trim().length < 10) e.message = 'Escreva ao menos 10 caracteres ou deixe em branco.'
  return e
}

const productOptions = PRODUCTS.map((p) => p.name)
const serviceOptions = SERVICES.map((s) => s.title)
const allOptions = [...productOptions, ...serviceOptions, 'Outro assunto']

export function AppointmentSection() {
  const uid = useId()
  const [values, setValues] = useState<Values>({ name: '', email: '', phone: '', interest: '', format: 'presencial', date: '', message: '' })
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({})
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<Status>({ kind: 'idle' })

  useEffect(() => {
    const apply = (p: AppointmentPrefill | null) => {
      if (!p) return
      const match = allOptions.find((o) => p.interest.startsWith(o)) ?? 'Outro assunto'
      setValues((v) => ({ ...v, interest: match, message: v.message || p.message || '' }))
    }
    apply(takePendingAppointment())
    const onEvent = (e: Event) => apply((e as CustomEvent<AppointmentPrefill>).detail)
    window.addEventListener(APPOINTMENT_EVENT, onEvent)
    return () => window.removeEventListener(APPOINTMENT_EVENT, onEvent)
  }, [])

  const set = (f: Field, val: string) => {
    const next = { ...values, [f]: val }
    setValues(next)
    if (touched[f]) setErrors(validate(next))
  }
  const blur = (f: Field) => {
    setTouched((t) => ({ ...t, [f]: true }))
    setErrors(validate(values))
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const errs = validate(values)
    setErrors(errs)
    setTouched({ name: true, email: true, phone: true, interest: true, date: true, message: true })
    const first = (Object.keys(errs) as Field[])[0]
    if (first) {
      document.getElementById(`${uid}-${first}`)?.focus()
      return
    }
    if (!site.contact.formEndpoint) {
      setStatus({ kind: 'not-configured' })
      return
    }
    setStatus({ kind: 'sending' })
    try {
      const res = await fetch(site.contact.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) })
      if (!res.ok) throw new Error(String(res.status))
      setStatus({ kind: 'sent' })
    } catch {
      setStatus({ kind: 'error' })
    }
  }

  const fieldProps = (f: Field) => ({
    id: `${uid}-${f}`,
    name: f,
    value: values[f],
    onBlur: () => blur(f),
    'aria-invalid': touched[f] && errors[f] ? true : undefined,
    'aria-describedby': touched[f] && errors[f] ? `${uid}-${f}-err` : undefined,
  })
  const err = (f: Field) =>
    touched[f] && errors[f] ? (
      <p id={`${uid}-${f}-err`} className="field__error">
        {errors[f]}
      </p>
    ) : null

  return (
    <section id="atendimento" className="section appointment" aria-labelledby="appointment-title">
      <div className="container appointment__grid">
        <div className="appointment__intro">
          <h2 id="appointment-title" className="display display--lg">
            Private appointment.
          </h2>
          <p className="lead">Conheça as peças pessoalmente, com hora marcada, ou converse por vídeo com uma consultora. Para joias sob medida, a primeira conversa é sempre sem compromisso.</p>
          <dl className="appointment__info">
            <div>
              <dt>E-mail</dt>
              <dd>
                <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
              </dd>
            </div>
            <div>
              <dt>Telefone</dt>
              <dd>{site.contact.phone}</dd>
            </div>
            <div>
              <dt>Endereço</dt>
              <dd>{site.contact.address}</dd>
            </div>
            <div>
              <dt>Horário</dt>
              <dd>{site.contact.hours}</dd>
            </div>
          </dl>
        </div>

        {status.kind === 'sent' ? (
          <div className="form-done" role="status">
            <p className="form-done__title">Pedido enviado.</p>
            <p>Obrigado, {values.name.split(' ')[0]}. A joalheria vai confirmar o horário pelo e-mail informado.</p>
          </div>
        ) : (
          <form className="form" noValidate onSubmit={submit}>
            <div className="form__row">
              <div className="field">
                <label htmlFor={`${uid}-name`}>Nome</label>
                <input type="text" autoComplete="name" {...fieldProps('name')} onChange={(e) => set('name', e.target.value)} />
                {err('name')}
              </div>
              <div className="field">
                <label htmlFor={`${uid}-email`}>E-mail</label>
                <input type="email" autoComplete="email" inputMode="email" {...fieldProps('email')} onChange={(e) => set('email', e.target.value)} />
                {err('email')}
              </div>
            </div>
            <div className="form__row">
              <div className="field">
                <label htmlFor={`${uid}-phone`}>
                  Telefone <span className="field__optional">(opcional)</span>
                </label>
                <input type="tel" autoComplete="tel" inputMode="tel" {...fieldProps('phone')} onChange={(e) => set('phone', e.target.value)} />
                {err('phone')}
              </div>
              <div className="field">
                <label htmlFor={`${uid}-interest`}>Interesse</label>
                <select {...fieldProps('interest')} onChange={(e) => set('interest', e.target.value)}>
                  <option value="" disabled>
                    Escolha uma opção
                  </option>
                  <optgroup label="Joias">
                    {productOptions.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Serviços">
                    {serviceOptions.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </optgroup>
                  <option value="Outro assunto">Outro assunto</option>
                </select>
                {err('interest')}
              </div>
            </div>
            <div className="form__row">
              <fieldset className="field field--choice">
                <legend>Formato</legend>
                <div className="choice">
                  {[
                    ['presencial', 'Na joalheria'],
                    ['video', 'Por vídeo'],
                  ].map(([v, l]) => (
                    <label key={v} className={`choice__opt ${values.format === v ? 'is-active' : ''}`}>
                      <input type="radio" name="format" value={v} checked={values.format === v} onChange={() => set('format', v)} />
                      {l}
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="field">
                <label htmlFor={`${uid}-date`}>
                  Data preferida <span className="field__optional">(opcional)</span>
                </label>
                <input type="date" min={today()} {...fieldProps('date')} onChange={(e) => set('date', e.target.value)} />
                {err('date')}
              </div>
            </div>
            <div className="field">
              <label htmlFor={`${uid}-message`}>
                Mensagem <span className="field__optional">(opcional)</span>
              </label>
              <textarea rows={4} {...fieldProps('message')} onChange={(e) => set('message', e.target.value)} />
              {err('message')}
            </div>
            <button type="submit" className="btn btn--dark" disabled={status.kind === 'sending'}>
              {status.kind === 'sending' ? 'Enviando…' : 'Solicitar atendimento'}
            </button>
            <div aria-live="polite">
              {status.kind === 'not-configured' && (
                <p className="form-note">
                  Formulário de demonstração: os dados foram validados, mas nada foi enviado. Configure <code>formEndpoint</code> em <code>src/config/site.ts</code> para receber os pedidos.
                </p>
              )}
              {status.kind === 'error' && <p className="form-note form-note--error">Não foi possível enviar agora. Tente novamente ou escreva para {site.contact.email}.</p>}
            </div>
          </form>
        )}
      </div>
    </section>
  )
}
