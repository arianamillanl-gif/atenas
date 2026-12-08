import { CircleCheck, CircleDollarSign, Clock3, Snowflake, type LucideIcon } from 'lucide-react'
import type { Currency, KpiMetric } from '@/lib/individual-commission/types'
import { formatAmount } from '@/lib/individual-commission/selectors'

const kpiStyles: Record<KpiMetric['id'], { icon: LucideIcon; tone: string }> = {
  generada: { icon: CircleDollarSign, tone: 'bg-slate-100 text-slate-600' },
  activada: { icon: CircleCheck, tone: 'bg-emerald-50 text-emerald-700' },
  pendiente: { icon: Clock3, tone: 'bg-amber-50 text-amber-700' },
  congelada: { icon: Snowflake, tone: 'bg-sky-50 text-sky-700' },
}

type KpiCardsProps = { metrics: KpiMetric[]; currency: Currency; bcvRate: number }

export default function KpiCards({ metrics, currency, bcvRate }: KpiCardsProps) {
  return (
    <section aria-labelledby="kpi-heading" className="flex flex-col gap-3">
      <h2 id="kpi-heading" className="sr-only">Indicadores personales de comisiones</h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => {
          const { icon: Icon, tone } = kpiStyles[metric.id]
          return (
            <article key={metric.id} className="flex min-h-[132px] min-w-0 flex-col rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
              <div className="flex items-center gap-2.5">
                <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${tone}`}><Icon aria-hidden="true" className="size-4" /></span>
                <h3 className="min-w-0 text-[11px] font-semibold leading-4 text-slate-600">{metric.label}</h3>
              </div>
              <strong className="mt-2 text-xl font-semibold tabular-nums tracking-tight text-slate-900">{formatAmount(metric.amountUsd, currency, bcvRate)}</strong>
              <p className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-2 text-[10px] text-slate-500">
                <span>{metric.cases} {metric.cases === 1 ? 'caso' : 'casos'}</span>
                <span className="tabular-nums">{metric.id === 'generada' ? 'Base del periodo' : `${metric.sharePercent.toFixed(1)}% de la generada`}</span>
              </p>
            </article>
          )
        })}
      </div>
    </section>
  )
}
