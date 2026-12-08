import type { ConsultantProfile, Currency, PeriodOption, TeamScope } from '@/lib/individual-commission/types'
import { formatRate } from '@/lib/individual-commission/selectors'
import { SelectField } from './ui'

const currencyOptions: { value: Currency; label: string }[] = [
  { value: 'USD', label: '$ USD' },
  { value: 'VES', label: 'Bs.' },
]

const scopeOptions: { value: TeamScope; label: string }[] = [
  { value: 'individual', label: 'Mi Gestión Individual' },
  { value: 'equipo', label: 'Vista Consolidada de Mi Equipo' },
]

type ProfileHeaderProps = {
  profile: ConsultantProfile
  periodOptions: PeriodOption[]
  period: string
  onPeriodChange: (period: string) => void
  currency: Currency
  onCurrencyChange: (currency: Currency) => void
  bcvRate: number
  bcvSource: string
  scope: TeamScope
  onScopeChange: (scope: TeamScope) => void
}

export default function ProfileHeader({
  profile,
  periodOptions,
  period,
  onPeriodChange,
  currency,
  onCurrencyChange,
  bcvRate,
  bcvSource,
  scope,
  onScopeChange,
}: ProfileHeaderProps) {
  const isLeader = profile.role === 'LÍDER'
  const periodSelectOptions = periodOptions.map((option) => ({ value: option.code, label: option.label }))

  return (
    <section aria-label="Ficha del consultor y controles del tablero" className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:p-5 xl:flex-row xl:items-center xl:justify-between">
      <div className="flex min-w-0 items-center gap-4">
        <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full bg-[#1e2b58] text-sm font-bold tracking-wide text-white">{profile.initials}</span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold text-slate-900">{profile.fullName}</h2>
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-indigo-700">{profile.role}</span>
          </div>
          <dl className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-[11px] text-slate-500">
            <div className="flex gap-1.5"><dt>Código</dt><dd className="font-semibold text-slate-700">{profile.executiveCode}</dd></div>
            <div className="flex gap-1.5"><dt>Unidad de negocio</dt><dd className="font-semibold text-slate-700">{profile.businessUnit}</dd></div>
          </dl>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:flex xl:flex-wrap xl:items-end">
        <SelectField label="PERÍODO (YYYYMM)" value={period} options={periodSelectOptions} onChange={onPeriodChange} />
        <div className="flex min-w-0 flex-col gap-1.5">
          <span id="currency-toggle-label" className="text-[10px] font-bold tracking-[.08em] text-slate-500">MONEDA</span>
          <div role="group" aria-labelledby="currency-toggle-label" className="flex h-10 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
            {currencyOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={currency === option.value}
                onClick={() => onCurrencyChange(option.value)}
                className={`h-full min-w-16 rounded-md px-3 text-xs font-semibold transition ${currency === option.value ? 'bg-[#1e2b58] text-white shadow-sm' : 'text-slate-600 hover:bg-white'}`}
              >
                {option.label}
              </button>
            ))}
          </div>
          <span className="text-[10px] tabular-nums text-slate-500">Tasa referencial ({bcvSource}): 1 USD = Bs. {formatRate(bcvRate)}</span>
        </div>
        {isLeader && <SelectField label="ÁMBITO" value={scope} options={scopeOptions} onChange={onScopeChange} />}
      </div>
    </section>
  )
}
