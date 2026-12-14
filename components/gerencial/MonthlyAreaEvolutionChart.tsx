'use client'

import { useId, useMemo, useState } from 'react'
import { Area, CartesianGrid, ComposedChart, Line, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartContainer, type ChartConfig } from '@/components/ui/chart'

export type EvolutionMetric = 'sales' | 'commissions'
export type EvolutionCurrency = 'USD' | 'Bs.'

const evolutionAreas = [
  { key: 'comercialA', label: 'Comercial A', color: '#2563eb', share: 0.26 },
  { key: 'comercialB', label: 'Comercial B', color: '#0891b2', share: 0.21 },
  { key: 'consumerInsights', label: 'Consumer Insights', color: '#7c3aed', share: 0.16 },
  { key: 'healthIntelligence', label: 'Health Intelligence', color: '#db2777', share: 0.14 },
  { key: 'geomarketing', label: 'Geomarketing', color: '#16a34a', share: 0.1 },
  { key: 'retailServices', label: 'Retail Services', color: '#ea580c', share: 0.13 },
] as const

type EvolutionAreaKey = (typeof evolutionAreas)[number]['key']
type EvolutionRow = { month: string; total: number } & Record<EvolutionAreaKey, number>

const TOTAL_COLOR = '#1e2b58'
const evolutionMonths = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul']
const evolutionMonthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio']
const EVOLUTION_YEAR = '2026'

const companyTotals: Record<EvolutionMetric, number[]> = {
  sales: [12480000, 13150000, 12210000, 13960000, 14620000, 16180000, 17350000],
  commissions: [1740000, 1820000, 1690000, 1940000, 2030000, 2260000, 2431500],
}

// Mock breakdown until the monthly per-area feed exists: deterministic shares that always add up to the company total.
const areaMonthlyValues = (metric: EvolutionMetric) => companyTotals[metric].map((total, monthIndex) => {
  const weights = evolutionAreas.map((area, areaIndex) => {
    if (area.key === 'geomarketing' && monthIndex === 0) return 0
    return area.share * (1 + 0.08 * Math.sin(monthIndex * 1.3 + areaIndex * 2.1 + (metric === 'sales' ? 0.6 : 0)))
  })
  const weightTotal = weights.reduce((sum, weight) => sum + weight, 0) || 1
  const values = weights.map((weight) => Math.round((total * weight) / weightTotal))
  const lastIndex = values.length - 1
  values[lastIndex] = total - values.slice(0, lastIndex).reduce((sum, value) => sum + value, 0)
  return values
})

const areaValuesByMetric: Record<EvolutionMetric, number[][]> = {
  sales: areaMonthlyValues('sales'),
  commissions: areaMonthlyValues('commissions'),
}

const areaScopeByFilterOption: Record<string, EvolutionAreaKey[]> = {
  'Gerencia Comercial Retail': ['comercialA'],
  'Gerencia Comercial Corporativa': ['comercialB'],
  'Consumer Insights (Retail Service)': ['consumerInsights', 'retailServices'],
  'Health Intelligence (Medicamentos)': ['healthIntelligence'],
  Geomarketing: ['geomarketing'],
}

const safeNumber = (value: unknown) => {
  const parsed = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

const formatCurrency = (value: number, currency: EvolutionCurrency, rate: number) => currency === 'USD'
  ? `$${Math.round(safeNumber(value)).toLocaleString('en-US')}`
  : `Bs. ${Math.round(safeNumber(value) * rate).toLocaleString('es-VE')}`

const formatCompactCurrency = (value: number, currency: EvolutionCurrency, rate: number) => {
  const amount = safeNumber(value) * (currency === 'USD' ? 1 : rate)
  const compact = amount >= 1_000_000 ? `${(amount / 1_000_000).toFixed(1)}M` : amount >= 1_000 ? `${Math.round(amount / 1_000)}K` : `${Math.round(amount)}`
  return currency === 'USD' ? `$${compact}` : `Bs. ${compact}`
}

type EvolutionTooltipProps = {
  active?: boolean
  label?: string | number
  payload?: { dataKey?: string | number; value?: unknown }[]
  totalLabel: string
  currency: EvolutionCurrency
  rate: number
}

function EvolutionTooltip({ active, label, payload, totalLabel, currency, rate }: EvolutionTooltipProps) {
  if (!active || !payload?.length) return null
  const monthIndex = evolutionMonths.indexOf(String(label ?? ''))
  const monthLabel = monthIndex >= 0 ? `${evolutionMonthNames[monthIndex]} ${EVOLUTION_YEAR}` : String(label ?? '')
  const totalEntry = payload.find((entry) => entry.dataKey === 'total')
  const areaEntries = payload
    .filter((entry) => entry.dataKey !== 'total')
    .map((entry) => ({ area: evolutionAreas.find((area) => area.key === entry.dataKey), value: safeNumber(entry.value) }))
    .filter((entry): entry is { area: (typeof evolutionAreas)[number]; value: number } => entry.area !== undefined)
    .sort((a, b) => b.value - a.value)
  return (
    <div className="min-w-56 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs shadow-lg">
      <p className="mb-2 font-semibold text-slate-900">{monthLabel}</p>
      {totalEntry && (
        <div className="mb-1.5 flex items-center justify-between gap-4 border-b border-slate-100 pb-1.5">
          <span className="flex items-center gap-1.5 font-semibold text-slate-900"><span aria-hidden="true" className="h-0.5 w-3 rounded-full" style={{ backgroundColor: TOTAL_COLOR }} />{totalLabel}</span>
          <span className="font-bold tabular-nums text-slate-900">{formatCurrency(safeNumber(totalEntry.value), currency, rate)}</span>
        </div>
      )}
      <ul className="flex flex-col gap-1">
        {areaEntries.map(({ area, value }) => (
          <li key={area.key} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-slate-600"><span aria-hidden="true" className="size-2 rounded-full" style={{ backgroundColor: area.color }} />{area.label}</span>
            <span className="tabular-nums text-slate-800">{formatCurrency(value, currency, rate)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

type MonthlyAreaEvolutionChartProps = {
  metric: EvolutionMetric
  title: string
  description: string
  year: string
  month: string
  areaSelection: string[]
  scale: number
  currency: EvolutionCurrency
  rate: number
}

export function MonthlyAreaEvolutionChart({ metric, title, description, year, month, areaSelection, scale, currency, rate }: MonthlyAreaEvolutionChartProps) {
  const gradientId = useId().replaceAll(':', '')
  const [showTotal, setShowTotal] = useState(true)
  const [hiddenAreas, setHiddenAreas] = useState<EvolutionAreaKey[]>([])

  const scopedAreas = useMemo(() => {
    if (areaSelection.length === 0) return evolutionAreas.map((area) => area.key)
    const keys = new Set(areaSelection.flatMap((option) => areaScopeByFilterOption[option] ?? []))
    return evolutionAreas.filter((area) => keys.has(area.key)).map((area) => area.key)
  }, [areaSelection])
  const totalLabel = areaSelection.length === 0 ? 'Total Compañía' : 'Total áreas filtradas'

  const data = useMemo<EvolutionRow[]>(() => {
    const hasYear = year === 'Todos' || year === EVOLUTION_YEAR
    if (!hasYear) return []
    const lastMonthIndex = month === 'Todos' || year === 'Todos' ? evolutionMonths.length - 1 : evolutionMonthNames.indexOf(month)
    if (lastMonthIndex < 0) return []
    const safeScale = Math.max(0, safeNumber(scale))
    return evolutionMonths.slice(0, lastMonthIndex + 1).map((monthLabel, monthIndex) => {
      const row = { month: monthLabel, total: 0 } as EvolutionRow
      evolutionAreas.forEach((area, areaIndex) => {
        const value = scopedAreas.includes(area.key) ? Math.round(safeNumber(areaValuesByMetric[metric][monthIndex]?.[areaIndex]) * safeScale) : 0
        row[area.key] = value
        row.total += value
      })
      return row
    })
  }, [metric, month, scale, scopedAreas, year])

  const visibleAreas = evolutionAreas.filter((area) => scopedAreas.includes(area.key) && !hiddenAreas.includes(area.key))
  const isTotalOnly = showTotal && visibleAreas.length === 0
  const isAreasOnly = !showTotal && visibleAreas.length === scopedAreas.length
  const isAll = showTotal && visibleAreas.length === scopedAreas.length
  const lastRow = data.at(-1)
  const previousRow = data.at(-2)
  const growth = lastRow && previousRow && previousRow.total > 0 ? ((lastRow.total - previousRow.total) / previousRow.total) * 100 : null
  const hasValues = data.some((row) => row.total > 0)
  const nothingVisible = !showTotal && visibleAreas.length === 0

  const chartConfig = useMemo(() => ({
    total: { label: totalLabel, color: TOTAL_COLOR },
    ...Object.fromEntries(evolutionAreas.map((area) => [area.key, { label: area.label, color: area.color }])),
  }) satisfies ChartConfig, [totalLabel])

  const setView = (view: 'total' | 'areas' | 'all') => {
    setShowTotal(view !== 'areas')
    setHiddenAreas(view === 'total' ? evolutionAreas.map((area) => area.key) : [])
  }
  const toggleArea = (key: EvolutionAreaKey) => setHiddenAreas((current) => current.includes(key) ? current.filter((item) => item !== key) : [...current, key])

  return (
    <section aria-label={title} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:p-5">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-slate-900">{title}</h2>
          <p className="mt-1 text-[11px] text-slate-500">{description} · {currency}</p>
        </div>
        <div className="flex items-center gap-2">
          {growth !== null && (
            <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold tabular-nums ${growth >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
              {growth >= 0 ? '+' : ''}{growth.toFixed(1)}%
            </span>
          )}
          <div role="group" aria-label={`Vista de ${title}`} className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            {([['total', 'Total', isTotalOnly], ['areas', 'Por área', isAreasOnly], ['all', 'Ambos', isAll]] as const).map(([view, label, active]) => (
              <button key={view} type="button" aria-pressed={active} onClick={() => setView(view)} className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${active ? 'bg-[#1e2b58] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div role="group" aria-label="Series visibles" className="mb-3 flex flex-wrap gap-1.5">
        <button type="button" aria-pressed={showTotal} onClick={() => setShowTotal((current) => !current)} className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${showTotal ? 'border-[#1e2b58] bg-[#1e2b58]/5 text-[#1e2b58]' : 'border-slate-200 text-slate-400 line-through decoration-slate-300'}`}>
          <span aria-hidden="true" className="h-[3px] w-3.5 rounded-full" style={{ backgroundColor: showTotal ? TOTAL_COLOR : '#cbd5e1' }} />
          {totalLabel}
        </button>
        {evolutionAreas.filter((area) => scopedAreas.includes(area.key)).map((area) => {
          const isVisible = !hiddenAreas.includes(area.key)
          return (
            <button key={area.key} type="button" aria-pressed={isVisible} onClick={() => toggleArea(area.key)} className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${isVisible ? 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50' : 'border-slate-200 text-slate-400 line-through decoration-slate-300'}`}>
              <span aria-hidden="true" className="size-2 rounded-full" style={{ backgroundColor: isVisible ? area.color : '#cbd5e1' }} />
              {area.label}
            </button>
          )
        })}
      </div>

      {!hasValues || nothingVisible ? (
        <div role="status" className="flex h-[260px] items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-6 text-center">
          <p className="text-pretty text-xs leading-relaxed text-slate-500">
            {nothingVisible ? 'Activa al menos una serie en la leyenda para ver la evolución.' : 'No hay movimientos para los filtros aplicados en este período.'}
          </p>
        </div>
      ) : (
        <ChartContainer config={chartConfig} className="h-[260px] w-full aspect-auto">
          <ComposedChart data={data} margin={{ left: 0, right: 12, top: 8, bottom: 0 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={TOTAL_COLOR} stopOpacity={0.16} />
                <stop offset="95%" stopColor={TOTAL_COLOR} stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 10 }} />
            <YAxis width={64} tickLine={false} axisLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} tickFormatter={(value) => formatCompactCurrency(safeNumber(value), currency, rate)} />
            <Tooltip content={<EvolutionTooltip totalLabel={totalLabel} currency={currency} rate={rate} />} />
            {showTotal && <Area type="monotone" dataKey="total" name={totalLabel} stroke={TOTAL_COLOR} strokeWidth={3} fill={`url(#${gradientId})`} dot={{ r: 3, fill: TOTAL_COLOR, strokeWidth: 0 }} activeDot={{ r: 5 }} isAnimationActive={false} />}
            {visibleAreas.map((area) => (
              <Line key={area.key} type="monotone" dataKey={area.key} name={area.label} stroke={area.color} strokeWidth={1.75} dot={{ r: 2, fill: area.color, strokeWidth: 0 }} activeDot={{ r: 4 }} isAnimationActive={false} />
            ))}
          </ComposedChart>
        </ChartContainer>
      )}
    </section>
  )
}
