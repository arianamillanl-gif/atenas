'use client'

import { AlertTriangle, Check, CircleDollarSign, Printer } from 'lucide-react'
import { ExportReportsMenu } from '@/components/executive/ExportReportsMenu'

const reconciliations = [
  { client: 'Grupo Andino S.A.', bank: 842500, applied: 842500, commission: 691200, status: 'Cuadrado' },
  { client: 'Inversiones Litoral', bank: 615000, applied: 598000, commission: 488400, status: 'Descalce' },
  { client: 'Red Médica Nacional', bank: 496000, applied: 496000, commission: 412600, status: 'Cuadrado' },
  { client: 'Constructora Norte', bank: 278000, applied: 278000, commission: 227000, status: 'Cuadrado' },
  { client: 'Logística Integral', bank: 200000, applied: 165500, commission: 168000, status: 'Retenido' },
]

const money = (amount: number) => `$${amount.toLocaleString('en-US')}`
const totals = reconciliations.reduce((acc, row) => ({
  bank: acc.bank + row.bank,
  applied: acc.applied + row.applied,
  commission: acc.commission + row.commission,
}), { bank: 0, applied: 0, commission: 0 })

const metrics = [
  { label: 'Ingresos recibidos', value: totals.bank, note: 'Depósitos conciliados', icon: CircleDollarSign },
  { label: 'Aplicado a CxC', value: totals.applied, note: 'Aplicaciones registradas', icon: Check },
  { label: 'Comisión activada', value: totals.commission, note: 'Cálculo del período', icon: CircleDollarSign },
]

const executiveExportFilters = { year: 2026, month: 7, area: 'Todos', commissionType: 'Todos', commissionStatus: 'Todos', rate: 36.5 }
const EXPORT_USER = 'María González'

const statusClasses: Record<string, string> = {
  Cuadrado: 'bg-emerald-50 text-emerald-700',
  Descalce: 'bg-amber-50 text-amber-800',
  Retenido: 'bg-rose-50 text-rose-700',
}

export default function ExecutiveCommissionView() {
  const difference = totals.bank - totals.applied

  return <div className="mx-auto flex max-w-[1600px] flex-col gap-5 p-4 md:p-7">
    <section className="flex flex-col justify-between gap-4 rounded-2xl bg-[#1e2b58] px-6 py-5 text-white shadow-sm md:flex-row md:items-center">
      <div>
        <p className="mb-1 text-[10px] font-bold uppercase tracking-[.16em] text-indigo-200">BSC · COMISIONES</p>
        <h1 className="text-xl font-bold tracking-tight">Resumen Ejecutivo de Comisiones</h1>
        <p className="mt-1 text-xs leading-relaxed text-slate-200">Estado consolidado de ingresos, aplicaciones y comisiones · Julio 2026</p>
      </div>
      <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
        <ExportReportsMenu baseFilters={executiveExportFilters} user={EXPORT_USER} />
        <button onClick={() => window.print()} className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 text-xs font-medium text-white transition hover:bg-white/20">
          <Printer className="size-4" aria-hidden="true" />Exportar PDF
        </button>
      </div>
    </section>

    <section aria-label="Indicadores ejecutivos" className="grid grid-cols-1 gap-3 md:grid-cols-3">
      {metrics.map(({ label, value, note, icon: Icon }) => <article key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600"><Icon className="size-4" aria-hidden="true" /></span><span className="text-xs font-semibold text-slate-600">{label}</span></div>
        <strong className="my-2 block text-2xl font-bold tracking-tight tabular-nums text-slate-900">{money(value)}</strong>
        <span className="text-[11px] text-slate-400">{note}</span>
      </article>)}
    </section>

    <section aria-labelledby="executive-reconciliation-heading" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <header className="flex flex-col gap-3 border-b border-slate-100 p-4 md:flex-row md:items-center md:justify-between md:px-5">
        <div><h2 id="executive-reconciliation-heading" className="text-base font-bold text-slate-900">Conciliación por cliente</h2><p className="mt-1 text-xs text-slate-500">Vista general del cierre de comisiones</p></div>
        <div role="status" className="inline-flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900"><AlertTriangle className="size-4 shrink-0" aria-hidden="true" />Diferencia pendiente: {money(difference)}</div>
      </header>
      <div className="overflow-x-auto"><table className="w-full min-w-[680px] border-collapse text-left"><thead className="bg-slate-50"><tr>{['Cliente', 'Ingreso bancario', 'Aplicación CxC', 'Comisión', 'Estado'].map((heading) => <th key={heading} className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{heading}</th>)}</tr></thead><tbody>{reconciliations.map((row) => <tr key={row.client} className="border-t border-slate-100"><th scope="row" className="px-4 py-3.5 text-xs font-semibold text-slate-800">{row.client}</th><td className="px-4 py-3.5 text-xs tabular-nums text-slate-700">{money(row.bank)}</td><td className="px-4 py-3.5 text-xs tabular-nums text-slate-700">{money(row.applied)}</td><td className="px-4 py-3.5 text-xs font-semibold tabular-nums text-slate-900">{money(row.commission)}</td><td className="px-4 py-3.5"><span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusClasses[row.status]}`}>{row.status}</span></td></tr>)}</tbody></table></div>
    </section>
  </div>
}
