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

const trimDecimal = (value: number) => value.toFixed(1).replace(/\.0$/, '')

const formatAxisCurrency = (displayAmount: number, currency: EvolutionCurrency) => {
  const amount = safeNumber(displayAmount)
  const compact = amount >= 1_000_000_000 ? `${trimDecimal(amount / 1_000_000_000)}B`
    : amount >= 1_000_000 ? `${trimDecimal(amount / 1_000_000)}M`
      : amount >= 1_000 ? `${trimDecimal(amount / 1_000)}K`
        : `${Math.round(amount)}`
  return currency === 'USD' ? `$${compact}` : `Bs. ${compact}`
}

const formatShare = (value: number, total: number) => {
  if (total <= 0) return '0.0%'
  return `${((safeNumber(value) / total) * 100).toFixed(1)}%`
}

// Picks a 1 / 2 / 2.5 / 5 × 10ⁿ step so the axis reads in round numbers in the displayed currency.
const buildNiceTicks = (maxDisplayValue: number, targetSteps = 4) => {
  const max = Math.max(0, safeNumber(maxDisplayValue))
  if (max === 0) return [0, 1]
  const rawStep = max / targetSteps
  const magnitude = 10 ** Math.floor(Math.log10(rawStep))
  const step = ([1, 2, 2.5, 5, 10].find((factor) => factor * magnitude >= rawStep) ?? 10) * magnitude
  const steps = Math.max(1, Math.ceil(max / step))
  return Array.from({ length: steps + 1 }, (_, index) => index * step)
}

type SeriesKey = 'total' | EvolutionAreaKey

type EvolutionTooltipProps = {
  active?: boolean
  label?: string | number
  payload?: { dataKey?: string | number; value?: unknown; payload?: Partial<EvolutionRow> }[]
  totalLabel: string
  currency: EvolutionCurrency
  rate: number
  displayFactor: number
  highlighted: SeriesKey | null
}

function EvolutionTooltip({ active, label, payload, totalLabel, currency, rate, displayFactor, highlighted }: EvolutionTooltipProps) {
  if (!active || !payload?.length) return null
  const monthIndex = evolutionMonths.indexOf(String(label ?? ''))
  const monthLabel = monthIndex >= 0 ? `${evolutionMonthNames[monthIndex]} ${EVOLUTION_YEAR}` : String(label ?? '')
  const toData = (value: unknown) => safeNumber(value) / (displayFactor || 1)
  const monthTotal = toData(payload[0]?.payload?.total)
  const totalVisible = payload.some((entry) => entry.dataKey === 'total')
  const areaEntries = payload
    .filter((entry) => entry.dataKey !== 'total')
    .map((entry) => ({ area: evolutionAreas.find((area) => area.key === entry.dataKey), value: toData(entry.value) }))
    .filter((entry): entry is { area: (typeof evolutionAreas)[number]; value: number } => entry.area !== undefined)
    .sort((a, b) => b.value - a.value)
  const focusedArea = areaEntries.find(({ area }) => area.key === highlighted)

  return (
    <div className="w-72 rounded-xl border border-slate-200 bg-white p-3 text-xs shadow-lg">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{monthLabel}</p>
      <div className={`mt-2 flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 ${highlighted === 'total' || !focusedArea ? 'bg-slate-50' : ''}`}>
        <span className="flex items-center gap-1.5 font-semibold text-slate-900">
          <span aria-hidden="true" className="h-[3px] w-3.5 rounded-full" style={{ backgroundColor: TOTAL_COLOR, opacity: totalVisible ? 1 : 0.35 }} />
          {totalLabel}
        </span>
        <span className="font-bold tabular-nums text-slate-900">{formatCurrency(monthTotal, currency, rate)}</span>
      </div>
      {focusedArea && (
        <div className="mt-1.5 rounded-lg px-2 py-1.5" style={{ backgroundColor: `${focusedArea.area.color}12` }}>
          <div className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-1.5 font-semibold text-slate-900"><span aria-hidden="true" className="size-2 rounded-full" style={{ backgroundColor: focusedArea.area.color }} />{focusedArea.area.label}</span>
            <span className="font-bold tabular-nums text-slate-900">{formatCurrency(focusedArea.value, currency, rate)}</span>
          </div>
          <p className="mt-0.5 text-right text-[10px] tabular-nums text-slate-500">{formatShare(focusedArea.value, monthTotal)} del total del mes</p>
        </div>
      )}
      {areaEntries.length > 0 && (
        <>
          <div className="mt-2 flex items-center justify-between border-t border-slate-100 px-2 pt-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            <span>Área</span>
            <span>Monto · Peso</span>
          </div>
          <ul className="mt-1 flex flex-col">
            {areaEntries.map(({ area, value }) => (
              <li key={area.key} className={`flex items-center justify-between gap-3 rounded-md px-2 py-1 ${area.key === highlighted ? 'bg-slate-50 font-semibold text-slate-900' : 'text-slate-600'}`}>
                <span className="flex min-w-0 items-center gap-1.5"><span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ backgroundColor: area.color }} /><span className="truncate">{area.label}</span></span>
                <span className="flex shrink-0 items-baseline gap-2 tabular-nums">
                  <span className="text-slate-800">{formatCurrency(value, currency, rate)}</span>
                  <span className="w-10 text-right text-[10px] text-slate-500">{formatShare(value, monthTotal)}</span>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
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
  className?: string
}

export function MonthlyAreaEvolutionChart({ metric, title, description, year, month, areaSelection, scale, currency, rate, className = '' }: MonthlyAreaEvolutionChartProps) {
  const gradientId = useId().replaceAll(':', '')
  const [showTotal, setShowTotal] = useState(true)
  const [hiddenAreas, setHiddenAreas] = useState<EvolutionAreaKey[]>([])
  const [highlighted, setHighlighted] = useState<SeriesKey | null>(null)

  const scopedAreas = useMemo(() => {
    if (areaSelection.length === 0) return evolutionAreas.map((area) => area.key)
    const keys = new Set(areaSelection.flatMap((option) => areaScopeByFilterOption[option] ?? []))
    return evolutionAreas.filter((area) => keys.has(area.key)).map((area) => area.key)
  }, [areaSelection])
  const totalLabel = areaSelection.length === 0 ? 'Total Compañía' : 'Total áreas filtradas'
  const displayFactor = currency === 'USD' ? 1 : Math.max(0, safeNumber(rate)) || 1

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
  const legendAreas = evolutionAreas.filter((area) => scopedAreas.includes(area.key))
  const isTotalOnly = showTotal && visibleAreas.length === 0
  const isAreasOnly = !showTotal && visibleAreas.length === legendAreas.length
  const isAll = showTotal && visibleAreas.length === legendAreas.length
  const lastRow = data.at(-1)
  const previousRow = data.at(-2)
  const growth = lastRow && previousRow && previousRow.total > 0 ? ((lastRow.total - previousRow.total) / previousRow.total) * 100 : null
  const hasValues = data.some((row) => row.total > 0)
  const nothingVisible = !showTotal && visibleAreas.length === 0

  // Chart values are kept in the displayed currency so axis ticks land on round numbers.
  const displayData = useMemo(() => data.map((row) => {
    const next = { ...row }
    ;(Object.keys(next) as (keyof EvolutionRow)[]).forEach((key) => {
      if (key !== 'month') next[key] = safeNumber(row[key]) * displayFactor
    })
    return next
  }), [data, displayFactor])
  const yTicks = useMemo(() => {
    const visibleKeys: SeriesKey[] = [...(showTotal ? ['total' as const] : []), ...visibleAreas.map((area) => area.key)]
    const maxValue = displayData.reduce((max, row) => Math.max(max, ...visibleKeys.map((key) => safeNumber(row[key]))), 0)
    return buildNiceTicks(maxValue * 1.05)
  }, [displayData, showTotal, visibleAreas])

  const chartConfig = useMemo(() => ({
    total: { label: totalLabel, color: TOTAL_COLOR },
    ...Object.fromEntries(evolutionAreas.map((area) => [area.key, { label: area.label, color: area.color }])),
  }) satisfies ChartConfig, [totalLabel])

  const setView = (view: 'total' | 'areas' | 'all') => {
    setShowTotal(view !== 'areas')
    setHiddenAreas(view === 'total' ? evolutionAreas.map((area) => area.key) : [])
    setHighlighted(null)
  }
  const toggleArea = (key: EvolutionAreaKey) => setHiddenAreas((current) => current.includes(key) ? current.filter((item) => item !== key) : [...current, key])
  const seriesOpacity = (key: SeriesKey) => (highlighted === null || highlighted === key ? 1 : 0.18)

  const legendChips: { key: SeriesKey; label: string; color: string; active: boolean; onToggle: () => void }[] = [
    { key: 'total', label: totalLabel, color: TOTAL_COLOR, active: showTotal, onToggle: () => setShowTotal((current) => !current) },
    ...legendAreas.map((area) => ({ key: area.key, label: area.label, color: area.color, active: !hiddenAreas.includes(area.key), onToggle: () => toggleArea(area.key) })),
  ]

  return (
    <section aria-label={title} className={`flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:p-5 ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <div className="min-w-0 flex-1">
          <h2 className="text-balance text-sm font-bold text-slate-900">{title}</h2>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-500">{description} · {currency}</p>
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          {growth !== null && (
            <span title="Variación del último mes frente al anterior" className={`rounded-full px-2.5 py-1 text-[10px] font-bold tabular-nums ${growth >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
              {growth >= 0 ? '+' : ''}{growth.toFixed(1)}%
            </span>
          )}
          <div role="group" aria-label={`Vista de ${title}`} className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            {([['total', 'Total', isTotalOnly], ['areas', 'Por área', isAreasOnly], ['all', 'Ambos', isAll]] as const).map(([view, label, active]) => (
              <button key={view} type="button" aria-pressed={active} onClick={() => setView(view)} className={`h-7 rounded-md px-2.5 transition ${active ? 'bg-[#1e2b58] text-white shadow-sm' : 'text-slate-600 hover:bg-white hover:text-slate-900'}`}>
                <span className="text-[11px] font-semibold">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div role="group" aria-label="Series visibles" className="flex flex-wrap items-center gap-2" onMouseLeave={() => setHighlighted(null)}>
        {legendChips.map((chip) => (
          <button
            key={chip.key}
            type="button"
            aria-pressed={chip.active}
            onClick={chip.onToggle}
            onMouseEnter={() => setHighlighted(chip.active ? chip.key : null)}
            onFocus={() => setHighlighted(chip.active ? chip.key : null)}
            onBlur={() => setHighlighted(null)}
            className={`inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-200 ${chip.active ? 'border-slate-200 bg-white text-slate-700 shadow-xs hover:border-slate-300' : 'border-dashed border-slate-200 bg-slate-50 text-slate-400 hover:text-slate-500'}`}
          >
            {chip.key === 'total'
              ? <span aria-hidden="true" className="h-[3px] w-3.5 shrink-0 rounded-full" style={{ backgroundColor: chip.active ? chip.color : 'transparent', boxShadow: chip.active ? undefined : `inset 0 0 0 1px ${chip.color}` }} />
              : <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ backgroundColor: chip.active ? chip.color : 'transparent', boxShadow: chip.active ? undefined : `inset 0 0 0 1.5px ${chip.color}` }} />}
            <span className={`whitespace-nowrap text-[11px] leading-none ${chip.key === 'total' ? 'font-semibold' : 'font-medium'}`}>{chip.label}</span>
          </button>
        ))}
      </div>

      {!hasValues || nothingVisible ? (
        <div role="status" className="flex h-[280px] items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-6 text-center">
          <p className="text-pretty text-xs leading-relaxed text-slate-500">
            {nothingVisible ? 'Activa al menos una serie en la leyenda para ver la evolución.' : 'No hay movimientos para los filtros aplicados en este período.'}
          </p>
        </div>
      ) : (
        <ChartContainer config={chartConfig} className="h-[280px] w-full aspect-auto">
          <ComposedChart data={displayData} margin={{ left: 4, right: 16, top: 12, bottom: 4 }} onMouseLeave={() => setHighlighted(null)}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={TOTAL_COLOR} stopOpacity={0.14} />
                <stop offset="95%" stopColor={TOTAL_COLOR} stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="3 4" />
            <XAxis dataKey="month" tickLine={false} axisLine={{ stroke: '#e2e8f0' }} tickMargin={10} padding={{ left: 12, right: 12 }} tick={{ fill: '#64748b', fontSize: 11 }} />
            <YAxis width={68} tickLine={false} axisLine={false} tickMargin={8} ticks={yTicks} domain={[0, yTicks.at(-1) ?? 1]} interval={0} allowDecimals={false} tick={{ fill: '#94a3b8', fontSize: 10 }} tickFormatter={(value) => formatAxisCurrency(safeNumber(value), currency)} />
            <Tooltip cursor={{ stroke: '#cbd5e1', strokeDasharray: '3 3' }} content={<EvolutionTooltip totalLabel={totalLabel} currency={currency} rate={rate} displayFactor={displayFactor} highlighted={highlighted} />} />
            {showTotal && (
              <Area
                type="monotone"
                dataKey="total"
                name={totalLabel}
                stroke={TOTAL_COLOR}
                strokeWidth={3}
                strokeOpacity={seriesOpacity('total')}
                fill={`url(#${gradientId})`}
                fillOpacity={highlighted === null || highlighted === 'total' ? 1 : 0.3}
                dot={{ r: 3, fill: TOTAL_COLOR, strokeWidth: 0, fillOpacity: seriesOpacity('total') }}
                activeDot={{ r: 5, stroke: '#ffffff', strokeWidth: 2 }}
                isAnimationActive={false}
              />
            )}
            {visibleAreas.map((area) => (
              <Line
                key={area.key}
                type="monotone"
                dataKey={area.key}
                name={area.label}
                stroke={area.color}
                strokeWidth={highlighted === area.key ? 2.75 : 1.75}
                strokeOpacity={seriesOpacity(area.key)}
                dot={{ r: 2, fill: area.color, strokeWidth: 0, fillOpacity: seriesOpacity(area.key) }}
                activeDot={{ r: 4, stroke: '#ffffff', strokeWidth: 2 }}
                onMouseEnter={() => setHighlighted(area.key)}
                onMouseLeave={() => setHighlighted(null)}
                isAnimationActive={false}
              />
            ))}
          </ComposedChart>
        </ChartContainer>
      )}
    </section>
  )
}
