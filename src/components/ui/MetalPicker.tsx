import { useId } from 'react'
import { METAL_INFO as METALS, METAL_IDS, type MetalId } from '../../data/metals'
import { setMetal, useMetalChoice } from '../../state/metal'

interface Props {
  label: string
  tone?: 'dark' | 'light'
  /** Lista restrita (produto com menos ligas). */
  options?: MetalId[]
  /** Valor controlado (página de produto); sem ele usa a escolha global. */
  value?: MetalId
  onChange?: (m: MetalId) => void
  tabbable?: boolean
}

/** Seletor de liga: atualiza o material real da peça 3D (não troca imagens). Grupo de rádio acessível. */
export function MetalPicker({ label, tone = 'light', options = METAL_IDS, value, onChange, tabbable = true }: Props) {
  const global = useMetalChoice()
  const current = value ?? global
  const name = useId()
  const choose = (m: MetalId) => {
    setMetal(m)
    onChange?.(m)
  }
  return (
    <fieldset className={`metal-picker metal-picker--${tone}`}>
      <legend className="sr-only">{label}</legend>
      <div className="metal-picker__swatches">
        {options.map((m) => (
          <label key={m} className={`metal-picker__opt ${current === m ? 'is-active' : ''}`} title={METALS[m].label}>
            <input
              type="radio"
              name={name}
              value={m}
              checked={current === m}
              onChange={() => choose(m)}
              tabIndex={tabbable ? undefined : -1}
            />
            <span className="metal-picker__dot" style={{ background: METALS[m].swatch }} aria-hidden="true" />
            <span className="sr-only">{METALS[m].label}</span>
          </label>
        ))}
      </div>
      <p className="metal-picker__name" aria-live="polite">
        {METALS[current].label}
      </p>
    </fieldset>
  )
}
