'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  ArrowUp,
  BarChart3,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  Download,
  Grid2X2,
  Search,
  X,
  SlidersHorizontal,
  Maximize2,
  ArrowDownWideNarrow,
  ArrowDownAZ,
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Pie,
  PieChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  ChartContainer,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { MonthlyAreaEvolutionChart } from '@/components/gerencial/MonthlyAreaEvolutionChart'
import { ALL_AREAS_OPTION, areaFilterGroups, formatAreaSelection, getAreaLabel, isAllAreasSelection, matchesAreaSelection, toggleAreaOption } from '@/lib/area-catalog'

type DashboardFilters = {
  year: string
  month: string
  area: string[]
  line: string
  beneficiary: string[]
  type: string
  status: string
}

type SelectFilterProps = {
  label: string
  value: string
  options: string[]
  onChange: (value: string) => void
}

const beneficiaryAliases: Record<string, string> = {
  'María Fernanda Ruiz': 'María F. Ruiz',
  'Ana Sofía Torres': 'Ana S. Torres',
}
const matchesBeneficiarySelection = (selected: string[], beneficiary?: string) => (
  selected.length === 0 || (beneficiary !== undefined && (selected.includes(beneficiary) || selected.includes(beneficiaryAliases[beneficiary] ?? '')))
)
const formatBeneficiarySelection = (selected: string[]) => (
  selected.length === 0 ? 'Todos' : selected.length === 1 ? selected[0] : `${selected.length} Beneficiarios`
)
const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
const closedPeriodsByYear: Record<string, string[]> = {
  '2026': monthNames.slice(0, 7),
  '2025': monthNames,
}
const periodYears = Object.keys(closedPeriodsByYear).sort((a, b) => Number(b) - Number(a))

const matchesPeriodSelection = (year: string, month: string, period: string) => {
  if (year === 'Todos') return true
  const [rowMonth, rowYear] = period.split(' ')
  return rowYear === year && (month === 'Todos' || rowMonth === month)
}

const formatPeriodSelection = (year: string, month: string) => {
  if (year === 'Todos') return 'Histórico (todos los años)'
  if (month === 'Todos') return `${year} · Acumulado anual`
  return `${month} ${year}`
}

const commissionTypes = ['Venta Nueva', 'Renovación', 'Conja', 'Evento (conexiones internas)', 'Gerencial (2,5%)']

// Maps catalog options to the type names still used by the mock data.
const commissionTypeScope: Record<string, string[]> = {
  'Gerencial (2,5%)': ['Gerencial'],
}

const matchesCommissionType = (selected: string, type: string | string[]) => {
  if (selected === 'Todos' || !commissionTypes.includes(selected)) return true
  const scope = commissionTypeScope[selected] ?? [selected]
  return (Array.isArray(type) ? type : [type]).some((value) => scope.includes(value))
}
const commissionStatuses = ['ACTIVADA', 'GENERADA', 'NO_PAGADERA', 'ANULADA', 'PAGADA']

const paidCommissions = [
  { area: 'Comercial', beneficiary: 'María F. Ruiz', type: 'Renovación', amount: 284500 },
  { area: 'Servicio', beneficiary: 'Ana S. Torres', type: 'On Hand', amount: 156800 },
]

const kpis = [
  { label: 'Pendientes de Activación', value: '$439,700', badge: '3 casos', context: 'Activación', tone: 'text-slate-500 bg-slate-100', icon: Activity },
  { label: 'En Revisión', value: '$2,431,500', badge: '5 casos', context: 'Validación', tone: 'text-amber-700 bg-amber-50', icon: Search },
  { label: 'Observadas', value: '$1,820,100', badge: '2 casos', context: 'Con alertas', tone: 'text-rose-700 bg-rose-50', icon: AlertTriangle },
  { label: 'Listas para Aprobación', value: '$1,987,200', badge: '5 casos', context: 'Aprobación', tone: 'text-emerald-700 bg-emerald-50', icon: Check },
  { label: 'Pendientes de Pago', value: '$439,700', badge: '2 casos', context: 'Pago pendiente', tone: 'text-orange-700 bg-orange-50', icon: CircleDollarSign },
  { label: 'Pagadas', value: '$441,300', badge: '2 casos', context: 'USD acumulado', tone: 'text-emerald-700 bg-emerald-50', icon: Check },
  { label: 'Congelado / Diferido', value: '$167,100', badge: '1 caso', context: 'En espera', tone: 'text-violet-700 bg-violet-50', icon: AlertTriangle },
  { label: 'Condición Global Vesper / Calidad', value: '91.4%', badge: '10 casos', context: 'Obj. ≥ 95%', tone: 'text-blue-800 bg-blue-50', icon: BarChart3 },
]

const exceptions = [
  { code: 'EXC-CON-01', title: 'Diferencias de conciliación', cases: 112, priority: 'Alta', amount: '$127,400', detail: 'Diferencias entre cobros aplicados, facturas y monto conciliado.' },
  { code: 'EXC-PPA-02', title: 'Comisiones con pagos parciales', cases: 75, priority: 'Alta', amount: '$89,600', detail: 'Cobros parciales requieren recalcular la comisión liberable.' },
  { code: 'EXC-CAD-03', title: 'Cobros adelantados con comisión diferida', cases: 41, priority: 'Media', amount: '$54,200', detail: 'El cobro anticipado requiere validación antes de liberar la comisión.' },
  { code: 'EXC-MPG-04', title: 'Multipagos', cases: 28, priority: 'Media', amount: '$32,800', detail: 'Múltiples movimientos asociados a una misma factura.' },
  { code: 'EXC-PEN-05', title: 'Pagos englobados', cases: 16, priority: 'Media', amount: '$21,400', detail: 'Pagos agrupados que necesitan asignación a cuentas por cobrar.' },
]

const closingProgress = [
  { label: 'Listas para aprobación', count: '742', percent: 78.5, amount: '$1,860,097', color: '#16845b' },
  { label: 'Observadas', count: '101', percent: 12.1, amount: '$318,027', color: '#e7a928' },
  { label: 'Pendientes de ajuste', count: '48', percent: 3.6, amount: '$87,534', color: '#8b5cf6' },
  { label: 'Excluidas del cierre', count: '37', percent: 5.8, amount: '$165,842', color: '#94a3b8' },
]

const hierarchyRows = [
  { client: 'Nuciven - Sindoni', beneficiary: 'Ariana Manriquez', manager: 'Carlos Tovar', leader: 'Ariana Manriquez', executive: 'Maria Jose Hernández', roles: ['LÍDER', 'VENDEDOR'], sale: 125000, share: 10, collection: 'Conciliado' },
  { client: 'Nuciven - Sindoni', beneficiary: 'Maria Jose Hernández', manager: 'Carlos Tovar', leader: 'Ariana Manriquez', executive: 'Maria Jose Hernández', roles: ['VENDEDOR'], sale: 98500, share: 20, collection: 'Conciliado' },
  { client: 'Nuciven - Sindoni', beneficiary: 'Angela Alguacil', manager: 'Carlos Tovar', leader: 'Ariana Manriquez', executive: 'Angela Alguacil', roles: ['VENDEDOR'], sale: 73500, share: 70, collection: 'Pendiente' },
  { client: 'Grupo Andino S.A.', beneficiary: 'Carlos Tovar', manager: 'Carlos Tovar', leader: 'Rafael Rojas', executive: 'Carlos Tovar', roles: ['GERENTE'], sale: 284500, share: 70, collection: 'Conciliado' },
  { client: 'Grupo Andino S.A.', beneficiary: 'Rafael Rojas', manager: 'Carlos Tovar', leader: 'Rafael Rojas', executive: 'Rafael Rojas', roles: ['LÍDER'], sale: 284500, share: 20, collection: 'Conciliado' },
  { client: 'Grupo Andino S.A.', beneficiary: 'Angela Alguacil', manager: 'Carlos Tovar', leader: 'Rafael Rojas', executive: 'Angela Alguacil', roles: ['VENDEDOR'], sale: 284500, share: 10, collection: 'Conciliado' },
  { client: 'Inversiones Litoral', beneficiary: 'María Fernanda Ruiz', manager: 'Patricia Salas', leader: 'Ariana Manriquez', executive: 'María Fernanda Ruiz', roles: ['GERENTE', 'VENDEDOR'], sale: 198240, share: 70, collection: 'En revisión' },
  { client: 'Inversiones Litoral', beneficiary: 'Ariana Manriquez', manager: 'Patricia Salas', leader: 'Ariana Manriquez', executive: 'Ariana Manriquez', roles: ['LÍDER'], sale: 198240, share: 20, collection: 'Conciliado' },
  { client: 'Red Médica Nacional', beneficiary: 'Maria Jose Hernández', manager: 'Patricia Salas', leader: 'Rafael Rojas', executive: 'Maria Jose Hernández', roles: ['VENDEDOR'], sale: 156800, share: 10, collection: 'Pendiente' },
]

const beneficiaryData = [
  { name: 'María Fernanda Ruiz', area: 'Comercial', amount: 780400, commissionTypes: ['Renovación'], commissionStatuses: ['ACTIVADA'] },
  { name: 'Carlos Mendoza', area: 'Operaciones', amount: 624180, commissionTypes: ['Venta Nueva'], commissionStatuses: ['GENERADA'] },
  { name: 'Ana Sofía Torres', area: 'Servicio', amount: 488900, commissionTypes: ['On Hand'], commissionStatuses: ['ACTIVADA'] },
  { name: 'Luis Ramírez', area: 'Comercial', amount: 314650, commissionTypes: ['Gerencial'], commissionStatuses: ['NO_PAGADERA'] },
  { name: 'Equipo gerencial', area: 'Marketing', amount: 223370, commissionTypes: ['Geomarketing'], commissionStatuses: ['ANULADA'] },
]

const typeData = [
  { name: 'Renovación', value: 34, fill: 'var(--color-renovacion)' },
  { name: 'Venta Nueva', value: 27, fill: 'var(--color-ventaNueva)' },
  { name: 'On Hand', value: 18, fill: 'var(--color-onHand)' },
  { name: 'Gerencial', value: 13, fill: 'var(--color-gerencial)' },
  { name: 'Geomarketing', value: 8, fill: 'var(--color-geomarketing)' },
]

const impactRows = [
  { name: 'Grupo Andino S.A.', type: 'Cliente', amount: 284500, area: 'Comercial', line: 'Consultoría', beneficiary: 'María F. Ruiz', commissionType: 'Renovación', commissionStatus: 'ACTIVADA', period: 'Julio 2026' },
  { name: 'Inversiones Litoral', type: 'Cliente', amount: 198240, area: 'Operaciones', line: 'Venta Nueva', beneficiary: 'Carlos Mendoza', commissionType: 'Venta Nueva', commissionStatus: 'GENERADA', period: 'Julio 2026' },
  { name: 'Red Médica Nacional', type: 'Servicio', amount: 156800, area: 'Servicio', line: 'On Hand', beneficiary: 'Ana S. Torres', commissionType: 'On Hand', commissionStatus: 'ACTIVADA', period: 'Julio 2026' },
  { name: 'Constructora Norte', type: 'Cliente', amount: 94120, area: 'Comercial', line: 'Gerencial', beneficiary: 'Luis Ramírez', commissionType: 'Gerencial', commissionStatus: 'NO_PAGADERA', period: 'Julio 2026' },
  { name: 'Logística Integral', type: 'Servicio', amount: 72900, area: 'Marketing', line: 'Geomarketing', beneficiary: 'María F. Ruiz', commissionType: 'Geomarketing', commissionStatus: 'ANULADA', period: 'Julio 2026' },
]

const traceability = [
  { label: 'Venta', records: 248, alerts: 12, complete: 95 },
  { label: 'Factura / CxC', records: 235, alerts: 18, complete: 92 },
  { label: 'Cobro', records: 198, alerts: 9, complete: 95 },
  { label: 'Regla Comisión', records: 189, alerts: 14, complete: 89 },
  { label: 'Estado de la Comisión', records: 175, alerts: 14, complete: 92 },
]

const tableRows = [
  { client: 'Grupo Andino S.A.', area: 'Comercial', beneficiary: 'María F. Ruiz', type: 'Renovación', sale: '$284,500', invoice: 'Emitida', payment: 'Conciliado', rule: 'AT-REN-04', state: 'Conciliado', commissionStatus: 'ACTIVADA' },
  { client: 'Inversiones Litoral', area: 'Operaciones', beneficiary: 'Carlos Mendoza', type: 'Venta Nueva', sale: '$198,240', invoice: 'Emitida', payment: 'Parcial', rule: 'AT-VN-11', state: 'Pendiente', commissionStatus: 'GENERADA' },
  { client: 'Red Médica Nacional', area: 'Servicio', beneficiary: 'Ana S. Torres', type: 'On Hand', sale: '$156,800', invoice: 'Emitida', payment: 'Conciliado', rule: 'AT-OH-02', state: 'Conciliado', commissionStatus: 'ACTIVADA' },
  { client: 'Constructora Norte', area: 'Comercial', beneficiary: 'Luis Ramírez', type: 'Gerencial', sale: '$94,120', invoice: 'Pendiente', payment: 'Pendiente', rule: 'AT-GER-09', state: 'Con excepciones', commissionStatus: 'NO_PAGADERA' },
  { client: 'Logística Integral', area: 'Marketing', beneficiary: 'María F. Ruiz', type: 'Geomarketing', sale: '$72,900', invoice: 'Emitida', payment: 'Conciliado', rule: 'AT-GEO-07', state: 'Conciliado', commissionStatus: 'ANULADA' },
]

const beneficiaryConfig = { amount: { label: 'Comisión', color: 'var(--chart-1)' } } satisfies ChartConfig
const areaConfig = { amount: { label: 'Comisión', color: 'var(--chart-2)' } } satisfies ChartConfig
const typeConfig = {
  renovacion: { label: 'Renovación', color: 'var(--chart-1)' },
  ventaNueva: { label: 'Venta Nueva', color: 'var(--chart-2)' },
  onHand: { label: 'On Hand', color: 'var(--chart-3)' },
  gerencial: { label: 'Gerencial', color: 'var(--chart-4)' },
  geomarketing: { label: 'Geomarketing', color: 'var(--chart-5)' },
} satisfies ChartConfig

const vertexSales = [
  { product: 'Consultoría ERP – Fase I', vertex: 'Consultoría y Tecnología', classification: 'Dentro del vértice', salesCount: 18, amount: 284500, area: 'Comercial', line: 'Consultoría', beneficiary: 'María F. Ruiz', commissionType: 'Renovación', commissionStatus: 'ACTIVADA', period: 'Julio 2026' },
  { product: 'Licencia SaaS Atenas Cloud', vertex: 'Tecnología', classification: 'Dentro del vértice', salesCount: 12, amount: 198240, area: 'Operaciones', line: 'Venta Nueva', beneficiary: 'Carlos Mendoza', commissionType: 'Venta Nueva', commissionStatus: 'GENERADA', period: 'Julio 2026' },
  { product: 'Soporte y Mantenimiento Anual', vertex: 'Tecnología', classification: 'Dentro del vértice', salesCount: 9, amount: 156800, area: 'Servicio', line: 'On Hand', beneficiary: 'Ana S. Torres', commissionType: 'On Hand', commissionStatus: 'ACTIVADA', period: 'Julio 2026' },
  { product: 'Auditoría Fiscal Preventiva', vertex: 'Asesoría Tributaria', classification: 'Fuera del vértice', salesCount: 4, amount: 94120, area: 'Comercial', line: 'Gerencial', beneficiary: 'Luis Ramírez', commissionType: 'Gerencial', commissionStatus: 'NO_PAGADERA', period: 'Julio 2026' },
  { product: 'Capacitación In-Company', vertex: 'Formación Corporativa', classification: 'Dentro del vértice', salesCount: 6, amount: 72900, area: 'Marketing', line: 'Geomarketing', beneficiary: 'María F. Ruiz', commissionType: 'Geomarketing', commissionStatus: 'ANULADA', period: 'Julio 2026' },
  { product: 'Outsourcing Contable Mensual', vertex: 'Servicios Contables', classification: 'Fuera del vértice', salesCount: 8, amount: 112400, area: 'Finanzas', line: 'Consultoría', beneficiary: 'Ana S. Torres', commissionType: 'Renovación', commissionStatus: 'PAGADA', period: 'Julio 2026' },
]

const vertexPotRows = [
  { beneficiary: 'María F. Ruiz', amount: 42800, area: 'Comercial', line: 'Consultoría', commissionType: 'Renovación', commissionStatus: 'ACTIVADA', period: 'Julio 2026' },
  { beneficiary: 'Carlos Mendoza', amount: 31500, area: 'Operaciones', line: 'Venta Nueva', commissionType: 'Venta Nueva', commissionStatus: 'GENERADA', period: 'Julio 2026' },
  { beneficiary: 'Ana S. Torres', amount: 18750, area: 'Servicio', line: 'On Hand', commissionType: 'On Hand', commissionStatus: 'ACTIVADA', period: 'Julio 2026' },
]

const vertexColors = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)']
const USD_TO_BS_REFERENCE_RATE = 36.5
const formatMoney = (value: number) => `$${value.toLocaleString('en-US')}`

const exceptionClientRecords: Record<string, { client: string; cases: number; amount: number }[]> = {
  'Diferencias de conciliación': [
    { client: 'Grupo Andino S.A.', cases: 38, amount: 44200 },
    { client: 'Inversiones Litoral', cases: 31, amount: 35800 },
    { client: 'Red Médica Nacional', cases: 25, amount: 28600 },
    { client: 'Constructora Norte', cases: 18, amount: 18800 },
  ],
  'Comisiones con pagos parciales': [
    { client: 'Inversiones Litoral', cases: 29, amount: 34600 },
    { client: 'Logística Integral', cases: 26, amount: 31200 },
    { client: 'Grupo Andino S.A.', cases: 20, amount: 23800 },
  ],
  'Cobros adelantados con comisión diferida': [
    { client: 'Red Médica Nacional', cases: 22, amount: 29400 },
    { client: 'Constructora Norte', cases: 19, amount: 24800 },
  ],
  Multipagos: [
    { client: 'Grupo Andino S.A.', cases: 16, amount: 18900 },
    { client: 'Logística Integral', cases: 12, amount: 13900 },
  ],
  'Pagos englobados': [
    { client: 'Constructora Norte', cases: 9, amount: 12100 },
    { client: 'Inversiones Litoral', cases: 7, amount: 9300 },
  ],
}

const formatCaseCount = (count: number) => `${count} ${count === 1 ? 'caso' : 'casos'}`
const exceptionPriorityTone: Record<string, { icon: string; badge: string }> = {
  Alta: { icon: 'bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-100', badge: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-100' },
  Media: { icon: 'bg-amber-50 text-amber-600', badge: 'bg-amber-50 text-amber-800' },
}

type CancelledSaleRecord = { client?: string | null; status?: string | null; sales?: number | null; amount?: number | null }

const cancelledSalesRecords: CancelledSaleRecord[] = [
  { client: 'Grupo Andino S.A.', status: 'Cancelada', sales: 4, amount: 18450 },
  { client: 'Inversiones Litoral', status: 'Cancelada', sales: 3, amount: 12780 },
  { client: 'Red Médica Nacional', status: 'Cancelada', sales: 2, amount: 9320 },
  { client: 'Constructora Norte', status: 'Cancelada', sales: 2, amount: 6150 },
  { client: 'Logística Integral', status: 'Cancelada', sales: 1, amount: 3480 },
]

const CANCELLED_SALES_INITIAL_ROWS = 6

const normalizeSearchText = (value?: string | null) => (value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
const formatVertexMoney = (value: number, currency: 'USD' | 'Bs.') => currency === 'USD'
  ? `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  : `Bs. ${(value * USD_TO_BS_REFERENCE_RATE).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

const filterFieldClassName = 'flex min-w-[135px] flex-1 flex-col sm:max-w-[240px] xl:max-w-none'
const filterLabelClassName = 'mb-1 truncate text-xs font-semibold text-slate-900'
const filterControlClassName = 'h-9 w-full appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-8 text-xs text-slate-700 outline-none transition focus:border-[#1e2b58] focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400'

function FilterChevron() {
  return <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-2.5 top-2.5 size-4 text-slate-400" />
}

function SelectFilter({ label, value, options, onChange }: SelectFilterProps) {
  return (
    <label className={filterFieldClassName}>
      <span className={filterLabelClassName}>{label}</span>
      <span className="relative">
        <select value={value} onChange={(event) => onChange(event.target.value)} className={filterControlClassName}>
          {options.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
        <FilterChevron />
      </span>
    </label>
  )
}

function PeriodFilter({ year, month, onChange }: { year: string; month: string; onChange: (value: { year: string; month: string }) => void }) {
  const isHistorical = year === 'Todos'
  const months = isHistorical ? [] : closedPeriodsByYear[year] ?? []
  return (
    <>
      <label className="flex min-w-[80px] flex-[0.7] flex-col">
        <span className={filterLabelClassName}>Año</span>
        <span className="relative">
          <select
            value={year}
            onChange={(event) => {
              const nextYear = event.target.value
              const nextMonths = closedPeriodsByYear[nextYear] ?? []
              onChange({ year: nextYear, month: nextYear === 'Todos' || !nextMonths.includes(month) ? 'Todos' : month })
            }}
            className={`${filterControlClassName} tabular-nums`}
          >
            <option value="Todos">Todos</option>
            {periodYears.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
          <FilterChevron />
        </span>
      </label>
      <label className="flex min-w-[100px] flex-[0.8] flex-col">
        <span className={filterLabelClassName}>Mes</span>
        <span className="relative">
          <select
            value={isHistorical ? 'Todos' : month}
            disabled={isHistorical}
            title={isHistorical ? 'Selecciona un año para filtrar por mes' : undefined}
            onChange={(event) => onChange({ year, month: event.target.value })}
            className={filterControlClassName}
          >
            <option value="Todos">Todos</option>
            {months.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
          <FilterChevron />
        </span>
      </label>
    </>
  )
}

function AppliedFiltersSummary({ filters }: { filters: DashboardFilters }) {
  const items = [
    ['Año', filters.year],
    ['Mes', filters.year === 'Todos' ? 'Todos' : filters.month],
    ['Área', formatAreaSelection(filters.area)],
    ['Solución comercial', filters.line],
    ['Beneficiario', formatBeneficiarySelection(filters.beneficiary)],
    ['Tipo de comisión', filters.type],
    ['Estado de comisión', filters.status === 'Todos' ? 'Todos' : formatCommissionStatus(filters.status)],
  ]
  return (
    <p aria-live="polite" className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs tabular-nums text-slate-500">
      <span className="font-medium text-slate-600">Filtro aplicado:</span>
      {items.map(([label, value], index) => (
        <span key={label} className="inline-flex items-center gap-1.5">
          {index > 0 && <span aria-hidden="true">·</span>}
          <span>{label}: {value}</span>
        </span>
      ))}
    </p>
  )
}

function AreaMultiSelectFilter({ selected, onChange }: { selected: string[]; onChange: (value: string[]) => void }) {
  const safeSelected = Array.isArray(selected) ? selected : []
  const isAll = isAllAreasSelection(safeSelected)
  const checkboxClassName = (checked: boolean) => `flex size-4 shrink-0 items-center justify-center rounded-[5px] border transition-colors ${checked ? 'border-[#1A1446] bg-[#1A1446] text-white' : 'border-slate-300 bg-white'}`
  return (
    <div className={filterFieldClassName}>
      <span id="area-filter-label" className={filterLabelClassName}>Área</span>
      <DropdownMenu>
        <DropdownMenuTrigger aria-labelledby="area-filter-label" className="relative flex h-9 w-full items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 pr-8 text-left text-xs text-slate-700 outline-none transition focus:border-[#1e2b58] focus:ring-2 focus:ring-indigo-100 data-popup-open:border-[#1e2b58]">
          <span className="min-w-0 flex-1 truncate text-xs text-slate-700">{isAll ? ALL_AREAS_OPTION : safeSelected.length === 1 ? safeSelected[0] : 'Áreas seleccionadas'}</span>
          {safeSelected.length > 1 && <span className="shrink-0 rounded-full bg-[#1A1446] px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-white">{safeSelected.length}</span>}
          <FilterChevron />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="z-30 w-80 min-w-(--anchor-width) rounded-xl border border-[#E2E8F0] bg-white p-1.5 shadow-lg">
          <DropdownMenuItem
            role="menuitemcheckbox"
            aria-checked={isAll}
            closeOnClick={false}
            onClick={() => onChange([])}
            className="gap-2.5 rounded-lg px-2 py-2 text-xs font-semibold text-slate-800 focus:bg-slate-50 focus:text-slate-900"
          >
            <span aria-hidden="true" className={checkboxClassName(isAll)}>{isAll && <Check className="size-3" strokeWidth={3} />}</span>
            <span className="min-w-0 flex-1 truncate">{ALL_AREAS_OPTION}</span>
          </DropdownMenuItem>
          {areaFilterGroups.map((group) => (
            <DropdownMenuGroup key={group.label}>
              <DropdownMenuSeparator className="my-1 bg-slate-100" />
              <DropdownMenuLabel className="px-2 pb-1 pt-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">{group.label}</DropdownMenuLabel>
              {group.options.map((option) => {
                const isChecked = safeSelected.includes(option.value)
                return (
                  <DropdownMenuItem
                    key={option.value}
                    role="menuitemcheckbox"
                    aria-checked={isChecked}
                    closeOnClick={false}
                    onClick={() => onChange(toggleAreaOption(safeSelected, option.value))}
                    className="gap-2.5 rounded-lg px-2 py-2 text-xs text-slate-700 focus:bg-slate-50 focus:text-slate-900"
                  >
                    <span aria-hidden="true" className={checkboxClassName(isChecked)}>{isChecked && <Check className="size-3" strokeWidth={3} />}</span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate">{option.value}</span>
                      {option.hint && <span className="truncate text-[10px] leading-4 text-slate-400">{option.hint}</span>}
                    </span>
                  </DropdownMenuItem>
                )
              })}
            </DropdownMenuGroup>
          ))}
          <DropdownMenuSeparator className="my-1 bg-slate-100" />
          <div className="flex items-center justify-between gap-2 px-2 py-1">
            <span className="text-[10px] tabular-nums text-slate-500">{isAll ? 'Todas las áreas' : `${safeSelected.length} ${safeSelected.length === 1 ? 'seleccionada' : 'seleccionadas'}`}</span>
            <button type="button" onClick={() => onChange([])} disabled={isAll} className="rounded-md px-2 py-1 text-slate-500 transition hover:bg-slate-100 disabled:opacity-40"><span className="text-[11px] font-semibold">Limpiar</span></button>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

const beneficiaryFilterOptions = Array.from(new Set(tableRows.map((row) => row.beneficiary))).sort((a, b) => a.localeCompare(b, 'es'))
const BENEFICIARY_SEARCH_THRESHOLD = 5

function BeneficiaryMultiSelectFilter({ selected, options, onChange }: { selected: string[]; options: string[]; onChange: (value: string[]) => void }) {
  const [query, setQuery] = useState('')
  const visibleOptions = options.filter((option) => option.toLowerCase().includes(query.trim().toLowerCase()))
  const toggleOption = (option: string) => {
    const next = selected.includes(option) ? selected.filter((item) => item !== option) : [...selected, option]
    onChange(next.length === options.length ? [] : next)
  }
  return (
    <div className={filterFieldClassName}>
      <span id="beneficiary-filter-label" className={filterLabelClassName}>Beneficiario</span>
      <div className="relative">
        <DropdownMenu onOpenChange={(open) => { if (!open) setQuery('') }}>
          <DropdownMenuTrigger aria-labelledby="beneficiary-filter-label" className={`relative flex h-9 w-full items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-left text-xs text-slate-700 outline-none transition focus:border-[#1e2b58] focus:ring-2 focus:ring-indigo-100 data-popup-open:border-[#1e2b58] pr-8`}>
            <span className="min-w-0 flex-1 truncate text-xs text-slate-700">{formatBeneficiarySelection(selected)}</span>
            {selected.length <= 1 && <FilterChevron />}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="z-30 w-72 min-w-(--anchor-width) rounded-xl border border-[#E2E8F0] bg-white p-1.5 shadow-lg">
            {options.length > BENEFICIARY_SEARCH_THRESHOLD && (
              <label className="mb-1 flex h-8 items-center gap-2 rounded-lg border border-slate-200 px-2.5 text-slate-400 focus-within:border-[#1e2b58]">
                <Search aria-hidden="true" className="size-3.5 shrink-0" />
                <input
                  aria-label="Buscar beneficiario"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={(event) => event.stopPropagation()}
                  placeholder="Buscar beneficiario..."
                  className="min-w-0 flex-1 bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400"
                />
              </label>
            )}
            <DropdownMenuItem
              role="menuitemcheckbox"
              aria-checked={selected.length === 0}
              closeOnClick={false}
              onClick={() => onChange([])}
              className="gap-2.5 rounded-lg px-2 py-2 text-xs text-slate-700 focus:bg-slate-50 focus:text-slate-900"
            >
              <span aria-hidden="true" className={`flex w-4 h-4 shrink-0 items-center justify-center rounded-[5px] border transition-colors ${selected.length === 0 ? 'border-[#1A1446] bg-[#1A1446] text-white' : 'border-slate-300 bg-white'}`}>
                {selected.length === 0 && <Check className="size-3" strokeWidth={3} />}
              </span>
              <span className="min-w-0 flex-1 truncate font-medium">Todos</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="my-1 bg-slate-100" />
            <div className="max-h-60 overflow-y-auto">
              {visibleOptions.map((option) => {
                const isChecked = selected.includes(option)
                return (
                  <DropdownMenuItem
                    key={option}
                    role="menuitemcheckbox"
                    aria-checked={isChecked}
                    closeOnClick={false}
                    onClick={() => toggleOption(option)}
                    className="gap-2.5 rounded-lg px-2 py-2 text-xs text-slate-700 focus:bg-slate-50 focus:text-slate-900"
                  >
                    <span aria-hidden="true" className={`flex w-4 h-4 shrink-0 items-center justify-center rounded-[5px] border transition-colors ${isChecked ? 'border-[#1A1446] bg-[#1A1446] text-white' : 'border-slate-300 bg-white'}`}>
                      {isChecked && <Check className="size-3" strokeWidth={3} />}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{option}</span>
                  </DropdownMenuItem>
                )
              })}
              {visibleOptions.length === 0 && <p className="px-2 py-3 text-center text-xs text-slate-400">Sin coincidencias</p>}
            </div>
            <DropdownMenuSeparator className="my-1 bg-slate-100" />
            <div className="flex items-center justify-between gap-2 px-2 py-1">
              <span className="text-[10px] tabular-nums text-slate-500">{selected.length} de {options.length} seleccionados</span>
              <button type="button" onClick={() => onChange([])} disabled={selected.length === 0} className="rounded-md px-2 py-1 text-slate-500 transition hover:bg-slate-100 disabled:opacity-40"><span className="text-[11px] font-semibold">Limpiar</span></button>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
        {selected.length > 1 && (
          <button type="button" onClick={() => onChange([])} aria-label="Limpiar selección de beneficiarios" title="Limpiar selección" className="absolute right-2 top-1/2 flex size-5 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-[#1A1446]">
            <X aria-hidden="true" className="size-3" />
          </button>
        )}
      </div>
    </div>
  )
}

function formatCommissionStatus(status: string) {
  const labels: Record<string, string> = {
    ACTIVADA: 'Activada',
    GENERADA: 'Generada',
    NO_PAGADERA: 'No pagadera',
    ANULADA: 'Anulada',
    PAGADA: 'Pagada',
  }
  return labels[status] ?? status.toLowerCase().replaceAll('_', ' ')
}

type AnalyticsSort = 'amount' | 'alpha'
type AnalyticsRow = { name: string; amount?: number; value?: number; [key: string]: string | number | string[] | undefined }

function downloadAnalyticsCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const content = [headers, ...rows].map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob([`\uFEFF${content}`], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function ChartCard({ title, children, filters, rows, sortMode, onSort, exportData, filename, className = '' }: {
  title: string
  children: React.ReactNode
  className?: string
  filters: DashboardFilters
  rows: AnalyticsRow[]
  sortMode: AnalyticsSort
  onSort: (mode: AnalyticsSort) => void
  exportData: () => void
  filename: string
}) {
  const [isExpanded, setIsExpanded] = useState(false)
  const amountKey = rows.some((row) => row.amount !== undefined) ? 'amount' : 'value'
  const activeFilters = `Período: ${formatPeriodSelection(filters.year, filters.month)} · Área: ${formatAreaSelection(filters.area)} · Solución comercial: ${filters.line} · Beneficiario: ${formatBeneficiarySelection(filters.beneficiary)} · Tipo: ${filters.type} · Estado: ${filters.status === 'Todos' ? 'Todos' : formatCommissionStatus(filters.status)}`
  return (
    <section className={`min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:p-5 ${className}`}>
      <header className="mb-2 flex min-w-0 items-center justify-between gap-3">
        <h3 className="min-w-0 truncate text-sm font-bold text-slate-900">{title}</h3>
        <DropdownMenu>
          <DropdownMenuTrigger aria-label="Opciones de vista y exportación" title="Opciones de vista y exportación" className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#1E2B58] outline-none transition-colors hover:border-[#93C5FD] hover:bg-[#EFF6FF] focus-visible:ring-2 focus-visible:ring-[#93C5FD]">
            <SlidersHorizontal aria-hidden="true" className="size-[15px]" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="z-30 min-w-[210px] rounded-xl border border-[#E2E8F0] bg-white py-1.5 shadow-lg">
            <DropdownMenuItem className="gap-2 text-xs text-slate-700" onClick={() => setIsExpanded(true)}><Maximize2 className="size-4 text-slate-400" />Ver en pantalla completa</DropdownMenuItem>
            <DropdownMenuItem className="gap-2 text-xs text-slate-700" onClick={exportData}>Exportar datos (CSV)</DropdownMenuItem>
            <DropdownMenuSeparator className="bg-slate-100" />
            <DropdownMenuGroup>
              <DropdownMenuLabel className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">ORDENAR POR</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={sortMode} onValueChange={(value) => onSort(value as AnalyticsSort)}>
                <DropdownMenuRadioItem value="amount" className="gap-2 text-xs text-slate-700 data-checked:text-[#1E2B58]"><ArrowDownWideNarrow className="size-4" />Mayor monto</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="alpha" className="gap-2 text-xs text-slate-700 data-checked:text-[#1E2B58]"><ArrowDownAZ className="size-4" />Alfabético</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>
      {children}
      <Dialog open={isExpanded} onOpenChange={setIsExpanded}>
        <DialogContent className="h-[88vh] w-[calc(100vw-2rem)] max-w-6xl overflow-y-auto border border-slate-200 bg-white p-5 text-slate-900 sm:!max-w-[calc(100vw-2rem)] md:p-7">
          <DialogHeader className="border-b border-slate-100 pb-3">
            <DialogTitle className="text-base font-bold">{title}</DialogTitle>
            <DialogDescription>{activeFilters} · Orden: {sortMode === 'amount' ? 'Mayor monto' : 'Alfabético'}</DialogDescription>
          </DialogHeader>
          <div className="py-1">{children}</div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead><tr className="border-b border-slate-100 text-left text-[10px] uppercase tracking-wider text-slate-400"><th className="py-2 font-medium">Elemento</th><th className="py-2 text-right font-medium">{amountKey === 'amount' ? 'Monto' : 'Porcentaje'}</th></tr></thead>
              <tbody>{rows.map((row) => <tr key={row.name} className="border-b border-slate-50 last:border-0"><td className="py-2 font-medium text-slate-700">{row.name}</td><td className="py-2 text-right font-semibold tabular-nums text-slate-900">{amountKey === 'amount' ? formatMoney(Number(row.amount)) : `${Number(row.value)}%`}</td></tr>)}</tbody>
            </table>
            {rows.length === 0 && <p className="py-5 text-center text-xs text-slate-500">No hay datos para los filtros seleccionados.</p>}
          </div>
          <p className="text-[10px] text-slate-500">Datos exportables: {filename.replace('.csv', '')} · {rows.length} registros</p>
        </DialogContent>
      </Dialog>
    </section>
  )
}

function CommissionTooltip({
  active,
  payload,
  dimension,
}: {
  active?: boolean
  payload?: Array<{ payload?: { name: string; amount: number; commissionTypes: string[]; commissionStatuses: string[] } }>
  dimension: 'Beneficiario' | 'Área'
}) {
  const datum = payload?.[0]?.payload
  if (!active || !datum) return null
  return (
    <div className="max-w-64 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-[10px] shadow-lg">
      <p className="font-semibold text-slate-800">{dimension}: {datum.name}</p>
      <p className="mt-1 text-slate-500">Tipo de comisión: {datum.commissionTypes.join(', ')}</p>
      <p className="text-slate-500">Estado de comisión: {datum.commissionStatuses.map(formatCommissionStatus).join(', ')}</p>
      <p className="mt-1 font-semibold tabular-nums text-slate-900">Monto: {formatMoney(datum.amount)}</p>
    </div>
  )
}

export default function GerencialCommissionView() {
  const [filters, setFilters] = useState<DashboardFilters>({ year: '2026', month: 'Julio', area: [], line: 'Todos', beneficiary: [], type: 'Todos', status: 'Todos' })
  const [view, setView] = useState<'control' | 'analysis' | 'vertex-sales'>('control')
  const [salesCurrency, setSalesCurrency] = useState<'USD' | 'Bs.'>('USD')
  const [exceptionOpen, setExceptionOpen] = useState(false)
  const [hierarchyTable, setHierarchyTable] = useState<HTMLDivElement | null>(null)
  const [isScrolledDown, setIsScrolledDown] = useState(false)
  const [isTableNearFloatingButton, setIsTableNearFloatingButton] = useState(false)
  useEffect(() => {
    const handleScroll = () => setIsScrolledDown(window.scrollY > 400)
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])
  useEffect(() => {
    const table = hierarchyTable
    if (!table) {
      setIsTableNearFloatingButton(false)
      return
    }
    // Only the bottom strip of the viewport, where the floating button sits, counts as overlap.
    const observer = new IntersectionObserver(([entry]) => setIsTableNearFloatingButton(entry.isIntersecting), { rootMargin: '-88% 0px 0px 0px' })
    observer.observe(table)
    return () => observer.disconnect()
  }, [hierarchyTable])
  const showBackToTop = isScrolledDown && !isTableNearFloatingButton
  const [exceptionSearch, setExceptionSearch] = useState('')
  const [showAllCancelledSales, setShowAllCancelledSales] = useState(false)
  const [exceptionPriority, setExceptionPriority] = useState('Todas')
  const [selectedException, setSelectedException] = useState<string | null>(null)
  const [tableSearch, setTableSearch] = useState('')
  const [tableFilter, setTableFilter] = useState('Todos')
  const [analyticsSort, setAnalyticsSort] = useState<Record<'beneficiary' | 'type' | 'area' | 'impact', AnalyticsSort>>({ beneficiary: 'amount', type: 'amount', area: 'amount', impact: 'amount' })
  const [hierarchyFilters, setHierarchyFilters] = useState({ manager: 'Todos', leader: 'Todos', executive: 'Todos' })
  const [hierarchyPage, setHierarchyPage] = useState(0)

  const filteredHierarchyRows = useMemo(() => hierarchyRows.filter((row) => (
    (hierarchyFilters.manager === 'Todos' || row.manager === hierarchyFilters.manager)
    && (hierarchyFilters.leader === 'Todos' || row.leader === hierarchyFilters.leader)
    && (hierarchyFilters.executive === 'Todos' || row.executive === hierarchyFilters.executive)
  )), [hierarchyFilters])
  const hierarchyPageSize = 6
  const hierarchyPageCount = Math.max(1, Math.ceil(filteredHierarchyRows.length / hierarchyPageSize))
  const visibleHierarchyRows = filteredHierarchyRows.slice(hierarchyPage * hierarchyPageSize, (hierarchyPage + 1) * hierarchyPageSize)
  const setHierarchyFilter = (key: keyof typeof hierarchyFilters, value: string) => {
    setHierarchyFilters((current) => ({ ...current, [key]: value }))
    setHierarchyPage(0)
  }

  const matchesClientProfile = useMemo(() => (client?: string | null) => {
    const profile = impactRows.find((row) => row.name === client)
    return profile !== undefined
      && matchesPeriodSelection(filters.year, filters.month, profile.period)
      && matchesAreaSelection(filters.area, profile.area)
      && (filters.line === 'Todos' || profile.line === filters.line)
      && matchesBeneficiarySelection(filters.beneficiary, profile.beneficiary)
      && matchesCommissionType(filters.type, profile.commissionType)
      && (filters.status === 'Todos' || profile.commissionStatus === filters.status)
  }, [filters])
  const globalExceptionRecords = useMemo(() => {
    return exceptions.flatMap((item) => (exceptionClientRecords[item.title] ?? [])
      .filter((record) => matchesClientProfile(record.client))
      .map((record) => ({
        key: `${item.code}-${record.client ?? 'sin-cliente'}`,
        code: item.code,
        title: item.title,
        priority: item.priority,
        client: record.client?.trim() || 'Cliente sin nombre',
        cases: record.cases ?? 0,
        amount: record.amount ?? 0,
        detail: item.detail ?? '',
      })))
  }, [matchesClientProfile])
  const globalScopedExceptions = useMemo(() => exceptions.flatMap((item) => {
    const records = globalExceptionRecords.filter((record) => record.code === item.code)
    if (records.length === 0) return []
    return [{
      ...item,
      cases: records.reduce((total, record) => total + record.cases, 0),
      amount: formatMoney(records.reduce((total, record) => total + record.amount, 0)),
    }]
  }), [globalExceptionRecords])
  const exceptionQuery = normalizeSearchText(exceptionSearch)
  const matchesExceptionPriority = (priority: string) => exceptionPriority === 'Todas' || priority === exceptionPriority
  const filteredExceptions = useMemo(() => globalScopedExceptions.filter((item) => (
    exceptionPriority === 'Todas' || item.priority === exceptionPriority
  )), [globalScopedExceptions, exceptionPriority])
  const matchedExceptionRecords = useMemo(() => globalExceptionRecords.filter((record) => (
    (exceptionPriority === 'Todas' || record.priority === exceptionPriority)
    && [record.code, record.title, record.detail, record.client].some((field) => normalizeSearchText(field).includes(exceptionQuery))
  )), [globalExceptionRecords, exceptionPriority, exceptionQuery])
  const visibleExceptionTotals = exceptionQuery
    ? { cases: matchedExceptionRecords.reduce((total, record) => total + record.cases, 0), amount: matchedExceptionRecords.reduce((total, record) => total + record.amount, 0) }
    : { cases: globalExceptionRecords.filter((record) => matchesExceptionPriority(record.priority)).reduce((total, record) => total + record.cases, 0), amount: globalExceptionRecords.filter((record) => matchesExceptionPriority(record.priority)).reduce((total, record) => total + record.amount, 0) }
  const filteredCancelledSales = useMemo(() => (Array.isArray(cancelledSalesRecords) ? cancelledSalesRecords : [])
    .filter((record) => matchesClientProfile(record.client))
    .filter((record) => exceptionPriority === 'Todas' || globalExceptionRecords.some((exception) => exception.client === record.client?.trim() && exception.priority === exceptionPriority))
    .filter((record) => !exceptionQuery || normalizeSearchText(record.client).includes(exceptionQuery))
    .map((record) => ({
      client: record.client?.trim() || 'Cliente sin nombre',
      status: record.status?.trim() || 'Cancelada',
      sales: Number.isFinite(record.sales) ? Number(record.sales) : 0,
      amount: Number.isFinite(record.amount) ? Number(record.amount) : 0,
    })), [matchesClientProfile, exceptionQuery, exceptionPriority, globalExceptionRecords])
  const cancelledSalesTotal = filteredCancelledSales.length
  const visibleCancelledSales = showAllCancelledSales ? filteredCancelledSales : filteredCancelledSales.slice(0, CANCELLED_SALES_INITIAL_ROWS)
  const exceptionModalEmptyMessage = exceptionQuery
    ? `No se encontraron excepciones para "${exceptionSearch.trim()}".`
    : globalScopedExceptions.length === 0 ? 'No hay excepciones para los filtros aplicados.' : 'No hay excepciones con esta prioridad para los filtros aplicados.'

  const filteredTableRows = useMemo(() => tableRows.filter((row) => {
    const matchesText = `${row.client} ${row.beneficiary}`.toLowerCase().includes(tableSearch.toLowerCase())
    const matchesTab = tableFilter === 'Todos' || (tableFilter === 'Pendientes' ? row.state === 'Pendiente' : row.state === tableFilter)
    const matchesArea = matchesAreaSelection(filters.area, row.area)
    const matchesBeneficiary = matchesBeneficiarySelection(filters.beneficiary, row.beneficiary)
    const matchesType = matchesCommissionType(filters.type, row.type)
    const matchesStatus = filters.status === 'Todos' || row.commissionStatus === filters.status
    return matchesText && matchesTab && matchesArea && matchesBeneficiary && matchesType && matchesStatus
  }), [filters.area, filters.beneficiary, filters.type, tableFilter, tableSearch])

  const filteredPaidCommissions = useMemo(() => paidCommissions.filter((commission) => (
    (filters.status === 'Todos' || filters.status === 'PAGADA')
    && (matchesAreaSelection(filters.area, commission.area))
    && matchesBeneficiarySelection(filters.beneficiary, commission.beneficiary)
    && (matchesCommissionType(filters.type, commission.type))
  )), [filters.area, filters.beneficiary, filters.status, filters.type])
  const paidKpiAmount = filteredPaidCommissions.reduce((total, commission) => total + commission.amount, 0)
  const paidKpi = { value: formatMoney(paidKpiAmount), badge: `${filteredPaidCommissions.length} ${filteredPaidCommissions.length === 1 ? 'caso' : 'casos'}`, context: 'USD acumulado' }

  const matchesAnalyticsFilters = (item: { name: string; amount: number; commissionTypes: string[]; commissionStatuses: string[]; area?: string }) => (
    (matchesAreaSelection(filters.area, item.area))
    && matchesBeneficiarySelection(filters.beneficiary, item.name)
    && (matchesCommissionType(filters.type, item.commissionTypes))
    && (filters.status === 'Todos' || item.commissionStatuses.includes(filters.status))
  )
  const filteredBeneficiaryData = beneficiaryData.filter(matchesAnalyticsFilters)
  const filteredAreaData = Array.from(new Set(filteredBeneficiaryData.map((item) => getAreaLabel(item.area)))).map((name) => {
    const entries = filteredBeneficiaryData.filter((item) => getAreaLabel(item.area) === name)
    return { name, amount: entries.reduce((total, item) => total + item.amount, 0), commissionTypes: Array.from(new Set(entries.flatMap((item) => item.commissionTypes))), commissionStatuses: Array.from(new Set(entries.flatMap((item) => item.commissionStatuses))) }
  })
  const filteredTypeData = typeData.map((item) => {
    const amount = filteredBeneficiaryData.reduce((total, beneficiary) => (
      total + (beneficiary.commissionTypes.includes(item.name) ? beneficiary.amount : 0)
    ), 0)
    return { ...item, value: amount }
  }).filter((item) => item.value > 0)
  const sortAnalyticsRows = <T extends { name: string; amount?: number; value?: number }>(rows: T[], mode: AnalyticsSort) => [...rows].sort((a, b) => mode === 'amount' ? (b.amount ?? b.value ?? 0) - (a.amount ?? a.value ?? 0) : a.name.localeCompare(b.name, 'es'))
  const sortedBeneficiaryData = sortAnalyticsRows(filteredBeneficiaryData, analyticsSort.beneficiary)
  const sortedTypeData = sortAnalyticsRows(filteredTypeData, analyticsSort.type)
  const sortedAreaData = sortAnalyticsRows(filteredAreaData, analyticsSort.area)
  const analyticsTotal = filteredBeneficiaryData.reduce((total, item) => total + item.amount, 0)
  const filteredImpactRows = impactRows.filter((row) => (
    matchesPeriodSelection(filters.year, filters.month, row.period)
    && (matchesAreaSelection(filters.area, row.area))
    && (filters.line === 'Todos' || row.line === filters.line)
    && (matchesBeneficiarySelection(filters.beneficiary, row.beneficiary))
    && (matchesCommissionType(filters.type, row.commissionType))
    && (filters.status === 'Todos' || row.commissionStatus === filters.status)
  ))
  const sortedImpactRows = [...filteredImpactRows].sort((a, b) => analyticsSort.impact === 'amount' ? b.amount - a.amount : a.name.localeCompare(b.name, 'es'))
  const filteredImpactTotal = filteredImpactRows.reduce((total, row) => total + row.amount, 0)
  const filteredVertexSales = vertexSales.filter((row) => (
    matchesPeriodSelection(filters.year, filters.month, row.period)
    && (matchesAreaSelection(filters.area, row.area))
    && (filters.line === 'Todos' || row.line === filters.line)
    && (matchesBeneficiarySelection(filters.beneficiary, row.beneficiary))
    && (matchesCommissionType(filters.type, row.commissionType))
    && (filters.status === 'Todos' || row.commissionStatus === filters.status)
  ))
  const vertexDistribution = Array.from(new Set(filteredVertexSales.map((row) => row.vertex))).map((name, index) => ({
    name,
    amount: filteredVertexSales.filter((row) => row.vertex === name).reduce((total, row) => total + row.amount, 0),
    fill: vertexColors[index % vertexColors.length],
  }))
  const vertexSalesTotal = filteredVertexSales.reduce((total, row) => total + row.amount, 0)
  const matchesNonAreaFilters = (row: { line: string; beneficiary: string; commissionType: string; commissionStatus: string }) => (
    (filters.line === 'Todos' || row.line === filters.line)
    && matchesBeneficiarySelection(filters.beneficiary, row.beneficiary)
    && matchesCommissionType(filters.type, row.commissionType)
    && (filters.status === 'Todos' || row.commissionStatus === filters.status)
  )
  const shareOfTotal = (rows: { amount: number; line: string; beneficiary: string; commissionType: string; commissionStatus: string }[]) => {
    const total = rows.reduce((sum, row) => sum + (Number.isFinite(row.amount) ? row.amount : 0), 0)
    const matched = rows.filter(matchesNonAreaFilters).reduce((sum, row) => sum + (Number.isFinite(row.amount) ? row.amount : 0), 0)
    return total > 0 ? matched / total : 0
  }
  const salesEvolutionScale = shareOfTotal(vertexSales)
  const commissionEvolutionScale = shareOfTotal(impactRows)
  const filteredVertexPotRows = vertexPotRows.filter((row) => (
    matchesPeriodSelection(filters.year, filters.month, row.period)
    && (matchesAreaSelection(filters.area, row.area))
    && (filters.line === 'Todos' || row.line === filters.line)
    && (matchesBeneficiarySelection(filters.beneficiary, row.beneficiary))
    && (matchesCommissionType(filters.type, row.commissionType))
    && (filters.status === 'Todos' || row.commissionStatus === filters.status)
  ))

  const setFilter = (key: Exclude<keyof DashboardFilters, 'area' | 'beneficiary' | 'year' | 'month'>, value: string) => setFilters((current) => ({ ...current, [key]: value }))
  const clearFilters = () => {
    setFilters({ year: '2026', month: 'Julio', area: [], line: 'Todos', beneficiary: [], type: 'Todos', status: 'Todos' })
    setExceptionSearch('')
  }

  const exportImpactCsv = () => {
    const headers = ['Ranking', 'Entidad', 'Categoria', 'Periodo', 'Area', 'Tipo_Comision', 'Estado_Comision', 'Monto_USD', 'Porcentaje_Incidencia']
    const rows = sortedImpactRows.map((row, index) => [String(index + 1), row.name, row.type, row.period, row.area, row.commissionType, formatCommissionStatus(row.commissionStatus), row.amount.toFixed(2), filteredImpactTotal ? ((row.amount / filteredImpactTotal) * 100).toFixed(2) : '0.00'])
    const periodSlug = (filters.year === 'Todos' ? 'historico' : filters.month === 'Todos' ? `${filters.year}-acumulado` : `${filters.month} ${filters.year}`).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    downloadAnalyticsCsv(`impacto-cierre-comisiones-${periodSlug || 'todos'}.csv`, headers, rows)
  }

  const setAnalyticsSortMode = (key: keyof typeof analyticsSort, mode: AnalyticsSort) => setAnalyticsSort((current) => ({ ...current, [key]: mode }))
  const exportBeneficiaries = () => downloadAnalyticsCsv('beneficiarios.csv', ['Beneficiario', 'Area', 'Monto_USD', 'Tipos_Comision', 'Estados_Comision'], sortedBeneficiaryData.map((row) => [row.name, row.area, row.amount.toFixed(2), row.commissionTypes.join(' | '), row.commissionStatuses.map(formatCommissionStatus).join(' | ')]))
  const exportTypes = () => downloadAnalyticsCsv('tipo-comision.csv', ['Tipo_Comision', 'Monto_USD', 'Porcentaje'], sortedTypeData.map((row) => [row.name, row.value.toFixed(2), analyticsTotal ? ((row.value / analyticsTotal) * 100).toFixed(2) : '0.00']))
  const exportAreas = () => downloadAnalyticsCsv('areas.csv', ['Area', 'Monto_USD', 'Tipos_Comision', 'Estados_Comision'], sortedAreaData.map((row) => [row.name, row.amount.toFixed(2), row.commissionTypes.join(' | '), row.commissionStatuses.map(formatCommissionStatus).join(' | ')]))

  const exportCsv = () => {
    const content = [
      ['CLIENTE', 'ÁREA', 'BENEFICIARIO', 'TIPO COMISIÓN', 'MONTO VENTA', 'FACTURA / CXC', 'COBRO', 'REGLA APLICADA'],
      ...filteredTableRows.map((row) => [row.client, row.area, row.beneficiary, row.type, row.sale, row.invoice, row.payment, row.rule]),
    ].map((row) => row.map((value) => `"${value.replaceAll('"', '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'detalle-control-comisiones-julio-2026.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section aria-label="Control gerencial de comisiones" className="flex flex-col gap-4 pb-20 font-sans">
      <section aria-label="Filtros globales" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-end gap-2.5 xl:flex-nowrap">
          <PeriodFilter year={filters.year} month={filters.month} onChange={(value) => setFilters((current) => ({ ...current, ...value }))} />
          <AreaMultiSelectFilter selected={filters.area} onChange={(value) => setFilters((current) => ({ ...current, area: value }))} />
          <SelectFilter label="Solución comercial" value={filters.line} options={['Todos', ...Array.from(new Set(impactRows.map((row) => row.line)))]} onChange={(value) => setFilter('line', value)} />
          <BeneficiaryMultiSelectFilter selected={filters.beneficiary} options={beneficiaryFilterOptions} onChange={(value) => setFilters((current) => ({ ...current, beneficiary: value }))} />
          <SelectFilter label="Tipo de comisión" value={commissionTypes.includes(filters.type) ? filters.type : 'Todos'} options={['Todos', ...commissionTypes]} onChange={(value) => setFilter('type', value)} />
          <SelectFilter label="Estado de comisión" value={filters.status} options={['Todos', ...commissionStatuses]} onChange={(value) => setFilter('status', value)} />
          <button type="button" onClick={clearFilters} className="ml-auto inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-3 text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#1A1446]">
            <X aria-hidden="true" className="size-3.5" /><span className="text-xs font-medium">Limpiar</span>
          </button>
        </div>
      </section>

      <div className="flex flex-col">
      <div className="flex w-full flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Sub-vistas de comisiones" className="flex min-w-0 flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
          <button type="button" role="tab" aria-selected={view === 'control'} onClick={() => setView('control')} className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition ${view === 'control' ? 'bg-[#1e2b58] text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}>
            <Grid2X2 aria-hidden="true" className="size-4" /> Control General del Cierre
          </button>
          <button type="button" role="tab" aria-selected={view === 'vertex-sales'} onClick={() => setView('vertex-sales')} className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition ${view === 'vertex-sales' ? 'bg-[#1e2b58] text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}>
            <BarChart3 aria-hidden="true" className="size-4" /> Ventas netas por vértice
          </button>
          <button type="button" role="tab" aria-selected={view === 'analysis'} onClick={() => setView('analysis')} className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition ${view === 'analysis' ? 'bg-[#1e2b58] text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}>
            <Activity aria-hidden="true" className="size-4" /> Análisis y Trazabilidad
          </button>
        </div>
        {(view === 'vertex-sales' || view === 'analysis') && <div className="flex shrink-0 flex-wrap items-center gap-2">
          <span className="whitespace-nowrap text-xs tabular-nums text-slate-500">1 USD = Bs. {USD_TO_BS_REFERENCE_RATE.toLocaleString('es-VE', { minimumFractionDigits: 2 })}</span>
          <div role="group" aria-label="Moneda de visualización" className="inline-flex w-fit rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            {(['USD', 'Bs.'] as const).map((currency) => <button key={currency} type="button" aria-pressed={salesCurrency === currency} onClick={() => setSalesCurrency(currency)} className={`min-w-12 rounded-md px-2.5 py-1 text-xs font-semibold transition ${salesCurrency === currency ? 'bg-[#1e2b58] text-white shadow-sm' : 'text-slate-600 hover:bg-white'}`}>{currency}</button>)}
          </div>
        </div>}
      </div>
      <AppliedFiltersSummary filters={filters} />
      </div>

      {view === 'control' ? (
        <div role="tabpanel" className="flex flex-col gap-4">
          <div aria-label="Indicadores clave del cierre">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {kpis.map(({ label, value, badge, context, tone, icon: Icon }) => {
                const paidValues = label === 'Pagadas' ? paidKpi : null
                return (
                  <article key={label} className="flex h-[132px] flex-col rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
                    <div className="flex min-h-10 items-center gap-2">
                      <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${tone}`}><Icon aria-hidden="true" className="size-4" /></span>
                      <h3 className="min-w-0 text-[11px] font-semibold leading-4 text-slate-600">{label}</h3>
                    </div>
                    <strong className="mt-1.5 text-xl font-semibold leading-6 tracking-tight tabular-nums text-slate-900">{paidValues?.value ?? value}</strong>
                    <div className={`mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-2 text-[10px] leading-4 ${context === 'Obj. ≥ 95%' ? 'pr-9' : ''}`}>
                      <span className="shrink-0 font-semibold text-slate-500">{paidValues?.badge ?? badge}</span>
                      <span className="min-w-0 text-right font-medium text-slate-400">{paidValues?.context ?? context}</span>
                    </div>
                  </article>
                )
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <section aria-labelledby="exceptions-title" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:p-5">
              <div className="mb-2 flex items-center justify-between gap-3">
                <h2 id="exceptions-title" className="text-sm font-bold text-slate-900">Excepciones y diferencias de conciliación</h2>
                <button type="button" onClick={() => setExceptionOpen(true)} className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#1e2b58] hover:underline">
                  Ver detalle <ChevronRight aria-hidden="true" className="size-4" />
                </button>
              </div>
              <div className="divide-y divide-slate-100" aria-live="polite">
                {globalScopedExceptions.length === 0 && (
                  <div role="status" className="mt-1 flex flex-col items-center gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-8 text-center">
                    <AlertTriangle aria-hidden="true" className="size-5 text-slate-400" />
                    <p className="text-pretty text-xs leading-relaxed text-slate-500">No hay excepciones para los filtros aplicados.</p>
                  </div>
                )}
                {globalScopedExceptions.map((item) => (
                  <button key={item.title} type="button" onClick={() => { setSelectedException(item.title); setExceptionOpen(true) }} className="flex w-full items-center gap-3 py-3 text-left transition hover:bg-slate-50/70">
                    <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${(exceptionPriorityTone[item.priority] ?? exceptionPriorityTone.Media).icon}`}><AlertTriangle aria-hidden="true" className="size-4" /></span>
                    <span className="min-w-0 flex-1"><strong className="block truncate text-xs font-semibold text-slate-800">{item.title}</strong><span className="text-[10px] tabular-nums text-slate-500">{formatCaseCount(item.cases)}</span></span>
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${(exceptionPriorityTone[item.priority] ?? exceptionPriorityTone.Media).badge}`}>{item.priority}</span>
                    <strong className="w-[76px] shrink-0 text-right text-xs font-bold tabular-nums text-slate-800">{item.amount}</strong>
                  </button>
                ))}
              </div>
            </section>

            <section aria-labelledby="closing-title" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:p-5">
              <div className="mb-5 flex items-center justify-between gap-3">
                <h2 id="closing-title" className="text-sm font-bold text-slate-900">Cierre mensual · Julio 2026</h2>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700"><span className="size-1.5 rounded-full bg-emerald-500" />En curso</span>
              </div>
              <div className="flex flex-col gap-4">
                {closingProgress.map((item) => (
                  <div key={item.label}>
                    <div className="mb-1.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px]">
                      <span className="font-semibold text-slate-700">{item.label}</span>
                      <span className="tabular-nums text-slate-500">{item.count} comisiones · {item.percent}%</span>
                      <strong className="ml-auto tabular-nums text-slate-900">{item.amount}</strong>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full min-w-1.5 rounded-full" style={{ width: `${item.percent}%`, backgroundColor: item.color }} /></div>
                  </div>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3">
                <div><span className="block text-[11px] font-semibold text-slate-600">Total Comisiones Julio 2026</span><strong className="mt-1 block text-xs text-slate-500">968 comisiones</strong></div>
                <strong className="text-lg font-bold tabular-nums text-[#1e2b58]">$2,431,500</strong>
              </div>
            </section>
          </div>

          <section aria-labelledby="hierarchy-performance-title" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:p-5">
            <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <h2 id="hierarchy-performance-title" className="text-sm font-bold text-slate-900">Desempeño por jerarquía</h2>

              <div className="flex flex-wrap items-center gap-2.5">
                {([
                  { key: 'manager', label: 'Gerente', field: 'manager' },
                  { key: 'leader', label: 'Líder', field: 'leader' },
                  { key: 'executive', label: 'Ejecutivo', field: 'executive' },
                ] as const).map(({ key, label, field }) => (
                  <label key={key} className="flex min-w-0 items-center gap-2">
                    <span className="shrink-0 text-xs font-medium text-slate-500">{label}</span>
                    <span className="relative">
                      <select id={`hierarchy-${key}`} aria-label={label} value={hierarchyFilters[key]} onChange={(event) => setHierarchyFilter(key, event.target.value)} className="h-8 min-w-[150px] max-w-[180px] appearance-none rounded-lg border border-slate-200 bg-white px-2.5 pr-8 text-xs text-slate-700 outline-none transition focus:border-[#1e2b58] focus:ring-2 focus:ring-indigo-100">
                        <option value="Todos">Todos</option>
                        {Array.from(new Set(hierarchyRows.map((row) => row[field]))).map((name) => <option key={name} value={name}>{name}</option>)}
                      </select>
                      <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-2.5 top-2 size-4 text-slate-400" />
                    </span>
                  </label>
                ))}
                {Object.values(hierarchyFilters).some((value) => value !== 'Todos') && (
                  <button type="button" onClick={() => { setHierarchyFilters({ manager: 'Todos', leader: 'Todos', executive: 'Todos' }); setHierarchyPage(0) }} className="h-8 rounded-md px-2 text-xs font-medium text-slate-500 transition hover:bg-slate-50 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-200">
                    Limpiar
                  </button>
                )}
              </div>
            </div>

            <div ref={setHierarchyTable} className="max-w-full overflow-x-auto overscroll-x-contain rounded-lg">
              <table className="w-full min-w-[1120px] text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-left text-[11px] font-semibold tracking-wider uppercase text-slate-400">
                    <th scope="col" className="whitespace-nowrap py-3 pr-4">Cliente</th>
                    <th scope="col" className="whitespace-nowrap py-3 pr-4">Beneficiario</th>
                    <th scope="col" className="whitespace-nowrap py-3 pr-4">Roles registrados</th>
                    <th scope="col" className="whitespace-nowrap py-3 pr-4 text-right">Venta asociada · USD</th>
                    <th scope="col" className="whitespace-nowrap py-3 pr-4 text-right">Reparto</th>
                    <th scope="col" className="whitespace-nowrap py-3 pr-4 text-right">Comisión · USD</th>
                    <th scope="col" className="whitespace-nowrap py-3 pr-2 text-right">Cobranza</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleHierarchyRows.map((row, index) => (
                    <tr key={`${row.client}-${row.beneficiary}-${index}`} className="border-b border-slate-100 last:border-0">
                      <td className="whitespace-nowrap py-3 pr-4 font-medium text-slate-700">{row.client}</td>
                      <td className="whitespace-nowrap py-3 pr-4 text-slate-600">{row.beneficiary}</td>
                      <td className="py-3 pr-4"><div className="flex flex-wrap gap-1.5">{row.roles.map((role) => <span key={role} className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold tracking-wide text-slate-600">{role}</span>)}</div></td>
                      <td className="whitespace-nowrap py-3 pr-4 text-right tabular-nums text-slate-600">{formatMoney(row.sale)}</td>
                      <td className="whitespace-nowrap py-3 pr-4 text-right tabular-nums text-slate-600">{row.share}%</td>
                      <td className="whitespace-nowrap py-3 pr-4 text-right font-semibold tabular-nums text-slate-800">{formatMoney(row.sale * row.share / 100)}</td>
                      <td className="whitespace-nowrap py-3 pr-2 text-right"><span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ${row.collection === 'Conciliado' ? 'bg-emerald-50 text-emerald-700' : row.collection === 'Pendiente' ? 'bg-amber-50 text-amber-800' : 'bg-slate-100 text-slate-600'}`}>{row.collection}</span></td>
                    </tr>
                  ))}
                  {visibleHierarchyRows.length === 0 && <tr><td colSpan={7} className="py-8 text-center text-xs text-slate-500">No hay registros para los filtros seleccionados.</td></tr>}
                </tbody>
              </table>
            </div>

            <footer className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
              <p aria-live="polite" className="text-[11px] text-slate-500">Mostrando {filteredHierarchyRows.length === 0 ? 0 : hierarchyPage * hierarchyPageSize + 1}–{Math.min((hierarchyPage + 1) * hierarchyPageSize, filteredHierarchyRows.length)} de {filteredHierarchyRows.length} registros</p>
              {filteredHierarchyRows.length > hierarchyPageSize && <div className="flex items-center gap-2">
                <button type="button" aria-label="Página anterior" disabled={hierarchyPage === 0} onClick={() => setHierarchyPage((page) => Math.max(0, page - 1))} className="inline-flex size-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"><ChevronLeft aria-hidden="true" className="size-4" /></button>
                <span className="text-[11px] tabular-nums text-slate-500">{hierarchyPage + 1} / {hierarchyPageCount}</span>
                <button type="button" aria-label="Página siguiente" disabled={hierarchyPage + 1 >= hierarchyPageCount} onClick={() => setHierarchyPage((page) => Math.min(hierarchyPageCount - 1, page + 1))} className="inline-flex size-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"><ChevronRight aria-hidden="true" className="size-4" /></button>
              </div>}
            </footer>
          </section>
        </div>
      ) : view === 'analysis' ? (
        <div role="tabpanel" className="flex flex-col gap-5">
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            <ChartCard title="Comisiones por Beneficiario" filters={filters} rows={sortedBeneficiaryData} sortMode={analyticsSort.beneficiary} onSort={(mode) => setAnalyticsSortMode('beneficiary', mode)} exportData={exportBeneficiaries} filename="beneficiarios.csv">
              <ChartContainer config={beneficiaryConfig} className="h-[220px] w-full aspect-auto">
                <BarChart data={sortedBeneficiaryData} layout="vertical" margin={{ left: 0, right: 82, top: 4, bottom: 4 }}>
                  <CartesianGrid horizontal={false} strokeDasharray="3 3" />
                  <XAxis type="number" hide domain={[0, 'dataMax + 650000']} />
                  <YAxis type="category" dataKey="name" width={150} tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 10 }} />
                  <Tooltip cursor={{ fill: '#f8fafc' }} content={<CommissionTooltip dimension="Beneficiario" />} />
                  <Bar dataKey="amount" fill="#1E2B58" background={{ fill: '#F1F5F9', radius: 999 }} radius={[0, 5, 5, 0]} barSize={10}>
                    <LabelList dataKey="amount" position="right" formatter={(value) => formatMoney(Number(value))} className="fill-slate-600 text-[9px] tabular-nums" />
                  </Bar>
                </BarChart>
              </ChartContainer>
            </ChartCard>

            <ChartCard title="Comisiones por Tipo de Comisión" filters={filters} rows={sortedTypeData.map((row) => ({ name: row.name, amount: row.value }))} sortMode={analyticsSort.type} onSort={(mode) => setAnalyticsSortMode('type', mode)} exportData={exportTypes} filename="tipo-comision.csv">
              <div className="relative">
                <ChartContainer config={typeConfig} className="h-[220px] w-full aspect-auto">
                  <PieChart>
                    <Pie data={sortedTypeData} dataKey="value" nameKey="name" innerRadius={57} outerRadius={82} paddingAngle={3} strokeWidth={0}>
                      {sortedTypeData.map((item) => <Cell key={item.name} fill={item.fill} />)}
                    </Pie>
                    <Tooltip content={<ChartTooltipContent formatter={(value) => `${value}%`} />} />
                  </PieChart>
                </ChartContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pb-1">
                  <strong className="text-lg font-bold tabular-nums text-slate-900">{analyticsTotal >= 1000000 ? `$${(analyticsTotal / 1000000).toFixed(2)}M` : formatMoney(analyticsTotal)}</strong>
                  <span className="max-w-28 whitespace-normal break-normal text-center text-[9px] leading-3 text-slate-500">Total · {filters.type !== 'Todos' ? filters.type : filters.status !== 'Todos' ? formatCommissionStatus(filters.status) : 'Comisiones'}</span>
                </div>
              </div>
              <div className="mt-1 grid grid-cols-2 gap-x-3 gap-y-2">
                {filteredTypeData.map((item) => <div key={item.name} className="flex min-w-0 items-center gap-2 text-[10px] text-slate-600"><span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: item.fill }} /><span className="min-w-0 flex-1 truncate">{item.name}</span><strong className="text-slate-800">{analyticsTotal ? `${Math.round(item.value / analyticsTotal * 100)}%` : '0%'}</strong></div>)}
              </div>
            </ChartCard>

            <ChartCard title="Comisiones por Área" filters={filters} rows={sortedAreaData} sortMode={analyticsSort.area} onSort={(mode) => setAnalyticsSortMode('area', mode)} exportData={exportAreas} filename="areas.csv">
              <ChartContainer config={areaConfig} className="h-[220px] w-full aspect-auto">
                <BarChart data={sortedAreaData} layout="vertical" margin={{ left: 0, right: 82, top: 4, bottom: 4 }}>
                  <CartesianGrid horizontal={false} strokeDasharray="3 3" />
                  <XAxis type="number" hide domain={[0, 'dataMax + 650000']} />
                  <YAxis type="category" dataKey="name" width={104} tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 10 }} />
                  <Tooltip cursor={{ fill: '#f8fafc' }} content={<CommissionTooltip dimension="Área" />} />
                  <Bar dataKey="amount" fill="#1E2B58" background={{ fill: '#F1F5F9', radius: 999 }} radius={[0, 5, 5, 0]} barSize={10}>
                    <LabelList dataKey="amount" position="right" formatter={(value) => formatMoney(Number(value))} className="fill-slate-600 text-[9px] tabular-nums" />
                  </Bar>
                </BarChart>
              </ChartContainer>
            </ChartCard>
          </div>

          <MonthlyAreaEvolutionChart metric="sales" title="Evolución mensual de ventas" description="Ventas netas por área y Total Compañía" year={filters.year} month={filters.month} areaSelection={filters.area} scale={salesEvolutionScale} currency={salesCurrency} rate={USD_TO_BS_REFERENCE_RATE} />

          <div className="grid grid-cols-1 items-stretch gap-4 xl:grid-cols-5">
            <div className="xl:col-span-3">
              <MonthlyAreaEvolutionChart metric="commissions" title="Evolución mensual de comisiones" description="Histórico de cierre por área y Total Compañía" year={filters.year} month={filters.month} areaSelection={filters.area} scale={commissionEvolutionScale} currency={salesCurrency} rate={USD_TO_BS_REFERENCE_RATE} className="h-full" />
            </div>

            <div className="xl:col-span-2">
              <ChartCard className="flex h-full flex-col" title="Impacto en Cierre de Comisiones" filters={filters} rows={sortedImpactRows.map((row) => ({ name: row.name, amount: row.amount }))} sortMode={analyticsSort.impact} onSort={(mode) => setAnalyticsSortMode('impact', mode)} exportData={exportImpactCsv} filename="impacto-cierre-comisiones.csv">
              <p className="mb-3 text-[11px] text-slate-500">Ranking de incidencia en el período</p>
              <div className="flex flex-1 flex-col divide-y divide-slate-100">
                {sortedImpactRows.map((row, index) => <div key={row.name} className="flex max-h-24 min-h-14 flex-1 items-center gap-3 py-3"><span className="grid size-7 shrink-0 place-items-center rounded-lg bg-slate-50 text-[10px] font-bold text-slate-500">{index + 1}</span><div className="min-w-0 flex-1"><strong className="block truncate text-xs font-semibold text-slate-800">{row.name}</strong><span className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[9px] font-semibold ${row.type === 'Cliente' ? 'bg-[#EFF6FF] text-[#1E2B58]' : 'bg-[#F1F5F9] text-[#334155]'}`}>{row.type}</span></div><strong className="shrink-0 text-xs font-bold tabular-nums text-slate-900">{formatMoney(row.amount)}</strong></div>)}
                {sortedImpactRows.length === 0 && <p className="py-5 text-center text-xs text-slate-500">No hay registros de impacto para los filtros seleccionados.</p>}
              </div>
              </ChartCard>
            </div>
          </div>

          <section aria-labelledby="traceability-title" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:p-5">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div><h2 id="traceability-title" className="text-sm font-bold text-slate-900">Trazabilidad del proceso</h2><p className="mt-1 text-[11px] text-slate-500">Comparativo de registros, alertas y completitud</p></div>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-600">5 etapas</span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {traceability.map((item) => <article key={item.label} className="min-w-0 rounded-xl border border-slate-200 bg-slate-50/40 p-4">
                <h3 className="min-h-8 text-[11px] font-semibold leading-4 text-slate-600">{item.label}</h3>
                <div className="mt-3 flex items-baseline gap-2"><strong className="text-2xl font-bold tracking-tight text-slate-900">{item.records}</strong><span className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">registros</span></div>
                <span className="mt-3 inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-1 text-[10px] font-semibold text-amber-700"><AlertTriangle aria-hidden="true" className="size-3" />{item.alerts} alertas</span>
                <div className="mt-4"><div className="mb-1.5 flex items-center justify-between text-[9px] font-semibold uppercase tracking-wide text-slate-500"><span>Completitud %</span><strong className="text-slate-700">{item.complete}%</strong></div><div className="h-1.5 overflow-hidden rounded-full bg-slate-200"><div className={`h-full rounded-full ${item.complete >= 92 ? 'bg-emerald-600' : 'bg-amber-500'}`} style={{ width: `${item.complete}%` }} /></div></div>
              </article>)}
            </div>
          </section>

          <section aria-labelledby="detail-title" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col gap-3 border-b border-slate-100 p-4 md:flex-row md:items-center md:justify-between md:px-5">
              <div><h2 id="detail-title" className="text-sm font-bold text-slate-900">Detalle de control de comisiones</h2><p className="mt-1 text-[11px] text-slate-500">Registros de cierre para el período seleccionado</p></div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <label className="flex h-9 min-w-0 items-center gap-2 rounded-lg border border-slate-200 px-3 text-slate-400 sm:w-64"><Search aria-hidden="true" className="size-3.5 shrink-0" /><input aria-label="Buscar cliente o beneficiario" value={tableSearch} onChange={(event) => setTableSearch(event.target.value)} placeholder="Buscar cliente o beneficiario" className="min-w-0 flex-1 bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400" /></label>
                <button type="button" onClick={exportCsv} className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"><Download aria-hidden="true" className="size-3.5" />Exportar CSV</button>
              </div>
            </div>
            <div role="tablist" aria-label="Filtrar detalle de control" className="flex gap-1 overflow-x-auto border-b border-slate-100 px-4 py-2 md:px-5">
              {['Todos', 'Pendientes', 'Conciliados', 'Con excepciones'].map((item) => <button key={item} type="button" role="tab" aria-selected={tableFilter === item} onClick={() => setTableFilter(item)} className={`shrink-0 rounded-lg px-3 py-2 text-[11px] font-semibold transition ${tableFilter === item ? 'bg-indigo-50 text-[#1e2b58]' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`}>{item}</button>)}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[940px] border-collapse text-left">
                <thead className="bg-slate-50/70"><tr>{['CLIENTE', 'ÁREA', 'BENEFICIARIO', 'TIPO COMISIÓN', 'MONTO VENTA', 'FACTURA / CXC', 'COBRO', 'REGLA APLICADA'].map((heading) => <th key={heading} className="px-4 py-3 text-[9px] font-semibold uppercase tracking-wider text-slate-400">{heading}</th>)}</tr></thead>
                <tbody>{filteredTableRows.map((row) => <tr key={row.client} className="border-t border-slate-100 transition-colors hover:bg-slate-50/70"><td className="px-4 py-3 text-xs font-semibold text-slate-800">{row.client}</td><td className="px-4 py-3 text-xs text-slate-600">{row.area}</td><td className="px-4 py-3 text-xs text-slate-600">{row.beneficiary}</td><td className="px-4 py-3 text-xs text-slate-600">{row.type}</td><td className="px-4 py-3 text-xs font-semibold tabular-nums text-slate-900">{row.sale}</td><td className="px-4 py-3 text-xs text-slate-600">{row.invoice}</td><td className="px-4 py-3 text-xs text-slate-600">{row.payment}</td><td className="px-4 py-3 text-xs font-medium text-slate-600">{row.rule}</td></tr>)}</tbody>
              </table>
              {filteredTableRows.length === 0 && <p className="px-4 py-8 text-center text-xs text-slate-500">No se encontraron registros con los filtros seleccionados.</p>}
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 text-[10px] text-slate-500"><span>Mostrando {filteredTableRows.length ? 1 : 0}–{filteredTableRows.length} de 968 registros</span><div className="flex items-center gap-1"><button type="button" disabled aria-label="Página anterior" className="grid size-7 place-items-center rounded-md text-slate-300"><ChevronLeft className="size-4" /></button><span className="grid size-7 place-items-center rounded-md bg-indigo-50 font-semibold text-[#1e2b58]">1</span><button type="button" aria-label="Página siguiente" className="grid size-7 place-items-center rounded-md text-slate-500 hover:bg-slate-50"><ChevronRight className="size-4" /></button></div></div>
          </section>
        </div>
      ) : (
        <div role="tabpanel" className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <section aria-labelledby="vertex-distribution-title" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:p-5 xl:col-span-2">
              <div className="mb-2"><h2 id="vertex-distribution-title" className="text-sm font-bold text-slate-900">Distribución de ventas por vértice</h2><p className="mt-1 text-[11px] text-slate-500">Ventas netas · {formatPeriodSelection(filters.year, filters.month)}</p></div>
              {vertexDistribution.length > 0 ? <>
                <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(190px,1fr)]">
                  <div className="relative">
                    <ChartContainer config={{}} className="h-[230px] w-full aspect-auto">
                      <PieChart>
                        <Pie data={vertexDistribution} dataKey="amount" nameKey="name" innerRadius={62} outerRadius={90} paddingAngle={2} strokeWidth={0}>
                          {vertexDistribution.map((item) => <Cell key={item.name} fill={item.fill} />)}
                        </Pie>
                        <Tooltip content={<ChartTooltipContent formatter={(value) => formatVertexMoney(Number(value), salesCurrency)} />} />
                      </PieChart>
                    </ChartContainer>
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                      <strong className="text-base font-bold tabular-nums text-slate-900">{formatVertexMoney(vertexSalesTotal, salesCurrency)}</strong>
                      <span className="text-[10px] text-slate-500">Ventas netas</span>
                    </div>
                  </div>
                  <ul aria-label="Leyenda de ventas por vértice" className="flex flex-col gap-3">
                    {vertexDistribution.map((item) => <li key={item.name} className="flex min-w-0 items-start gap-2.5">
                      <span aria-hidden="true" className="mt-1 size-2.5 shrink-0 rounded-full" style={{ backgroundColor: item.fill }} />
                      <span className="min-w-0 flex-1"><span className="block text-xs font-medium leading-5 text-slate-700">{item.name}</span><span className="mt-0.5 flex flex-wrap items-center justify-between gap-x-3 text-[11px]"><strong className="tabular-nums text-slate-900">{formatVertexMoney(item.amount, salesCurrency)}</strong><span className="tabular-nums text-slate-500">{vertexSalesTotal ? `${(item.amount / vertexSalesTotal * 100).toFixed(1)}%` : '0.0%'}</span></span></span>
                    </li>)}
                  </ul>
                </div>
              </> : <p className="py-14 text-center text-xs text-slate-500">No hay ventas para los filtros seleccionados.</p>}
            </section>

            <section aria-labelledby="vertex-products-title" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm xl:col-span-2">
              <div className="border-b border-slate-100 px-4 py-4 md:px-5"><h2 id="vertex-products-title" className="text-sm font-bold text-slate-900">Productos dentro y fuera de vértice</h2><p className="mt-1 text-[11px] text-slate-500">Clasificación de productos y monto neto vendido</p></div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] border-collapse text-left">
                  <thead className="bg-slate-50/70"><tr>{['Producto concreto', 'Clasificación', 'Ventas', `Venta · ${salesCurrency}`].map((heading) => <th key={heading} className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-slate-500 last:text-right md:px-5">{heading}</th>)}</tr></thead>
                  <tbody>{filteredVertexSales.map((row) => <tr key={row.product} className="border-t border-slate-100 hover:bg-slate-50/60"><td className="px-4 py-3.5 text-xs font-semibold text-slate-800 md:px-5">{row.product}</td><td className="px-4 py-3.5"><span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ${row.classification === 'Dentro del vértice' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{row.classification}</span></td><td className="px-4 py-3.5 text-xs tabular-nums text-slate-600">{row.salesCount}</td><td className="px-4 py-3.5 text-right text-xs font-semibold tabular-nums text-slate-900 md:px-5">{formatVertexMoney(row.amount, salesCurrency)}</td></tr>)}</tbody>
                </table>
                {filteredVertexSales.length === 0 && <p className="px-4 py-8 text-center text-xs text-slate-500">No hay productos para los filtros seleccionados.</p>}
              </div>
            </section>

            <section aria-labelledby="vertex-pot-title" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm xl:col-span-2">
              <div className="border-b border-slate-100 px-4 py-4 md:px-5"><h2 id="vertex-pot-title" className="text-sm font-bold text-slate-900">Distribución del Pote CI</h2><p className="mt-1 text-[11px] text-slate-500">Montos distribuidos según los filtros seleccionados</p></div>
              {filteredVertexPotRows.length > 0 ? <div className="overflow-x-auto">
                <table className="w-full min-w-[440px] border-collapse text-left">
                  <thead className="bg-slate-50/70"><tr><th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-slate-500 md:px-5">Beneficiario</th><th className="px-4 py-3 text-right text-[10px] font-semibold uppercase tracking-wider text-slate-500 md:px-5">Pote distribuido · {salesCurrency}</th></tr></thead>
                  <tbody>{filteredVertexPotRows.map((row) => <tr key={row.beneficiary} className="border-t border-slate-100 hover:bg-slate-50/60"><td className="px-4 py-3.5 text-xs font-medium text-slate-700 md:px-5">{row.beneficiary}</td><td className="px-4 py-3.5 text-right text-xs font-semibold tabular-nums text-slate-900 md:px-5">{formatVertexMoney(row.amount, salesCurrency)}</td></tr>)}</tbody>
                </table>
              </div> : <p className="px-4 py-10 text-center text-xs text-slate-500">No hay distribución del Pote CI para los filtros seleccionados.</p>}
            </section>
          </div>
        </div>
      )}

      <button type="button" aria-label="Volver arriba" aria-hidden={!showBackToTop} tabIndex={showBackToTop ? 0 : -1} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className={`fixed bottom-6 right-6 z-20 grid size-10 ${showBackToTop ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-2 opacity-0'} place-items-center rounded-full bg-[#1e2b58] text-white shadow-lg transition hover:bg-[#2a3b74] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300 focus-visible:ring-offset-2`}><ArrowUp aria-hidden="true" className="size-4" /></button>

      {exceptionOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setExceptionOpen(false) }}>
          <section role="dialog" aria-modal="true" aria-labelledby="exception-dialog-title" aria-describedby="exception-dialog-description" className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl" onKeyDown={(event) => { if (event.key === 'Escape') setExceptionOpen(false) }}>
            <header className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 md:px-6">
              <div><p className="text-[9px] font-bold uppercase tracking-[.16em] text-[#1e2b58]">REVISIÓN DE CONCILIACIÓN</p><h2 id="exception-dialog-title" className="mt-1 text-lg font-bold text-slate-900">Detalle de excepciones</h2><p id="exception-dialog-description" className="mt-1 text-xs text-slate-500">Casos que requieren seguimiento antes del cierre mensual.</p></div>
              <button type="button" aria-label="Cerrar detalle de excepciones" onClick={() => setExceptionOpen(false)} className="grid size-9 shrink-0 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100"><X className="size-4" /></button>
            </header>
            <div className="mx-5 mt-4 rounded-xl bg-[#1e2b58] px-4 py-3 text-white md:mx-6">
              <span className="block text-[9px] font-bold uppercase tracking-[.14em] text-indigo-200">IMPACTO TOTAL EN EXCEPCIONES</span><strong className="mt-1 block text-lg font-bold tabular-nums">{formatCaseCount(visibleExceptionTotals.cases)} · {formatMoney(visibleExceptionTotals.amount)}</strong>
            </div>
            <div className="flex flex-col gap-3 px-5 py-4 md:px-6">
              <label className="flex h-10 items-center gap-2.5 rounded-lg border border-slate-300 bg-white px-3.5 text-slate-500 transition focus-within:border-[#1e2b58] focus-within:ring-2 focus-within:ring-indigo-100">
                <Search aria-hidden="true" className="size-4 shrink-0" />
                <input
                  autoFocus
                  type="search"
                  aria-label="Buscar por código, regla o cliente"
                  value={exceptionSearch}
                  onChange={(event) => setExceptionSearch(event.target.value)}
                  placeholder="Buscar código, regla o cliente..."
                  className="min-w-0 flex-1 bg-transparent text-xs text-slate-800 outline-none placeholder:text-slate-500 [&::-webkit-search-cancel-button]:hidden"
                />
                {exceptionSearch && (
                  <button type="button" onClick={() => setExceptionSearch('')} aria-label="Limpiar búsqueda" title="Limpiar búsqueda" className="grid size-6 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200 hover:text-[#1A1446] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-200">
                    <X aria-hidden="true" className="size-3.5" />
                  </button>
                )}
              </label>
              <div role="group" aria-label="Filtrar por prioridad" className="flex gap-2 overflow-x-auto">
                {['Todas', 'Alta', 'Media'].map((item) => <button key={item} type="button" aria-pressed={exceptionPriority === item} onClick={() => setExceptionPriority(item)} className={`shrink-0 rounded-full border px-3 py-1.5 text-[10px] font-semibold transition ${exceptionPriority === item ? 'border-[#1e2b58] bg-[#1e2b58] text-white' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}>{item === 'Todas' ? 'Todas' : `${item} prioridad`}</button>)}
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5 md:px-6">
              {exceptionQuery && matchedExceptionRecords.length > 0 && (
                <p aria-live="polite" className="mb-2 text-[11px] tabular-nums text-slate-500">{matchedExceptionRecords.length} {matchedExceptionRecords.length === 1 ? 'registro coincidente' : 'registros coincidentes'}</p>
              )}
              <div className="max-h-[300px] divide-y divide-slate-100 overflow-y-auto overscroll-contain rounded-xl border border-slate-200 pr-1 [scrollbar-gutter:stable]">
                {exceptionQuery
                  ? matchedExceptionRecords.map((record) => {
                    const tone = exceptionPriorityTone[record.priority] ?? exceptionPriorityTone.Media
                    return (
                      <button key={record.key} type="button" aria-pressed={selectedException === record.title} onClick={() => setSelectedException(record.title)} className={`flex w-full items-center gap-3 p-3.5 text-left transition hover:bg-slate-50 ${selectedException === record.title ? 'bg-indigo-50/70' : 'bg-white'}`}>
                        <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${tone.icon}`}><AlertTriangle aria-hidden="true" className="size-4" /></span>
                        <span className="min-w-0 flex-1">
                          <strong className="block truncate text-xs font-semibold text-slate-800">{record.client}</strong>
                          <span className="mt-1 block truncate text-[10px] text-slate-500"><span className="font-mono font-semibold text-slate-600">{record.code}</span> · {record.title}</span>
                          <span className="mt-1 block text-[10px] font-medium tabular-nums text-slate-500">{formatCaseCount(record.cases)}</span>
                        </span>
                        <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${tone.badge}`}>{record.priority}</span>
                        <strong className="w-[76px] shrink-0 text-right text-xs font-bold tabular-nums text-slate-800">{formatMoney(record.amount)}</strong>
                      </button>
                    )
                  })
                  : filteredExceptions.map((item) => {
                    const tone = exceptionPriorityTone[item.priority] ?? exceptionPriorityTone.Media
                    return (
                      <button key={item.code} type="button" aria-pressed={selectedException === item.title} onClick={() => setSelectedException(item.title)} className={`flex w-full items-start gap-3 p-3.5 text-left transition hover:bg-slate-50 ${selectedException === item.title ? 'bg-indigo-50/70' : 'bg-white'}`}>
                        <span className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg ${tone.icon}`}><AlertTriangle aria-hidden="true" className="size-4" /></span>
                        <span className="min-w-0 flex-1">
                          <strong className="block text-xs font-semibold text-slate-800">{item.title}</strong>
                          <span className="mt-1 block text-[10px] leading-4 text-slate-500">{item.detail}</span>
                          <span className="mt-1.5 block text-[10px] font-medium tabular-nums text-slate-500"><span className="font-mono font-semibold text-slate-600">{item.code}</span> · {formatCaseCount(item.cases)}</span>
                        </span>
                        <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${tone.badge}`}>{item.priority}</span>
                        <strong className="w-[76px] shrink-0 pt-1 text-right text-xs font-bold tabular-nums text-slate-800">{item.amount}</strong>
                      </button>
                    )
                  })}
                {(exceptionQuery ? matchedExceptionRecords.length : filteredExceptions.length) === 0 && (
                  <div role="status" className="flex flex-col items-center gap-2 bg-slate-50/60 px-6 py-10 text-center">
                    <Search aria-hidden="true" className="size-5 text-slate-400" />
                    <p className="text-pretty text-xs leading-relaxed text-slate-500">{exceptionModalEmptyMessage}</p>
                  </div>
                )}
              </div>

              <section aria-labelledby="cancelled-sales-title" className="mt-5 flex flex-col gap-2.5">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 id="cancelled-sales-title" className="text-sm font-bold text-slate-900">Ventas canceladas</h3>
                  <span aria-live="polite" className="text-[11px] tabular-nums text-slate-500">{cancelledSalesTotal === 0 ? '0 clientes' : `Mostrando ${visibleCancelledSales.length} de ${cancelledSalesTotal} ${cancelledSalesTotal === 1 ? 'cliente' : 'clientes'}`}</span>
                </div>
                <div className="max-h-[260px] overflow-auto overscroll-contain rounded-xl border border-slate-200 bg-white">
                  <table className="w-full min-w-[520px] border-collapse text-left">
                    <thead>
                      <tr className="bg-slate-50">
                        <th scope="col" className="sticky top-0 z-10 h-9 bg-slate-50 px-4 shadow-[inset_0_-1px_0_#e2e8f0] "><span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Cliente</span></th>
                        <th scope="col" className="sticky top-0 z-10 h-9 bg-slate-50 px-4 shadow-[inset_0_-1px_0_#e2e8f0] "><span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Estado</span></th>
                        <th scope="col" className="sticky top-0 z-10 h-9 bg-slate-50 px-4 shadow-[inset_0_-1px_0_#e2e8f0] text-right "><span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Ventas</span></th>
                        <th scope="col" className="sticky top-0 z-10 h-9 bg-slate-50 px-4 shadow-[inset_0_-1px_0_#e2e8f0] text-right "><span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Monto cancelado · USD</span></th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleCancelledSales.map((sale) => (
                        <tr key={sale.client}>
                          <td className="px-4 py-3"><span className="text-xs font-semibold text-slate-800">{sale.client}</span></td>
                          <td className="px-4 py-3"><span className="inline-flex items-center rounded-full bg-rose-50 px-2.5 py-1 text-[10px] font-semibold text-rose-700">{sale.status}</span></td>
                          <td className="px-4 py-3 text-right"><span className="text-xs tabular-nums text-slate-700">{sale.sales.toLocaleString('en-US')}</span></td>
                          <td className="px-4 py-3 text-right"><span className="text-xs font-bold tabular-nums text-slate-800">{formatMoney(sale.amount)}</span></td>
                        </tr>
                      ))}
                      {cancelledSalesTotal === 0 && (
                        <tr className="border-t border-slate-100">
                          <td colSpan={4} className="px-6 py-10">
                            <div role="status" className="flex flex-col items-center gap-2 text-center">
                              <Search aria-hidden="true" className="size-5 text-slate-400" />
                              <p className="text-pretty text-xs leading-relaxed text-slate-500">No se encontraron ventas verificadas con los criterios seleccionados.</p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                {cancelledSalesTotal > CANCELLED_SALES_INITIAL_ROWS && (
                  <div className="flex justify-center">
                    <button type="button" aria-expanded={showAllCancelledSales} onClick={() => setShowAllCancelledSales((current) => !current)} className="inline-flex h-8 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 text-[#1e2b58] transition hover:border-[#1e2b58] hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-200">
                      <span className="text-[11px] font-semibold">{showAllCancelledSales ? 'Ver menos' : `Ver más (${cancelledSalesTotal - CANCELLED_SALES_INITIAL_ROWS})`}</span>
                      <ChevronDown aria-hidden="true" className={`size-3.5 transition-transform ${showAllCancelledSales ? 'rotate-180' : ''}`} />
                    </button>
                  </div>
                )}
              </section>
            </div>
          </section>
        </div>
      )}
    </section>
  )
}
