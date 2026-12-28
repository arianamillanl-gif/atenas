import { AlertTriangle, Check, Clock, FileText, SlidersHorizontal, type LucideIcon } from 'lucide-react'
import type { ListSale } from '../list-data'

type Kpi = {
  label: string
  count: number
  amount: number
  icon: LucideIcon
  iconTone: string
  badgeTone: string
  note?: string
}

const formatUsd = (value: number) => `${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD`

export default function KpiGrid({ sales }: { sales: ListSale[] }) {
  const total = sales.length
  const inCondition = (condition: ListSale['condition']) => sales.filter((s) => s.condition === condition)
  const sumAmount = (rows: ListSale[]) => rows.reduce((acc, row) => acc + row.amount, 0)
  const pct = (n: number) => `${(total > 0 ? (n / total) * 100 : 0).toFixed(1)}% del total`

  const sin = inCondition('Sin Condiciones')
  const borrador = inCondition('En Borrador')
  const porAprobar = inCondition('Por aprobar')
  const aprobadas = inCondition('Vigente')
  const observadas = inCondition('Rechazada')
  const errores = sales.filter((s) => s.integration === 'Error')

  const kpis: Kpi[] = [
    { label: 'Sin condiciones', count: sin.length, amount: sumAmount(sin), icon: FileText, iconTone: 'bg-slate-100 text-slate-600', badgeTone: 'bg-slate-200/80 text-slate-600' },
    { label: 'En borrador', count: borrador.length, amount: sumAmount(borrador), icon: SlidersHorizontal, iconTone: 'bg-amber-100 text-amber-600', badgeTone: 'bg-amber-100 text-amber-700' },
    { label: 'Por aprobar', count: porAprobar.length, amount: sumAmount(porAprobar), icon: Clock, iconTone: 'bg-indigo-100 text-indigo-600', badgeTone: 'bg-indigo-100 text-indigo-700' },
    { label: 'Ventas aprobadas', count: aprobadas.length, amount: sumAmount(aprobadas), icon: Check, iconTone: 'bg-emerald-100 text-emerald-600', badgeTone: 'bg-emerald-100 text-emerald-700' },
    { label: 'Observadas / retenidas', count: observadas.length, amount: sumAmount(observadas), icon: AlertTriangle, iconTone: 'bg-orange-100 text-orange-600', badgeTone: 'bg-amber-400 text-slate-900', note: 'Requieren atención' },
    { label: 'Error integración', count: errores.length, amount: sumAmount(errores), icon: AlertTriangle, iconTone: 'bg-rose-100 text-rose-600', badgeTone: 'bg-rose-100 text-rose-700', note: 'Reintento disponible' },
  ]

  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6" aria-label="Indicadores de estado">
      {kpis.map((kpi) => {
        const Icon = kpi.icon
        return (
          <li key={kpi.label} className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm xl:p-3.5">
            <div className="flex items-center gap-2.5">
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${kpi.iconTone}`}>
                <Icon size={17} aria-hidden="true" />
              </span>
              <p className="text-xs font-medium leading-snug text-slate-500 text-pretty">{kpi.label}</p>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-2xl font-bold text-slate-900 tabular-nums">{kpi.count}</span>
              <span className="whitespace-nowrap text-xs font-semibold text-slate-800 tabular-nums sm:text-sm">{formatUsd(kpi.amount)}</span>
            </div>
            <div className="mt-auto flex flex-col items-start">
              <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium tabular-nums ${kpi.badgeTone}`}>
                {pct(kpi.count)}
              </span>
              {kpi.note && <p className="mt-1 text-xs text-slate-600">{kpi.note}</p>}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
