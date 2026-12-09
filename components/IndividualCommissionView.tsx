'use client'

import { useMemo, useState } from 'react'
import { Download, Search, FileDown, CalendarDays, History, AlertTriangle, X, CircleDollarSign, CheckCircle2, Clock, ChevronDown } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { LeaderPanel, type LeaderScope } from './individual-commission/LeaderPanel'

type Commission = { client: string; service: string; type: string; status: string; base: number; rate: number; amount: number; month: string; paid: string; invoice: string; daysOverdue: number }
const commissionRows: Commission[] = [
  { client: 'Farmacias del Ahorro', service: 'Gestión integral · Renovación 2026', type: 'Renovación', status: 'Pagada', base: 1250000, rate: 0.08, amount: 100000, month: 'Jul 2026', paid: '05 ago 2026', invoice: 'FAC-2026-0718', daysOverdue: 0 },
  { client: 'Salud Total EPS', service: 'Auditoría médica · Fase II', type: 'Venta Nueva', status: 'Programada', base: 980000, rate: 0.07, amount: 68600, month: 'Jul 2026', paid: '—', invoice: 'FAC-2026-0709', daysOverdue: 0 },
  { client: 'Droguerías Cruz Verde', service: 'Optimización de compras', type: 'On Hand', status: 'Aprobada', base: 740000, rate: 0.06, amount: 44400, month: 'Jul 2026', paid: '—', invoice: 'FAC-2026-0704', daysOverdue: 0 },
  { client: 'Clínica del Country', service: 'Acompañamiento estratégico', type: 'Gerencial', status: 'En revisión', base: 680000, rate: 0.05, amount: 34000, month: 'Jun 2026', paid: '—', invoice: 'FAC-2026-0612', daysOverdue: 26 },
  { client: 'Colsubsidio', service: 'Renovación de servicios', type: 'Renovación', status: 'Activada', base: 560000, rate: 0.08, amount: 44800, month: 'Jun 2026', paid: '—', invoice: 'FAC-2026-0608', daysOverdue: 0 },
  { client: 'Fundación Santa Fe', service: 'Consultoría de procesos', type: 'Venta Nueva', status: 'Observada', base: 435000, rate: 0.07, amount: 30450, month: 'May 2026', paid: '—', invoice: 'FAC-2026-0516', daysOverdue: 19 },
  { client: 'Farmacias del Ahorro', service: 'Expansión regional', type: 'Geomarketing', status: 'Pagada', base: 390000, rate: 0.04, amount: 15600, month: 'May 2026', paid: '12 jun 2026', invoice: 'FAC-2026-0503', daysOverdue: 0 },
  { client: 'Salud Total EPS', service: 'Gestión de cartera', type: 'CI', status: 'Pend. activación', base: 320000, rate: 0.05, amount: 16000, month: 'Abr 2026', paid: '—', invoice: 'FAC-2026-0411', daysOverdue: 42 },
  { client: 'Droguerías Cruz Verde', service: 'Estrategia comercial', type: 'HI', status: 'Congelada', base: 285000, rate: 0.05, amount: 14250, month: 'Abr 2026', paid: '—', invoice: 'FAC-2026-0402', daysOverdue: 74 },
  { client: 'Clínica del Country', service: 'Patrocinio evento sectorial', type: 'Patrocinios/Otros', status: 'Diferida', base: 210000, rate: 0.04, amount: 8400, month: 'Mar 2026', paid: '—', invoice: 'FAC-2026-0314', daysOverdue: 33 },
  { client: 'Colsubsidio', service: 'Onboarding de operación', type: 'On Hand', status: 'Anulada/Reservada', base: 180000, rate: 0.05, amount: 9000, month: 'Feb 2026', paid: '—', invoice: 'FAC-2026-0207', daysOverdue: 0 },
  { client: 'Fundación Santa Fe', service: 'Renovación anual', type: 'Renovación', status: 'Pagada', base: 775000, rate: 0.08, amount: 62000, month: 'Ene 2026', paid: '14 feb 2026', invoice: 'FAC-2026-0105', daysOverdue: 0 },
]
type Currency = 'USD' | 'Bs.'
const USD_TO_BS_REFERENCE_RATE = 36.5
const formatAmount = (value: number, currency: Currency) => currency === 'USD'
  ? `$${value.toLocaleString('en-US')}`
  : `Bs. ${(value * USD_TO_BS_REFERENCE_RATE).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const parseUsd = (value: string) => Number(value.replace(/[$,]/g, ''))
const formatRate = (rate: number) => `${Math.round(rate * 10000) / 100}%`
const statuses = Array.from(new Set(commissionRows.map((row) => row.status)))
const paymentHistoryRows = commissionRows.filter((row) => row.status === 'Pagada' && row.paid !== '—')
const historyColumnWidths = ['240px', '200px', '115px', '115px', '110px', '55px', '95px', '90px', '120px']
const months = ['Ago 25', 'Sep 25', 'Oct 25', 'Nov 25', 'Dic 25', 'Ene 26', 'Feb 26', 'Mar 26', 'Abr 26', 'May 26', 'Jun 26', 'Jul 26']
const monthly = months.map((month, i) => ({ month, value: [96000, 108000, 98000, 112000, 104000, 119000, 99000, 107000, 101000, 114000, 105000, 109000][i] }))
const stages = [
  ['Generada', 27, '#64748b'], ['Pend. activación', 7, '#f59e0b'], ['Activada', 19, '#3b82f6'], ['En revisión', 8, '#6366f1'], ['Observada', 4, '#f97316'], ['Aprobada', 16, '#0ea5e9'], ['Programada', 11, '#8b5cf6'], ['Pagada', 24, '#16a34a'], ['Congelada', 3, '#64748b'], ['Diferida', 3, '#d97706'], ['Anulada/reservada', 2, '#94a3b8'],
] as const
const attention = [
  { title: 'Pendientes de Activación', count: 7, amount: '$8,340,000', tone: 'amber', reasons: [['Falta de cobro efectivo', 4, '$4,720,000'], ['Pago parcial', 2, '$2,260,000'], ['Pago adelantado', 1, '$1,360,000']] },
  { title: 'Observadas o en Ajustes', count: 4, amount: '$980,000', tone: 'orange', reasons: [['Documentación incompleta', 2, '$520,000'], ['Datos incorrectos', 1, '$280,000'], ['Diferencia en parámetros', 1, '$180,000']] },
  { title: 'Congeladas o Diferidas', count: 6, amount: '$6,280,000', tone: 'blue', reasons: [['Meta global no cumplida', 3, '$3,100,000'], ['Observación de cartera', 2, '$2,240,000'], ['Reclasificación o excepción', 1, '$940,000']] },
  { title: 'Anulada o Reservada', count: 4, amount: '$980,000', tone: 'slate', reasons: [['Reserva de cierre', 2, '$560,000'], ['Anulación de compromiso', 2, '$420,000']] },
] as const
const attentionCases = attention.flatMap((category, categoryIndex) => category.reasons.flatMap(([reason, count, amount], reasonIndex) => {
  const total = Number(amount.replace(/[$,]/g, ''))
  const caseCount = Number(count)
  return Array.from({ length: caseCount }, (_, caseIndex) => ({
    category: category.title,
    reason,
    client: ['Farmacias del Ahorro', 'Salud Total EPS', 'Droguerías Cruz Verde', 'Clínica del Country', 'Colsubsidio', 'Fundación Santa Fe'][((categoryIndex * 2) + reasonIndex + caseIndex) % 6],
    service: ['Gestión integral · Renovación 2026', 'Auditoría médica · Fase II', 'Optimización de compras', 'Acompañamiento estratégico', 'Renovación de servicios', 'Consultoría de procesos'][(reasonIndex + caseIndex) % 6],
    reference: `REF-2026-${String(412 + categoryIndex * 20 + reasonIndex * 5 + caseIndex).padStart(4, '0')}`,
    amount: Math.floor(total / caseCount) + (caseIndex < total % caseCount ? 1 : 0),
  }))
}))
const types = ['Renovación', 'Venta Nueva', 'On Hand', 'Gerencial', 'Geomarketing', 'HI', 'CI', 'Patrocinios/Otros']
const typeData = types.map((name, i) => ({ name, amount: [325000, 284000, 218000, 164000, 112000, 76000, 61000, 32000][i], share: [25, 22, 17, 13, 9, 6, 5, 3][i] }))
const clientData = ['Farmacias del Ahorro', 'Salud Total EPS', 'Droguerías Cruz Verde', 'Clínica del Country', 'Colsubsidio', 'Fundación Santa Fe'].map((name, i) => ({ name, amount: [324000, 268000, 221000, 184000, 152000, 123000][i] }))
const badge: Record<string, string> = { Pagada: 'bg-emerald-50 text-emerald-700', Programada: 'bg-violet-50 text-violet-700', Aprobada: 'bg-sky-50 text-sky-700', 'En revisión': 'bg-indigo-50 text-indigo-700', Activada: 'bg-blue-50 text-blue-700', Observada: 'bg-orange-50 text-orange-700', 'Pend. activación': 'bg-amber-50 text-amber-800', Congelada: 'bg-slate-100 text-slate-700', Diferida: 'bg-amber-50 text-amber-800', 'Anulada/Reservada': 'bg-rose-50 text-rose-700' }

function Field({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: string[] }) {
  return <label className="flex min-w-[135px] flex-1 flex-col sm:max-w-[240px] xl:max-w-none"><span className="mb-1 truncate text-xs font-semibold text-slate-900">{label}</span><span className="relative"><select value={value} onChange={(event) => onChange(event.target.value)} className="h-9 w-full appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-8 text-xs text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100">{options.map((option) => <option key={option}>{option}</option>)}</select><ChevronDown aria-hidden="true" className="pointer-events-none absolute right-2.5 top-2.5 size-4 text-slate-400" /></span></label>
}
function AppliedFiltersLine({ items }: { items: [string, string][] }) {
  return <p aria-live="polite" className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs tabular-nums text-slate-500"><span className="font-medium text-slate-600">Filtro aplicado:</span>{items.map(([label, value], index) => <span key={label} className="inline-flex items-center gap-1.5">{index > 0 && <span aria-hidden="true">·</span>}<span>{label}: {value}</span></span>)}</p>
}
function FilterChips({ filters, label }: { filters: string[]; label: string }) {
  if (filters.length === 0) return null
  return <div className="flex flex-wrap gap-1.5" aria-label={`Filtros activos en ${label}`}>
    {filters.map((filter) => <span key={filter} className="max-w-full truncate rounded-full border border-slate-200 bg-slate-50 px-2 py-1 text-[9px] font-medium text-[#1A1446]">{filter}</span>)}
  </div>
}
function Panel({ title, children, className = '', filters = [] }: { title: string; children: React.ReactNode; className?: string; filters?: string[] }) {
  return <section className={`overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}><header className="flex flex-col gap-2 border-b border-slate-100 px-5 py-4"><h2 className="text-sm font-bold text-slate-800">{title}</h2><FilterChips filters={filters} label={title} /></header>{children}</section>
}
function exportCsv(rows: Commission[]) {
  const data = [['Cliente', 'Servicio / Compromiso', 'Tipo comisión', 'Estado', 'Base cálculo', 'Porcentaje', 'Monto', 'Mes comisión', 'Fecha pago'], ...rows.map((row) => [row.client, row.service, row.type, row.status, row.base, formatRate(row.rate), row.amount, row.month, row.paid])]
  const blob = new Blob([`\uFEFF${data.map((line) => line.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\r\n')}`], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = 'liquidacion-personal-atenas.csv'; link.click(); URL.revokeObjectURL(url)
}

type CollectionMonitorStatus = 'Todos' | 'Cobrado / Activado' | 'Pendiente' | 'Mora > 60 días'

function getCollectionMonitorStatus(row: Commission): Exclude<CollectionMonitorStatus, 'Todos'> {
  if (row.daysOverdue > 60) return 'Mora > 60 días'
  if (['Activada', 'Aprobada', 'Programada', 'Pagada'].includes(row.status)) return 'Cobrado / Activado'
  return 'Pendiente'
}

function CollectionMonitor({ rows, money }: { rows: Commission[]; money: (value: number) => string }) {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<CollectionMonitorStatus>('Todos')
  const visibleRows = useMemo(() => rows.filter((row) => {
    const collectionStatus = getCollectionMonitorStatus(row)
    return (status === 'Todos' || collectionStatus === status)
      && `${row.client} ${row.invoice} ${row.service}`.toLowerCase().includes(search.trim().toLowerCase())
  }), [rows, search, status])

  const statusTone: Record<Exclude<CollectionMonitorStatus, 'Todos'>, string> = {
    'Cobrado / Activado': 'bg-emerald-50 text-emerald-700',
    Pendiente: 'bg-amber-50 text-amber-800',
    'Mora > 60 días': 'bg-rose-50 text-rose-700',
  }

  return (
    <section aria-labelledby="collection-monitor-title" className="rounded-2xl border border-slate-200/80 bg-white p-5">
      <header className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <h2 id="collection-monitor-title" className="text-sm font-bold text-[#1A1446]">Monitor de Cobranza</h2>
          <p className="text-[11px] text-slate-500">Seguimiento de cobros y mora del período.</p>
        </div>
        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
          <label className="relative block w-full sm:w-56 xl:w-64">
            <span className="sr-only">Buscar cliente o factura</span>
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-2.5 size-4 text-slate-400" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar cliente o factura..." className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100" />
          </label>
          <label className="flex w-full items-center gap-2 sm:w-40">
            <span className="sr-only">Filtrar por estatus de cobranza</span>
            <select value={status} onChange={(event) => setStatus(event.target.value as CollectionMonitorStatus)} aria-label="Filtrar por estatus de cobranza" className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-600 outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100">
              {(['Todos', 'Cobrado / Activado', 'Pendiente', 'Mora > 60 días'] as const).map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          </label>
        </div>
      </header>
      <div className="max-h-[280px] overflow-auto rounded-xl border border-slate-200">
        <table className="w-full min-w-[720px] text-left text-xs">
          <caption className="sr-only">Estado de cobranza de los clientes del período</caption>
          <thead className="sticky top-0 z-10 bg-slate-50">
            <tr className="border-b border-slate-200 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
              <th scope="col" className="px-4 py-3">Cliente</th>
              <th scope="col" className="px-4 py-3">Factura / referencia</th>
              <th scope="col" className="px-4 py-3 text-right">Monto asociado</th>
              <th scope="col" className="px-4 py-3 text-right">Días de mora</th>
              <th scope="col" className="px-4 py-3">Estatus</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visibleRows.map((row) => {
              const collectionStatus = getCollectionMonitorStatus(row)
              return (
                <tr key={row.invoice} className="transition-colors hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-semibold text-slate-700">{row.client}</td>
                  <td className="px-4 py-3 font-mono text-[11px] text-slate-500">{row.invoice}</td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums text-[#1A1446]">{money(row.amount)}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-600">{row.daysOverdue} días</td>
                  <td className="px-4 py-3"><span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusTone[collectionStatus]}`}>{collectionStatus}</span></td>
                </tr>
              )
            })}
            {visibleRows.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-xs text-slate-500">No hay registros que coincidan con la búsqueda y el estatus seleccionados.</td></tr>}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-[11px] tabular-nums text-slate-400">{visibleRows.length} {visibleRows.length === 1 ? 'registro' : 'registros'}</p>
    </section>
  )
}

const currentUserIsLeader = true

export default function IndividualCommissionView() {
  const [subview, setSubview] = useState<'period' | 'history'>('period')
  const [month, setMonth] = useState('Julio')
  const [year, setYear] = useState('2026')
  const [client, setClient] = useState('Todas')
  const [type, setType] = useState('Todos')
  const [status, setStatus] = useState('Todos')
  const [criterion, setCriterion] = useState('Mes de comisión')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [activeAttention, setActiveAttention] = useState<(typeof attention)[number] | null>(null)
  const [attentionSearch, setAttentionSearch] = useState('')
  const [attentionReason, setAttentionReason] = useState('Todos')
  const [currency, setCurrency] = useState<Currency>('USD')
  const [paymentSearch, setPaymentSearch] = useState('')
  const [paymentStatus, setPaymentStatus] = useState('Todos')
  const [scope, setScope] = useState<LeaderScope>('individual')
  const money = (value: number) => formatAmount(value, currency)
  const scopedRows = useMemo(() => commissionRows.filter((row) => { const monthCode: Record<string, string> = { Julio: 'Jul', Junio: 'Jun', Mayo: 'May', Abril: 'Abr', Marzo: 'Mar' }; const periodMatches = subview === 'history' ? (month === 'Últimos 6 meses' ? ['Feb 2026', 'Mar 2026', 'Abr 2026', 'May 2026', 'Jun 2026', 'Jul 2026'].includes(row.month) : month === 'Año actual' ? row.month.endsWith('2026') : true) : row.month.startsWith(monthCode[month] ?? month) && row.month.endsWith(year); return periodMatches && (client === 'Todas' || row.client === client) && (type === 'Todos' || row.type === type) && `${row.client} ${row.service} ${row.type} ${row.status}`.toLowerCase().includes(query.toLowerCase()) }), [client, type, query, subview, month, year])
  const filteredRows = useMemo(() => status === 'Todos' ? scopedRows : scopedRows.filter((row) => row.status === status), [scopedRows, status])
  const visiblePaymentHistoryRows = useMemo(() => paymentHistoryRows.filter((row) => {
    const matchesSearch = `${row.invoice} ${row.month}`.toLowerCase().includes(paymentSearch.trim().toLowerCase())
    return matchesSearch && (paymentStatus === 'Todos' || row.status === paymentStatus)
  }), [paymentSearch, paymentStatus])
  const paymentHistoryTotalBs = visiblePaymentHistoryRows.reduce((sum, row) => sum + row.amount * USD_TO_BS_REFERENCE_RATE, 0)
  const pageSize = 6
  const pageCount = Math.max(1, Math.ceil(filteredRows.length / pageSize))
  const currentRows = filteredRows.slice((page - 1) * pageSize, page * pageSize)
  const reset = () => { setMonth('Julio'); setYear('2026'); setClient('Todas'); setType('Todos'); setStatus('Todos'); setQuery(''); setPage(1) }
  const visibleTotal = filteredRows.reduce((sum, row) => sum + row.amount, 0)
  const summaryFactor = filteredRows.length / (subview === 'period' ? 3 : commissionRows.length)
  const sumCommissions = (rows: Commission[]) => rows.reduce((sum, row) => sum + row.amount, 0)
  const activatedRows = scopedRows.filter((row) => ['Activada', 'Aprobada', 'Programada', 'Pagada'].includes(row.status))
  const pendingRows = scopedRows.filter((row) => row.status === 'Pend. activación')
  const frozenRows = scopedRows.filter((row) => row.status === 'Congelada')
  const periodKpis = [
    { label: 'Comisión Total Generada', amount: sumCommissions(scopedRows), count: scopedRows.length, context: 'Bruta del período', icon: CircleDollarSign, tone: 'bg-indigo-50 text-indigo-600' },
    { label: 'Comisión Activada por Cobranza', amount: sumCommissions(activatedRows), count: activatedRows.length, context: 'Cobrada', icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-600' },
    { label: 'Comisión Pendiente por Cobro de Cliente', amount: sumCommissions(pendingRows), count: pendingRows.length, context: 'Por cobrar', icon: Clock, tone: 'bg-amber-50 text-amber-600' },
    { label: 'Comisión Congelada por Mora de Cliente', amount: sumCommissions(frozenRows), count: frozenRows.length, context: '> 60 días mora', icon: AlertTriangle, tone: 'bg-rose-50 text-rose-600' },
  ]
  const hasActiveFilters = month !== (subview === 'period' ? 'Julio' : 'Últimos 12 meses') || year !== '2026' || client !== 'Todas' || type !== 'Todos' || status !== 'Todos' || query.trim().length > 0
  const trend = monthly.map((item) => {
    if (!hasActiveFilters) return { ...item, value: criterion === 'Fecha de pago' ? Math.round(item.value * (item.month.includes('26') ? 0.92 : 1.08)) : item.value }
    const matchedRows = filteredRows.filter((row) => {
      if (criterion === 'Fecha de pago') {
        if (row.paid === '—') return false
        const paidParts = row.paid.toLowerCase().split(' ')
        const paidMonth = ({ ene: 'Ene', feb: 'Feb', mar: 'Mar', abr: 'Abr', may: 'May', jun: 'Jun', jul: 'Jul', ago: 'Ago', sep: 'Sep', oct: 'Oct', nov: 'Nov', dic: 'Dic' } as Record<string, string>)[paidParts[1]]
        return `${paidMonth} ${paidParts[2]?.slice(-2)}` === item.month
      }
      return row.month === `${item.month.slice(0, 3)} 20${item.month.slice(-2)}`
    })
    return { ...item, value: matchedRows.reduce((sum, row) => sum + row.amount, 0) }
  })
  const chartScale = currency === 'USD' ? 1 : USD_TO_BS_REFERENCE_RATE
  const chartStep = 75000 * chartScale
  const chartData = trend.map((item) => ({ ...item, value: item.value * chartScale }))
  const chartTotal = trend.reduce((sum, item) => sum + item.value, 0)
  const chartMax = Math.max(chartStep, Math.ceil(Math.max(...chartData.map((item) => item.value), 0) / chartStep) * chartStep)
  const chartTicks = Array.from({ length: Math.round(chartMax / chartStep) + 1 }, (_, index) => index * chartStep)
  const distinctMonths = new Set(filteredRows.map((row) => row.month)).size
  const monthlyAverage = distinctMonths ? Math.round(visibleTotal / distinctMonths) : 0
  const visibleAttentionCases = useMemo(() => attentionCases.filter((item) => item.category === activeAttention?.title
    && (attentionReason === 'Todos' || item.reason === attentionReason)
    && `${item.client} ${item.service} ${item.reference} ${item.reason}`.toLocaleLowerCase().includes(attentionSearch.trim().toLocaleLowerCase())), [activeAttention, attentionReason, attentionSearch])
  const attentionTotal = visibleAttentionCases.reduce((sum, item) => sum + item.amount, 0)
  const visibleTypeData = types.map((name) => { const rows = filteredRows.filter((row) => row.type === name); const amount = rows.reduce((sum, row) => sum + row.amount, 0); const exactShare = visibleTotal ? amount / visibleTotal * 100 : 0; return { name, amount, share: Math.round(exactShare), exactShare } })
  const visibleClientData = Array.from(new Set(filteredRows.map((row) => row.client))).map((name) => ({ name, amount: filteredRows.filter((row) => row.client === name).reduce((sum, row) => sum + row.amount, 0) }))
  const activeFilterChips = [
    `${subview === 'period' ? 'Periodo' : 'Rango'}: ${subview === 'period' ? `${month} ${year}` : month}`,
    ...(client !== 'Todas' ? [`Cliente: ${client}`] : []),
    ...(type !== 'Todos' ? [`Tipo: ${type}`] : []),
    ...(status !== 'Todos' ? [`Estado: ${status}`] : []),
    ...(query.trim() ? [`Búsqueda: ${query.trim()}`] : []),
  ]
  return <div className="mx-auto flex max-w-[1600px] flex-col gap-5 p-4 md:p-7">
    <section className="flex flex-col justify-between gap-4 rounded-2xl bg-[#1e2b58] px-6 py-5 text-white shadow-sm sm:flex-row sm:items-center"><div><p className="mb-1 text-[10px] font-bold uppercase tracking-[.16em] text-blue-200">SEGUIMIENTO PERSONAL DE COMISIONES</p><h1 className="text-xl font-bold tracking-tight">Tablero Individual de Comisiones</h1><p className="mt-1 text-xs text-slate-300">Consulta y seguimiento de tu desempeño por periodo</p></div><button onClick={() => window.print()} className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-lg border border-white/20 bg-white/10 px-4 text-xs font-semibold text-white transition hover:bg-white/20 sm:self-auto"><FileDown className="size-4" />Exportar PDF</button></section>
    <section aria-label="Filtros de comisiones" className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"><div className="flex flex-wrap items-end gap-2.5 xl:flex-nowrap">{subview === 'period' ? <><Field label="Mes" value={month} onChange={setMonth} options={['Julio', 'Junio', 'Mayo', 'Abril', 'Marzo']} /><Field label="Año" value={year} onChange={setYear} options={['2026', '2025']} /></> : <Field label="Rango histórico" value={month} onChange={setMonth} options={['Últimos 12 meses', 'Últimos 6 meses', 'Año actual']} />}<Field label="Cliente" value={client} onChange={setClient} options={['Todas', ...Array.from(new Set(commissionRows.map((row) => row.client)))]} /><Field label="Tipo de comisión" value={type} onChange={setType} options={['Todos', ...types]} /><Field label="Estado de comisión" value={status} onChange={setStatus} options={['Todos', ...Array.from(new Set(commissionRows.map((row) => row.status)))]} /><button type="button" onClick={() => { reset(); setPage(1) }} className="ml-auto inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-3 text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#1A1446]"><X aria-hidden="true" className="size-3.5" /><span className="text-xs font-medium">Limpiar</span></button></div></section>
    <div className="flex flex-col"><div className="flex flex-wrap items-center justify-between gap-3"><div role="tablist" aria-label="Vista de comisiones" className="flex w-fit max-w-full gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm"><button type="button" role="tab" aria-selected={subview === 'period'} onClick={() => { setSubview('period'); setMonth((current) => ['Julio', 'Junio', 'Mayo', 'Abril', 'Marzo'].includes(current) ? current : 'Julio'); setPage(1) }} className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition ${subview === 'period' ? 'bg-[#1e2b58] text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}><CalendarDays aria-hidden="true" className="size-4" /> Mi Periodo de Comisiones</button><button type="button" role="tab" aria-selected={subview === 'history'} onClick={() => { setSubview('history'); setMonth((current) => ['Últimos 12 meses', 'Últimos 6 meses', 'Año actual'].includes(current) ? current : 'Últimos 12 meses'); setPage(1) }} className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition ${subview === 'history' ? 'bg-[#1e2b58] text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}><History aria-hidden="true" className="size-4" /> Mi Liquidación e Historial</button></div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="whitespace-nowrap text-xs tabular-nums text-slate-500">1 USD = Bs. {USD_TO_BS_REFERENCE_RATE.toLocaleString('es-VE', { minimumFractionDigits: 2 })}</span>
        <div role="group" aria-label="Moneda de visualización" className="inline-flex w-fit rounded-lg border border-slate-200 bg-slate-50 p-0.5">
          {(['USD', 'Bs.'] as const).map((option) => <button key={option} type="button" aria-pressed={currency === option} onClick={() => setCurrency(option)} className={`min-w-12 rounded-md px-2.5 py-1 text-xs font-semibold transition ${currency === option ? 'bg-[#1e2b58] text-white shadow-sm' : 'text-slate-600 hover:bg-white'}`}>{option}</button>)}
        </div>
      </div>
    </div>
    <AppliedFiltersLine items={subview === 'period' ? [['Mes', month], ['Año', year], ['Cliente', client], ['Tipo de comisión', type], ['Estado de comisión', status]] : [['Rango histórico', month], ['Cliente', client], ['Tipo de comisión', type], ['Estado de comisión', status]]} /></div>
    {currentUserIsLeader && <LeaderPanel scope={scope} onScopeChange={setScope} money={money} currency={currency} />}
    {subview === 'period' ? <>
      <section aria-label="Resumen individual de comisiones" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{periodKpis.map(({ label, amount, count, context, icon: Icon, tone }) => <article key={label} className="flex min-h-32 min-w-0 flex-col rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm"><div className="flex min-h-10 items-center gap-2"><span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${tone}`}><Icon aria-hidden="true" className="size-4" /></span><h3 className="min-w-0 text-[11px] font-semibold leading-4 text-slate-600">{label}</h3></div><strong className="mt-1.5 text-2xl font-bold tracking-tight tabular-nums text-slate-900">{money(amount)}</strong><div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs"><span className="shrink-0 font-medium tabular-nums text-slate-600">{count} Casos</span><span className="min-w-0 text-right text-slate-400">{context}</span></div></article>)}</section>
      <CollectionMonitor rows={scopedRows} money={money} />
      <div className="grid grid-cols-1 items-stretch gap-4 xl:grid-cols-12"><Panel title="Mis Comisiones por Estado" className="h-full xl:col-span-5"><div className="p-4"><div className="flex flex-col gap-2.5">{stages.map(([name, count, color]) => { const visibleCount = Math.round(count * summaryFactor); const totalStageCount = stages.reduce((sum, [, stageCount]) => sum + Math.round(stageCount * summaryFactor), 0); const percentage = totalStageCount ? (visibleCount / totalStageCount * 100).toFixed(1) : '0.0'; return <div key={name} className="flex flex-col gap-1.5"><div className="flex min-w-0 items-center justify-between gap-3"><div className="flex min-w-0 flex-wrap items-baseline gap-x-2"><span className="text-xs font-semibold text-slate-700">{name}</span><span className="text-[11px] text-slate-400"><span className="tabular-nums">{visibleCount}</span> {visibleCount === 1 ? 'caso' : 'casos'} · <span className="tabular-nums">{percentage}%</span></span></div></div><div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label={`${name}: ${visibleCount} casos, ${percentage}%`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Number(percentage)}><div className="h-full rounded-full transition-[width]" style={{ width: `${totalStageCount ? visibleCount / totalStageCount * 100 : 0}%`, backgroundColor: color }} /></div></div> })}</div><div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3.5"><div><p className="text-xs font-semibold text-slate-700">Total Comisiones</p><p className="mt-1 text-[11px] text-slate-500"><span className="tabular-nums">{stages.reduce((sum, [, count]) => sum + Math.round(count * summaryFactor), 0)}</span> casos</p></div><strong className="text-base font-bold tabular-nums text-slate-900">{money(visibleTotal)}</strong></div></div></Panel>
        <Panel title="Comisiones que requieren Atención" className="h-full xl:col-span-7"><div className="grid grid-cols-1 items-stretch gap-4 p-4 sm:grid-cols-2">{attention.map((item) => <article key={item.title} className="flex h-full flex-col justify-between rounded-xl border border-slate-200 p-5"><header className="flex items-start justify-between gap-2"><div><h3 className="text-xs font-bold text-slate-800">{item.title}</h3><p className="mt-1 text-[10px] text-slate-400">Monto afectado</p><strong className="text-lg tabular-nums text-slate-900">{money(parseUsd(item.amount))}</strong></div><span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${item.tone === 'amber' ? 'bg-amber-50 text-amber-800' : item.tone === 'orange' ? 'bg-orange-50 text-orange-700' : item.tone === 'blue' ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-700'}`}><span className="tabular-nums">{item.count}</span> casos</span></header><p className="mb-2 mt-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">PRINCIPALES RAZONES</p><div className="flex flex-col gap-1.5">{item.reasons.map(([reason, cases, amount]) => <div key={reason} className="grid grid-cols-[minmax(0,1fr)_max-content] items-start gap-x-3 text-[10px]"><span className="min-w-0 text-slate-500">{reason} <span className="tabular-nums text-slate-400">({cases})</span></span><strong className="whitespace-nowrap text-right font-semibold tabular-nums text-slate-700">{money(parseUsd(amount))}</strong></div>)}</div><div className="mt-4 border-t border-slate-100 pt-3"><button onClick={() => { setActiveAttention(item); setAttentionSearch(''); setAttentionReason('Todos') }} className="group text-left text-[10px] font-semibold text-slate-600 transition-colors duration-300 hover:text-[#1e2b58] hover:underline hover:underline-offset-4 focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">Revisar casos <span aria-hidden="true" className="inline-block transition-transform duration-200 group-hover:translate-x-1">→</span></button></div></article>)}</div></Panel>
      </div>
    </> : <>
      <section aria-labelledby="effective-payment-title" className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"><div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"><div><h2 id="effective-payment-title" className="text-sm font-bold text-slate-800">Fecha Efectiva por Pago</h2><p className="text-[11px] text-slate-500">Comisiones liquidadas mensualmente · Últimos 12 meses</p></div><label className="block w-full sm:w-auto"><span className="sr-only">Criterio de fecha para la gráfica</span><select value={criterion} onChange={(event) => setCriterion(event.target.value)} aria-label="Criterio de fecha para la gráfica" className="h-8 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 sm:w-auto"><option>Mes de comisión</option><option>Fecha de pago</option></select></label></div><div className="h-[155px] w-full"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}><defs><linearGradient id="commissionAreaGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1A1446" stopOpacity={0.2} /><stop offset="100%" stopColor="#1A1446" stopOpacity={0} /></linearGradient></defs><CartesianGrid vertical={false} stroke="#f1f3f7" /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10 }} tickFormatter={(value) => String(value).slice(0, 3)} interval={0} padding={{ left: 0, right: 0 }} /><YAxis domain={[0, chartMax]} ticks={chartTicks} width={50} axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} tickFormatter={(value) => value === 0 ? money(0) : `${currency === 'USD' ? '$' : 'Bs. '}${Math.round(Number(value) / 1000)}k`} /><Tooltip cursor={{ stroke: '#cbd5e1', strokeDasharray: '3 3' }} content={({ active, payload, label }) => active && payload?.length ? <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-lg"><p className="text-[11px] font-semibold text-slate-700">{label}</p><p className="mt-0.5 text-[10px] text-slate-400">Criterio: {criterion}</p><p className="mt-1 text-sm font-bold tabular-nums text-slate-900">{money(Number(payload[0].value) / chartScale)}</p></div> : null} /><Area type="monotone" dataKey="value" stroke="#1A1446" strokeWidth={2.5} fill="url(#commissionAreaGradient)" activeDot={{ r: 5, fill: '#ffffff', stroke: '#1A1446', strokeWidth: 2.5 }} dot={false} /></AreaChart></ResponsiveContainer></div><footer className="mt-2 flex items-center justify-between gap-4 border-t border-slate-100 pt-2.5 text-xs text-slate-500"><span>Promedio mensual: <strong className="tabular-nums text-slate-800">{money(Math.round(chartTotal / trend.length))}</strong></span><span className="text-right">Total del rango: <strong className="tabular-nums text-slate-800">{money(chartTotal)}</strong></span></footer></section>
      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-2"><Panel title="Comisiones por Tipo de Comisión" className="h-full" filters={activeFilterChips}><div className="flex h-full flex-col gap-3.5 p-5">{visibleTypeData.map((item) => <div key={item.name}><div className="mb-1.5 flex min-w-0 items-center justify-between gap-3 text-[11px]"><span className="min-w-0 truncate font-medium text-slate-800">{item.name}</span><span className="shrink-0 tabular-nums font-semibold text-slate-800">{item.share}% · {money(item.amount)}</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label={`${item.name}: ${item.share}%`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={item.share}><div className="h-full rounded-full bg-[#1A1446] transition-[width] duration-300" style={{ width: `${item.exactShare}%` }} /></div></div>)}<div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs"><span className="font-medium text-slate-500">Total del desglose</span><strong className="tabular-nums font-semibold text-slate-800">{money(visibleTypeData.reduce((sum, item) => sum + item.amount, 0))}</strong></div></div></Panel><Panel title="Comisiones por Cliente o Servicio" className="h-full" filters={activeFilterChips}><div className="flex h-full flex-col gap-3.5 p-5">{visibleClientData.map((item) => { const share = visibleTotal ? item.amount / visibleTotal * 100 : 0; return <div key={item.name}><div className="mb-1.5 flex min-w-0 items-center justify-between gap-3 text-[11px]"><span className="min-w-0 truncate font-medium text-slate-800">{item.name}</span><span className="shrink-0 tabular-nums font-semibold text-slate-800">{money(item.amount)}</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label={`${item.name}: ${share.toFixed(1)}%`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Number(share.toFixed(1))}><div className="h-full rounded-full bg-[#1A1446] transition-[width] duration-300" style={{ width: `${share}%` }} /></div></div> })}</div></Panel></div>
      <section aria-labelledby="personal-liquidation-title" className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"><header className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"><div className="min-w-0"><h2 id="personal-liquidation-title" className="text-sm font-bold text-slate-800">Detalle de Liquidación Personal</h2><p className="mt-1 text-[11px] text-slate-500">Rango: {month}</p></div><div className="flex flex-wrap items-center gap-2.5"><label className="flex h-9 w-full items-center gap-2 rounded-lg border border-slate-200 px-3 text-slate-400 sm:w-52"><Search aria-hidden="true" className="size-3.5 shrink-0" /><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1) }} aria-label="Buscar liquidación" placeholder="Buscar..." className="min-w-0 flex-1 bg-transparent text-xs text-slate-700 outline-none" /></label><select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1) }} aria-label="Filtrar por estado" className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 outline-none focus-visible:ring-2 focus-visible:ring-[#1e2b58]/30 sm:w-44">{['Todos', ...statuses].map((name) => <option key={name} value={name}>{name === 'Todos' ? 'Todos los estados' : name}</option>)}</select><button onClick={() => exportCsv(filteredRows)} className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"><Download aria-hidden="true" className="size-3.5" />Exportar</button></div></header><div className="overflow-x-auto"><table className="w-full min-w-[1140px] table-fixed text-left"><colgroup>{historyColumnWidths.map((width, index) => <col key={index} style={{ width }} />)}</colgroup><thead className="bg-slate-50"><tr>{['CLIENTE', 'SERVICIO / COMPROMISO', 'TIPO COMISIÓN', 'ESTADO', 'BASE CÁLCULO', '%', 'MONTO', 'MES COM', 'FECHA PAGO'].map((heading) => <th key={heading} scope="col" className={`px-3.5 py-2.5 whitespace-normal text-[11px] font-semibold uppercase tracking-wider text-slate-400 ${['BASE CÁLCULO', '%', 'MONTO'].includes(heading) ? 'text-right' : 'text-left'}`}>{heading}</th>)}</tr></thead><tbody>{currentRows.map((row) => <tr key={`${row.client}-${row.service}`} className="border-b border-slate-100 transition-colors hover:bg-slate-50/70"><td title={row.client} className="min-w-0 truncate px-3.5 py-2.5 align-middle text-xs font-semibold leading-5 text-slate-800">{row.client}</td><td style={{ whiteSpace: 'normal' }} className="px-3.5 py-2.5 align-middle text-[11px] leading-5 text-slate-500">{row.service}</td><td style={{ whiteSpace: 'normal' }} className="px-3.5 py-2.5 align-middle text-[11px] leading-5 text-slate-600">{row.type}</td><td className="px-3.5 py-2.5 align-middle"><span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ${badge[row.status]}`}>{row.status}</span></td><td className="whitespace-nowrap px-3.5 py-2.5 text-right align-middle text-[11px] tabular-nums text-slate-600">{money(row.base)}</td><td className="whitespace-nowrap px-3.5 py-2.5 text-right align-middle text-[11px] tabular-nums text-slate-600">{formatRate(row.rate)}</td><td className="whitespace-nowrap px-3.5 py-2.5 text-right align-middle text-xs font-semibold tabular-nums text-slate-800">{money(row.amount)}</td><td className="whitespace-nowrap px-3.5 py-2.5 align-middle text-[11px] text-slate-500">{row.month}</td><td className="whitespace-nowrap px-3.5 py-2.5 align-middle text-[11px] text-slate-500">{row.paid}</td></tr>)}</tbody></table>{currentRows.length === 0 && <p className="p-8 text-center text-xs text-slate-500">No hay registros con los filtros seleccionados.</p>}</div><footer className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-[10px] text-slate-500"><span>Mostrando {filteredRows.length ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, filteredRows.length)} de {filteredRows.length} registros</span><div className="flex items-center gap-2"><button onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={page === 1} aria-label="Página anterior" className="rounded-md border border-slate-200 px-2.5 py-1 disabled:opacity-40">Anterior</button><span>Página {page} de {pageCount}</span><button onClick={() => setPage((value) => Math.min(pageCount, value + 1))} disabled={page === pageCount} aria-label="Página siguiente" className="rounded-md border border-slate-200 px-2.5 py-1 disabled:opacity-40">Siguiente</button></div></footer></section>
      <section aria-labelledby="payment-history-title" className="rounded-2xl border border-slate-200/80 bg-white p-5">
        <header className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <h2 id="payment-history-title" className="text-sm font-bold text-slate-800">Historial de Pagos en Bs.</h2>
            <p className="text-[11px] text-slate-500">Registro histórico de liquidaciones pagadas en bolívares y tasa aplicada.</p>
          </div>
          <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center lg:w-auto">
            <label className="relative block w-full sm:w-56">
              <span className="sr-only">Buscar referencia o período</span>
              <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-2.5 size-4 text-slate-400" />
              <input value={paymentSearch} onChange={(event) => setPaymentSearch(event.target.value)} placeholder="Buscar referencia o período..." className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100" />
            </label>
            <label className="block w-full sm:w-36">
              <span className="sr-only">Filtrar por estatus de pago</span>
              <select value={paymentStatus} onChange={(event) => setPaymentStatus(event.target.value)} aria-label="Filtrar por estatus de pago" className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-600 outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100">
                {['Todos', ...statuses].map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
            </label>
          </div>
        </header>
        <div className="max-h-[280px] overflow-y-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[680px] text-left text-xs">
            <caption className="sr-only">Historial de liquidaciones y pagos en bolívares</caption>
            <thead className="sticky top-0 z-10 bg-slate-50">
              <tr className="border-b border-slate-200 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                <th scope="col" className="px-4 py-3 text-left">Período / fecha</th>
                <th scope="col" className="px-4 py-3 text-left">Referencia / liquidación</th>
                <th scope="col" className="px-4 py-3 text-right">Tasa de cambio</th>
                <th scope="col" className="px-4 py-3 text-right">Monto en Bs.</th>
                <th scope="col" className="px-4 py-3 text-center">Estatus</th>
              </tr>
            </thead>
            <tbody>
              {visiblePaymentHistoryRows.map((row) => <tr key={row.invoice} className="border-b border-slate-100 last:border-b-0">
                <td className="px-4 py-3.5 text-left"><span className="block font-medium text-slate-700">{row.month}</span><span className="mt-1 block text-[10px] text-slate-400">{row.paid}</span></td>
                <td className="px-4 py-3.5 text-left"><span className="block font-mono text-[11px] text-slate-700">{row.invoice}</span><span className="mt-1 block text-[10px] text-slate-400">{row.service}</span></td>
                <td className="whitespace-nowrap px-4 py-3.5 text-right tabular-nums text-slate-600">Bs. {USD_TO_BS_REFERENCE_RATE.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / USD</td>
                <td className="whitespace-nowrap px-4 py-3.5 text-right font-semibold tabular-nums text-slate-800">Bs. {(row.amount * USD_TO_BS_REFERENCE_RATE).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                <td className="px-4 py-3.5 text-center"><span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">Pagada</span></td>
              </tr>)}
              {visiblePaymentHistoryRows.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-xs text-slate-500">No hay pagos que coincidan con la búsqueda y el estatus seleccionados.</td></tr>}
            </tbody>
          </table>
        </div>
        <footer className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-400">
          <p>{visiblePaymentHistoryRows.length} {visiblePaymentHistoryRows.length === 1 ? 'registro' : 'registros'}</p>
          <p className="font-semibold tabular-nums text-slate-600">Total: Bs. {paymentHistoryTotalBs.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
        </footer>
      </section>
    </>}
    {activeAttention && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setActiveAttention(null) }}>
      <section role="dialog" aria-modal="true" aria-labelledby="attention-dialog-title" aria-describedby="attention-dialog-description" className="flex max-h-[min(760px,92vh)] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl" onKeyDown={(event) => { if (event.key === 'Escape') setActiveAttention(null) }}>
        <header className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 md:px-6">
          <div><p className="text-[9px] font-bold uppercase tracking-[.16em] text-[#1A1446]">COMISIONES QUE REQUIEREN ATENCIÓN</p><h2 id="attention-dialog-title" className="mt-1 text-lg font-bold text-slate-900">{activeAttention.title}</h2><p id="attention-dialog-description" className="mt-1 text-xs text-slate-500">{activeAttention.title === 'Pendientes de Activación' ? 'Casos pendientes de validación o gestión en el periodo actual.' : activeAttention.title === 'Observadas o en Ajustes' ? 'Casos observados que requieren corrección o documentación.' : activeAttention.title === 'Congeladas o Diferidas' ? 'Casos detenidos o diferidos que requieren seguimiento.' : 'Casos anulados o reservados para revisión del periodo.'}</p></div>
          <button type="button" aria-label="Cerrar detalle de casos" onClick={() => setActiveAttention(null)} className="grid size-9 shrink-0 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100"><X aria-hidden="true" className="size-4" /></button>
        </header>
        <div className="mx-5 mt-4 rounded-xl bg-[#1A1446] px-4 py-3 text-white md:mx-6"><span className="block text-[9px] font-bold uppercase tracking-[.14em] text-indigo-200">IMPACTO TOTAL EN ESTA CATEGORÍA</span><strong className="mt-1 block text-lg font-bold tabular-nums">{visibleAttentionCases.length} {visibleAttentionCases.length === 1 ? 'caso' : 'casos'} · {money(attentionTotal)}</strong></div>
        <div className="flex flex-col gap-3 px-5 py-4 md:px-6">
          <label className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-slate-400"><Search aria-hidden="true" className="size-4 shrink-0" /><input autoFocus aria-label="Buscar cliente, servicio o referencia" value={attentionSearch} onChange={(event) => setAttentionSearch(event.target.value)} placeholder="Buscar cliente, servicio o referencia..." className="w-full bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400" /></label>
          <div role="group" aria-label="Filtrar casos por razón" className="flex gap-2 overflow-x-auto pb-1">
            {['Todos', ...activeAttention.reasons.map(([reason]) => reason)].map((reason) => <button key={reason} type="button" aria-pressed={attentionReason === reason} onClick={() => setAttentionReason(reason)} className={`h-8 shrink-0 rounded-full border px-3 text-[10px] font-semibold transition ${attentionReason === reason ? 'border-[#1A1446] bg-[#1A1446] text-white' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}>{reason}</button>)}
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5 md:px-6"><div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
          {visibleAttentionCases.map((item) => <article key={item.reference} className="flex items-start gap-3 bg-white p-3.5 sm:items-center">
            <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-amber-50 text-amber-600 sm:mt-0"><AlertTriangle aria-hidden="true" className="size-4" /></span>
            <span className="min-w-0 flex-1"><strong className="block text-xs font-semibold text-slate-800">{item.client}</strong><span className="mt-1 block text-[10px] leading-4 text-slate-500">{item.service} · {item.reference}</span></span>
            <span className="flex shrink-0 flex-col items-end gap-1.5"><span className="max-w-[150px] truncate rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-semibold text-amber-800">{item.reason}</span><strong className="text-right text-xs font-bold tabular-nums text-slate-800">{money(item.amount)}</strong></span>
          </article>)}
          {visibleAttentionCases.length === 0 && <p className="px-4 py-8 text-center text-xs text-slate-500">No se encontraron casos para los filtros seleccionados.</p>}
        </div></div>
      </section>
    </div>}
    <footer className="pb-2 text-center text-[10px] text-slate-400">ATENAS ERP · Tablero individual · Datos de referencia para julio 2026</footer>
  </div>
}
