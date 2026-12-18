import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

const TINTS = {
  slate: 'bg-slate-100 text-[#1E2B58]',
  indigo: 'bg-indigo-50 text-indigo-600',
  amber: 'bg-amber-50 text-amber-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  rose: 'bg-rose-50 text-rose-600',
} as const

export type KpiTint = keyof typeof TINTS

/** Mismo sistema visual que las tarjetas de BSC Comisiones, con divisor y pie a dos lados. */
export default function PoteKpiCard({
  icon: Icon,
  tint,
  label,
  labelFor,
  children,
  footerLeft,
  footerRight,
  live,
}: {
  icon: LucideIcon
  tint: KpiTint
  label: string
  /** Si la tarjeta contiene un input, el rótulo se renderiza como <label>. */
  labelFor?: string
  children: ReactNode
  footerLeft: ReactNode
  footerRight: ReactNode
  live?: boolean
}) {
  const Label = labelFor ? 'label' : 'span'
  return (
    <article className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition-all duration-200 hover:shadow-md" aria-live={live ? 'polite' : undefined}>
      <div className="flex items-center gap-3">
        <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${TINTS[tint]}`}><Icon className="size-4" aria-hidden="true" /></span>
        <Label htmlFor={labelFor} className="text-left text-xs font-semibold leading-tight text-slate-600">{label}</Label>
      </div>
      <div className="my-2 flex min-h-9 items-center">{children}</div>
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-3 text-[11px]">
        <span className="truncate text-slate-400">{footerLeft}</span>
        <span className="shrink-0 font-semibold">{footerRight}</span>
      </div>
    </article>
  )
}
