import { navigate } from '../../router'
import { site } from '../../config/site'

/** Pré-preenche o formulário de atendimento (mesmo vindo de outra página) e leva o visitante até ele. */
export const APPOINTMENT_EVENT = 'joalheria:appointment'
const KEY = 'joalheria:appointment'

export interface AppointmentPrefill {
  interest: string
  message?: string
}

export function requestAppointment(prefill: AppointmentPrefill) {
  sessionStorage.setItem(KEY, JSON.stringify(prefill))
  window.dispatchEvent(new CustomEvent<AppointmentPrefill>(APPOINTMENT_EVENT, { detail: prefill }))
  navigate('/#atendimento')
}

export function takePendingAppointment(): AppointmentPrefill | null {
  const raw = sessionStorage.getItem(KEY)
  if (!raw) return null
  sessionStorage.removeItem(KEY)
  try {
    return JSON.parse(raw) as AppointmentPrefill
  } catch {
    return null
  }
}

const fmt = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: site.currency, maximumFractionDigits: 0 })

/** Preço ilustrativo (centavos) ou "Sob consulta". */
export function formatPrice(cents: number | null) {
  if (cents === null || !site.showPrices) return 'Sob consulta'
  return fmt.format(cents / 100)
}
