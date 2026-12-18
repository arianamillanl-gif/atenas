'use client'

type Fila = { persona_fk: string; nombre: string; rol: string; porcentaje_equitativo: number; porcentaje_manual: string }

// Global unlayered `th`/`td` rules in globals.css override Tailwind utilities, hence the `!` modifiers.
const TH = 'px-4! py-3! bg-slate-50! text-[11px]! font-medium! uppercase tracking-wide text-slate-500!'
const TD = 'px-4! py-3! text-[13px]!'
// The % MANUAL input and the Total cell share this box so their digits line up.
const PCT_BOX = 'relative ml-auto w-28'
const PCT_TEXT_PAD = 'pr-8'

const AVATAR_TINTS = ['bg-indigo-50 text-indigo-700', 'bg-sky-50 text-sky-700', 'bg-amber-50 text-amber-700', 'bg-emerald-50 text-emerald-700']

const iniciales = (nombre: string) => {
  const partes = nombre.trim().split(/\s+/)
  return ((partes[0]?.[0] ?? '') + (partes.length > 1 ? partes[partes.length - 1][0] : '')).toUpperCase()
}

const fmtPct = (centesimas: number) => `${(centesimas / 100).toFixed(2)}%`
const fmtDelta = (centesimas: number) => `${centesimas > 0 ? '+' : centesimas < 0 ? '−' : ''}${(Math.abs(centesimas) / 100).toFixed(2)}%`

function DeltaBadge({ centesimas }: { centesimas: number }) {
  const tone = centesimas > 0 ? 'bg-indigo-50 text-indigo-700' : centesimas < 0 ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-500'
  const label = centesimas > 0 ? 'sobre la base' : centesimas < 0 ? 'bajo la base' : 'igual a la base'
  return (
    <span className={`inline-flex min-w-16 justify-end rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${tone}`}>
      {fmtDelta(centesimas)}
      <span className="sr-only"> {label}</span>
    </span>
  )
}

export function CuadrePill({ sumaCentesimas, exacto }: { sumaCentesimas: number; exacto: boolean }) {
  const delta = 10000 - sumaCentesimas
  return (
    <span role="status" className={`inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border px-3 py-1 text-xs font-semibold tabular-nums ${exacto ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-rose-200 bg-rose-50 text-rose-700'}`}>
      <span aria-hidden="true" className={`size-1.5 rounded-full ${exacto ? 'bg-emerald-500' : 'bg-rose-500'}`} />
      {fmtPct(sumaCentesimas)} · Delta {(delta / 100).toFixed(2)}%
    </span>
  )
}

export default function PonderacionTable({
  filas,
  montos,
  montoTotal,
  sumaCentesimas,
  sumaExacta100,
  bloqueado,
  toCentesimas,
  parsePct,
  fmtUsd,
  onChange,
  onBlur,
}: {
  filas: Fila[]
  montos: number[]
  montoTotal: number
  sumaCentesimas: number
  sumaExacta100: boolean
  bloqueado: boolean
  toCentesimas: (value: number) => number
  parsePct: (raw: string) => number
  fmtUsd: (value: number) => string
  onChange: (persona_fk: string, raw: string) => void
  onBlur: (persona_fk: string) => void
}) {
  const deltas = filas.map((f) => toCentesimas(parsePct(f.porcentaje_manual)) - toCentesimas(f.porcentaje_equitativo))
  const deltaTotal = sumaCentesimas - filas.reduce((acc, f) => acc + toCentesimas(f.porcentaje_equitativo), 0)
  const equitativoTotal = filas.reduce((acc, f) => acc + toCentesimas(f.porcentaje_equitativo), 0)

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200/80">
      <table className="w-full min-w-[760px] table-fixed text-left">
        <colgroup>
          <col />
          <col className="w-32" />
          <col className="w-40" />
          <col className="w-32" />
          <col className="w-52" />
        </colgroup>
        <thead>
          <tr>
            <th scope="col" className={`${TH} text-left!`}>Ejecutivo CI</th>
            <th scope="col" className={`${TH} text-right!`}>% Equitativo</th>
            <th scope="col" className={`${TH} text-right!`}><span className={`inline-block ${PCT_TEXT_PAD}`}>% Manual</span></th>
            <th scope="col" className={`${TH} text-right!`}>Δ vs base</th>
            <th scope="col" className={`${TH} text-right!`}>Monto estimado (USD)</th>
          </tr>
        </thead>
        <tbody>
          {filas.map((f, i) => (
            <tr key={f.persona_fk} className="transition-colors hover:bg-slate-50/60">
              <td className={TD}>
                <div className="flex min-w-0 items-center gap-3">
                  <span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-full text-xs font-semibold ${AVATAR_TINTS[i % AVATAR_TINTS.length]}`}>{iniciales(f.nombre)}</span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-800">{f.nombre}</p>
                    <p className="truncate text-xs text-slate-500">{f.rol}</p>
                  </div>
                </div>
              </td>
              <td className={`${TD} text-right! text-slate-600! tabular-nums`}>{f.porcentaje_equitativo.toFixed(2)}%</td>
              <td className={TD}>
                <div className={PCT_BOX}>
                  <input
                    inputMode="decimal"
                    disabled={bloqueado}
                    aria-label={`% manual de ${f.nombre}`}
                    value={f.porcentaje_manual}
                    onChange={(e) => onChange(f.persona_fk, e.target.value)}
                    onBlur={() => onBlur(f.persona_fk)}
                    className={`peer h-9 w-full rounded-xl border bg-white pl-3 ${PCT_TEXT_PAD} text-right text-[13px]! font-semibold! text-slate-800 tabular-nums outline-none transition border-slate-200! hover:border-slate-300! focus:border-[#1E2B58]! focus:ring-4 focus:ring-[#1E2B58]/10 disabled:cursor-not-allowed disabled:border-slate-100! disabled:bg-slate-50 disabled:text-slate-400`}
                  />
                  <span aria-hidden="true" className="pointer-events-none absolute inset-y-1.5 right-1.5 flex w-5 items-center justify-center border-l border-slate-100! pl-0.5 text-xs font-medium text-slate-400 peer-focus:text-[#1E2B58] peer-disabled:text-slate-300">%</span>
                </div>
              </td>
              <td className={`${TD} text-right!`}><DeltaBadge centesimas={deltas[i]} /></td>
              <td className={`${TD} text-right! font-semibold text-slate-900! tabular-nums`}>{fmtUsd(montos[i])}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="bg-[#F8FAFC]">
            {[
              <span key="t">Total · <span className="tabular-nums">{filas.length}</span> ejecutivos</span>,
              <span key="eq" className="tabular-nums">{fmtPct(equitativoTotal)}</span>,
              <div key="man" className={`${PCT_BOX} ${PCT_TEXT_PAD} tabular-nums ${sumaExacta100 ? 'text-emerald-700' : 'text-rose-700'}`}>
                {(sumaCentesimas / 100).toFixed(2)}
                <span className="absolute inset-y-0 right-1.5 flex w-5 items-center justify-center pl-0.5 text-xs">%</span>
              </div>,
              <DeltaBadge key="d" centesimas={deltaTotal} />,
              <span key="m" className="tabular-nums text-[#1E2B58]">{fmtUsd(montoTotal)}</span>,
            ].map((content, idx) => (
              <td key={idx} className={`${TD} border-t! border-slate-200! font-bold! text-slate-900! ${idx === 0 ? 'text-left!' : 'text-right!'}`}>{content}</td>
            ))}
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
