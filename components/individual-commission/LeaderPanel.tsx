'use client'

import { Award, Users } from 'lucide-react'

export type LeaderScope = 'individual' | 'team'

const SUPERVISION_RATE = 0.1
const SELLER_RATE = 0.2
const leaderOwnSales = 260000
const teamConsultants = [
  { name: 'Ana Lucía Pérez', code: 'CON-0231', sales: 310000 },
  { name: 'Jorge Salazar', code: 'CON-0198', sales: 245000 },
  { name: 'Mariela Ortiz', code: 'CON-0274', sales: 198500 },
  { name: 'Diego Herrera', code: 'CON-0256', sales: 176000 },
]
const scopeOptions: [LeaderScope, string][] = [
  ['individual', 'Mi Gestión Individual'],
  ['team', 'Vista Consolidada de Mi Equipo'],
]

const percent = (rate: number) => `${Math.round(rate * 100)}%`

export function LeaderPanel({ scope, onScopeChange, money }: { scope: LeaderScope; onScopeChange: (scope: LeaderScope) => void; money: (value: number) => string }) {
  const teamSales = teamConsultants.reduce((sum, consultant) => sum + consultant.sales, 0)
  const supervisionBonus = teamSales * SUPERVISION_RATE
  const sellerBonus = leaderOwnSales * SELLER_RATE
  const leaderSupervisionBonus = leaderOwnSales * SUPERVISION_RATE
  const leaderTotalBonus = sellerBonus + leaderSupervisionBonus

  return <section aria-labelledby="leader-panel-title" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
    <header className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700"><Users aria-hidden="true" className="size-4" /></span>
        <div className="min-w-0">
          <h2 id="leader-panel-title" className="text-sm font-bold text-slate-800">Panel del Líder</h2>
          <p className="text-[11px] text-slate-500">Supervisión y desempeño de tu equipo</p>
        </div>
      </div>
      <div role="group" aria-label="Ámbito de visualización" className="inline-flex w-fit max-w-full overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-0.5">
        {scopeOptions.map(([value, label]) => <button key={value} type="button" aria-pressed={scope === value} onClick={() => onScopeChange(value)} className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold transition ${scope === value ? 'bg-[#1e2b58] text-white shadow-sm' : 'text-slate-600 hover:bg-white'}`}>{label}</button>)}
      </div>
    </header>
    {scope === 'individual' ? <p className="px-5 py-4 text-xs text-slate-500">Activa la vista consolidada para revisar el bono de supervisión y el desempeño por consultor.</p> : <div className="grid grid-cols-1 gap-4 p-5 lg:grid-cols-12">
      <article className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 lg:col-span-4">
        <p className="text-[10px] font-bold uppercase tracking-[.08em] text-slate-500">Bono de Supervisión ({percent(SUPERVISION_RATE)})</p>
        <p className="text-2xl font-bold tabular-nums text-slate-900">{money(supervisionBonus)}</p>
        <p className="text-[11px] text-slate-500">{percent(SUPERVISION_RATE)} sobre la venta total de {teamConsultants.length} consultores del equipo ({money(teamSales)}).</p>
      </article>
      <article className="flex flex-col gap-3 rounded-xl border border-indigo-200 bg-indigo-50 p-4 lg:col-span-4">
        <div className="flex items-center gap-2 text-indigo-700"><Award aria-hidden="true" className="size-4" /><p className="text-[10px] font-bold uppercase tracking-[.08em]">Caso de líder vendedor</p></div>
        <p className="text-xs text-slate-700">Venta propia de {money(leaderOwnSales)}</p>
        <p className="text-sm font-bold text-indigo-900">{percent(SELLER_RATE)} Vendedor + {percent(SUPERVISION_RATE)} Supervisión = {percent(SELLER_RATE + SUPERVISION_RATE)} total</p>
        <dl className="mt-auto grid grid-cols-3 gap-2 text-[11px] tabular-nums">
          <div><dt className="text-slate-500">Vendedor</dt><dd className="font-semibold text-slate-900">{money(sellerBonus)}</dd></div>
          <div><dt className="text-slate-500">Supervisión</dt><dd className="font-semibold text-slate-900">{money(leaderSupervisionBonus)}</dd></div>
          <div><dt className="text-slate-500">Total</dt><dd className="font-bold text-indigo-900">{money(leaderTotalBonus)}</dd></div>
        </dl>
      </article>
      <article className="min-w-0 lg:col-span-12">
        <h3 className="mb-3 text-xs font-bold text-slate-800">Desempeño por consultor del equipo</h3>
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[520px] text-left text-xs">
            <thead className="bg-slate-50 text-[10px] uppercase tracking-[.06em] text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-2.5 font-bold">Consultor</th>
                <th scope="col" className="px-4 py-2.5 font-bold">Código</th>
                <th scope="col" className="px-4 py-2.5 text-right font-bold">Venta total</th>
                <th scope="col" className="px-4 py-2.5 text-right font-bold">Bono de supervisión ({percent(SUPERVISION_RATE)})</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {teamConsultants.map((consultant) => <tr key={consultant.code}>
                <td className="px-4 py-2.5 font-medium text-slate-800">{consultant.name}</td>
                <td className="px-4 py-2.5 tabular-nums text-slate-500">{consultant.code}</td>
                <td className="px-4 py-2.5 text-right tabular-nums text-slate-700">{money(consultant.sales)}</td>
                <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-slate-900">{money(consultant.sales * SUPERVISION_RATE)}</td>
              </tr>)}
            </tbody>
            <tfoot className="border-t border-slate-200 bg-slate-50 font-bold">
              <tr>
                <td colSpan={2} className="px-4 py-2.5 text-slate-800">Total del equipo</td>
                <td className="px-4 py-2.5 text-right tabular-nums text-slate-900">{money(teamSales)}</td>
                <td className="px-4 py-2.5 text-right tabular-nums text-slate-900">{money(supervisionBonus)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </article>
    </div>}
  </section>
}
