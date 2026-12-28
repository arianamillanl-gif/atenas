import { AlertTriangle, Check, Clock, FileText, SlidersHorizontal, type LucideIcon } from 'lucide-react'
import type { ListSale } from '../list-data'

type Kpi = {
  label: string
  count: number
  amount: number
  icon: LucideIcon
  iconTone: string
  badgeTone: string
  amountTone: string
  // Inline color: globals.css sets an unlayered `* { border-color }` that overrides Tailwind border-color utilities.
  amountBorder?: string
  note?: string
}

const formatUsd = (value: number) => `${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD`

export default function KpiGrid({ sales }: { sales: ListSale[] }) {
  const total = sales.length
  const inCondition = (condition: ListSale['condition']) => sales.filter((s) => s.condition === condition)
  const sumAmount = (rows: ListSale[]) => rows.reduce((acc, row) => acc + row.amount, 0)
  const pctValue = (n: number) => (total > 0 ? (n / total) * 100 : 0).toFixed(1)

  const sin = inCondition('Sin Condiciones')
  const borrador = inCondition('En Borrador')
  const porAprobar = inCondition('Por aprobar')
  const aprobadas = inCondition('Vigente')
  const observadas = inCondition('Rechazada')
  const errores = sales.filter((s) => s.integration === 'Error')

  const kpis: Kpi[] = [
    {
      label: 'Sin condiciones',
      count: sin.length,
      amount: sumAmount(sin),
      icon: FileText,
      iconTone: 'bg-slate-100 text-slate-600',
      badgeTone: 'bg-slate-200/80 text-slate-600',
      amountTone: 'bg-slate-100 text-slate-800 border border-slate-200/80',
    },
    {
      label: 'En borrador',
      count: borrador.length,
      amount: sumAmount(borrador),
      icon: SlidersHorizontal,
      iconTone: 'bg-amber-100 text-amber-600',
      badgeTone: 'bg-amber-100 text-amber-700',
      amountTone: 'bg-amber-50 text-amber-900 border border-amber-200/80',
    },
    {
      label: 'Por aprobar',
      count: porAprobar.length,
      amount: sumAmount(porAprobar),
      icon: Clock,
      iconTone: 'bg-indigo-100 text-indigo-600',
      badgeTone: 'bg-indigo-100 text-indigo-700',
      amountTone: 'bg-indigo-50 text-indigo-900 border border-indigo-200/80',
    },
    {
      label: 'Ventas aprobadas',
      count: aprobadas.length,
      amount: sumAmount(aprobadas),
      icon: Check,
      iconTone: 'bg-emerald-100 text-emerald-600',
      badgeTone: 'bg-emerald-100 text-emerald-700',
      amountTone: 'bg-emerald-50 text-emerald-900 border border-emerald-200/80',
    },
    {
      label: 'Observadas / retenidas',
      count: observadas.length,
      amount: sumAmount(observadas),
      icon: AlertTriangle,
      iconTone: 'bg-orange-100 text-orange-600',
      badgeTone: 'bg-amber-400 text-slate-900',
      amountTone: 'bg-orange-50 text-orange-950 border border-orange-300',
      amountBorder: 'var(--color-orange-300, #fdba74)',
      note: 'Requieren atención',
    },
    {
      label: 'Error integración',
      count: errores.length,
      amount: sumAmount(errores),
      icon: AlertTriangle,
      iconTone: 'bg-rose-100 text-rose-600',
      badgeTone: 'bg-rose-100 text-rose-700',
      amountTone: 'bg-rose-50 text-rose-950 border border-rose-300',
      amountBorder: 'var(--color-rose-300, #fda4af)',
      note: 'Reintento disponible',
    },
  ]

  return (
    <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-3 xl:grid-cols-6" aria-label="Indicadores de estado">
      {kpis.map((kpi) => {
        const Icon = kpi.icon
        const pct = pctValue(kpi.count)
        return (
          <li key={kpi.label} className="flex h-full flex-col justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm">
            <div className="flex flex-col gap-2">
              <div className="flex items-start justify-between gap-2">
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${kpi.iconTone}`}>
                  <Icon size={15} aria-hidden="true" />
                </span>
                <span className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-1.5 py-0.5 text-[10px] font-medium leading-none tabular-nums ${kpi.badgeTone}`}>
                  {pct}%<span className="sr-only"> del total</span>
                </span>
              </div>
              <p className="line-clamp-2 min-h-[2rem] text-xs font-medium leading-tight text-slate-500">{kpi.label}</p>
            </div>
            <p className="my-1.5 text-xl font-bold leading-none text-slate-900 tabular-nums">{kpi.count}</p>
            <div className="flex min-h-[2.5rem] flex-col">
              <span
                className={`flex w-full items-center justify-end whitespace-nowrap rounded-md px-2 py-1 text-xs font-semibold tabular-nums ${kpi.amountTone}`}
                style={kpi.amountBorder ? { borderColor: kpi.amountBorder } : undefined}
              >
                {formatUsd(kpi.amount)}
              </span>
              {kpi.note && <p className="mt-0.5 text-[10px] leading-none text-slate-500">{kpi.note}</p>}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
