import { useId, type ReactNode } from 'react'
import type { ActivationStatus, CollectionTrigger } from '@/lib/individual-commission/types'

type PanelProps = { title: string; description?: string; action?: ReactNode; className?: string; children: ReactNode }

export function Panel({ title, description, action, className = '', children }: PanelProps) {
  const headingId = useId()
  return (
    <section aria-labelledby={headingId} className={`overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}>
      <header className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <h2 id={headingId} className="text-sm font-bold text-slate-800">{title}</h2>
          {description && <p className="mt-1 text-xs text-slate-500">{description}</p>}
        </div>
        {action}
      </header>
      {children}
    </section>
  )
}

type SelectOption<T extends string> = { value: T; label: string }
type SelectFieldProps<T extends string> = { label: string; value: T; options: readonly SelectOption<T>[]; onChange: (value: T) => void }

export function SelectField<T extends string>({ label, value, options, onChange }: SelectFieldProps<T>) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5">
      <span className="text-[10px] font-bold tracking-[.08em] text-slate-500">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
        className="h-10 min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
      >
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
  )
}

const activationTone: Record<ActivationStatus, string> = {
  ACTIVADA: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  PENDIENTE_COBRO: 'bg-amber-50 text-amber-800 ring-amber-600/20',
  CONGELADA_MORA: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  ANULADA: 'bg-slate-100 text-slate-600 ring-slate-500/20',
}

export function ActivationBadge({ status }: { status: ActivationStatus }) {
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ${activationTone[status]}`}>{status}</span>
}

const triggerTone: Record<CollectionTrigger, string> = {
  'Cobrado -> Libera Comisión': 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  'En Tiempo -> Pendiente': 'bg-amber-50 text-amber-800 ring-amber-600/20',
  'Mora > 60 Días -> Congela Comisión': 'bg-rose-50 text-rose-700 ring-rose-600/20',
}

export function TriggerBadge({ trigger }: { trigger: CollectionTrigger }) {
  return <span className={`inline-flex max-w-[260px] rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ${triggerTone[trigger]}`}>{trigger}</span>
}
