'use client'

import { FlaskConical } from 'lucide-react'
import type { RolUI } from './PoteCIAjusteView'

export type EscenarioPoteCI = 'EDITOR' | 'CERRADO' | 'LECTURA' | 'BLOQUEADO'

// Solo maqueta. En DEV el rol y el estado del período se resuelven desde el JWT
// (perfil_efectivo, es_area_ci) y el backend (409 ERR_POTE_CI_PERIOD_LOCKED / 403 ERR_FORBIDDEN_POTE_CI).
export const ESCENARIOS: Record<EscenarioPoteCI, { label: string; rolEfectivo: RolUI; estadoPeriodo: 'ABIERTO' | 'CERRADO' }> = {
  EDITOR: { label: 'Editor (Abierto)', rolEfectivo: 'EDITOR', estadoPeriodo: 'ABIERTO' },
  CERRADO: { label: 'Período Cerrado (409)', rolEfectivo: 'EDITOR', estadoPeriodo: 'CERRADO' },
  LECTURA: { label: 'Solo lectura (PF-01..09)', rolEfectivo: 'LECTURA', estadoPeriodo: 'ABIERTO' },
  BLOQUEADO: { label: 'Sin permisos (403)', rolEfectivo: 'BLOQUEADO', estadoPeriodo: 'ABIERTO' },
}

export default function SimulacionEstadoBar({ value, onChange }: { value: EscenarioPoteCI; onChange: (value: EscenarioPoteCI) => void }) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-dashed border-slate-300 bg-white/60 px-3 py-2 sm:flex-row sm:items-center sm:gap-3">
      <span id="pote-sim-label" className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
        <FlaskConical size={13} aria-hidden="true" />Simulación de estado <span className="font-normal normal-case tracking-normal text-slate-400">(solo maqueta)</span>
      </span>
      <div role="radiogroup" aria-labelledby="pote-sim-label" className="flex flex-wrap gap-1">
        {(Object.keys(ESCENARIOS) as EscenarioPoteCI[]).map((key) => {
          const selected = key === value
          return (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(key)}
              className={`h-7 rounded-full px-3 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2B58]/30 ${selected ? 'bg-[#1E2B58] text-white' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              {ESCENARIOS[key].label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
