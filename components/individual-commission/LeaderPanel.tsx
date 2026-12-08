'use client'

import { useState } from 'react'
import { Award, Users } from 'lucide-react'

export type LeaderScope = 'individual' | 'team'

const SUPERVISION_RATE = 0.1
const SELLER_RATE = 0.2
const teamConsultants = [
  { name: 'Ana Lucía Pérez', sales: 310000 },
  { name: 'Jorge Salazar', sales: 245000 },
  { name: 'Mariela Ortiz', sales: 198500 },
  { name: 'Diego Herrera', sales: 176000 },
  { name: 'Valentina Rojas', sales: 164000 },
  { name: 'Camilo Torres', sales: 152500 },
  { name: 'Sofía Mendoza', sales: 141000 },
  { name: 'Andrés Castillo', sales: 128000 },
  { name: 'Laura Fernández', sales: 116500 },
  { name: 'Mateo Vargas', sales: 98500 },
]
const scopeOptions: [LeaderScope, string][] = [
  ['individual', 'Mi Gestión Individual'],
  ['team', 'Vista Consolidada de Mi Equipo'],
]

const percent = (rate: number) => `${Math.round(rate * 100)}%`

export function LeaderPanel({ scope, onScopeChange, money, currency }: { scope: LeaderScope; onScopeChange: (scope: LeaderScope) => void; money: (value: number) => string; currency: 'USD' | 'Bs.' }) {
  const [searchTerm, setSearchTerm] = useState('')
  const filteredConsultants = teamConsultants.filter((consultant) => consultant.name.toLocaleLowerCase('es').includes(searchTerm.trim().toLocaleLowerCase('es')))
  const teamSales = teamConsultants.reduce((sum, consultant) => sum + consultant.sales, 0)
  const supervisionBonus = teamSales * SUPERVISION_RATE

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
    {scope === 'individual' ? <p className="px-5 py-4 text-xs text-slate-500">Activa la vista consolidada para revisar el bono de supervisión y el desempeño por consultor.</p> : <div className="flex flex-col gap-4 p-5">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
        <article className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-[10px] font-bold uppercase tracking-[.08em] text-slate-500">Bono de Supervisión ({percent(SUPERVISION_RATE)})</p>
          <p className="text-2xl font-bold tabular-nums text-slate-900">{money(supervisionBonus)}</p>
          <p className="text-[11px] text-slate-500">{percent(SUPERVISION_RATE)} sobre las ventas cerradas del equipo ({money(teamSales)}).</p>
        </article>
        <article className="flex flex-col gap-3 rounded-xl border border-indigo-200 bg-indigo-50 p-4">
          <div className="flex items-center gap-2 text-indigo-700"><Award aria-hidden="true" className="size-4" /><p className="text-[10px] font-bold uppercase tracking-[.08em]">Caso de líder vendedor</p></div>
          <p className="text-xs leading-relaxed text-slate-700">Cuando el líder vende directamente una cuenta, su beneficio asignado es <strong className="font-semibold text-indigo-900">{percent(SUPERVISION_RATE)} de Supervisión + {percent(SELLER_RATE)} de Vendedor = {percent(SUPERVISION_RATE + SELLER_RATE)} total.</strong></p>
        </article>
      </div>
      <article className="min-w-0">
        <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-xs font-bold text-slate-800">Desempeño por consultor del equipo</h3>
          <div className="flex items-center gap-3 sm:justify-end">
            <label className="sr-only" htmlFor="leader-consultant-search">Buscar ejecutivo</label>
            <input id="leader-consultant-search" type="search" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Buscar ejecutivo..." className="h-8 w-56 max-w-[55vw] rounded-md border border-slate-200 bg-white px-3 text-xs text-slate-800 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500" />
            <span aria-live="polite" className="shrink-0 text-[11px] text-slate-500"><span className="tabular-nums">{filteredConsultants.length}</span> {filteredConsultants.length === 1 ? 'ejecutivo' : 'ejecutivos'}</span>
          </div>
        </div>
        <div className="max-h-[270px] overflow-x-auto overflow-y-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[520px] text-left text-xs">
            <thead className="sticky top-0 z-10 border-b border-slate-200/80 bg-slate-50/95 text-[10px] uppercase tracking-[.06em] text-slate-500 backdrop-blur-sm">
              <tr>
                <th scope="col" className="px-4 py-2.5 font-bold">Ejecutivo</th>
                <th scope="col" className="px-4 py-2.5 text-right font-bold">Venta Total Equipo ({currency})</th>
                <th scope="col" className="px-4 py-2.5 text-right font-bold">Bono de Supervisión generado para el Líder ({currency})</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredConsultants.length > 0 ? filteredConsultants.map((consultant) => <tr key={consultant.name} className="transition-colors hover:bg-slate-50/80">
                <td className="px-4 py-2.5 font-medium text-slate-800">{consultant.name}</td>
                <td className="px-4 py-2.5 text-right tabular-nums text-slate-700">{money(consultant.sales)}</td>
                <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-slate-900">{money(consultant.sales * SUPERVISION_RATE)}</td>
              </tr>) : <tr><td colSpan={3} className="px-4 py-6 text-center text-xs text-slate-500">No se encontraron ejecutivos.</td></tr>}
            </tbody>
          </table>
        </div>
      </article>
    </div>}
  </section>
}
