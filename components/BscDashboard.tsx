'use client'

import { useMemo, useState } from 'react'
import { AlertTriangle, BarChart3, Bell, Check, ChevronDown, CircleDollarSign, Clock, Download, Printer, Search, X } from 'lucide-react'
import RegistrarIngresos from '@/components/RegistrarIngresos'
import GerencialCommissionView from '@/components/GerencialCommissionView'
import IndividualCommissionView from '@/components/IndividualCommissionView'
import ExecutiveCommissionView from '@/components/ExecutiveCommissionView'
import { Sidebar } from '@/components/personas/Shell'

const tabs = [
  { id: 'ejecutivo', label: 'Ejecutivo de Comisiones', enabled: true },
  { id: 'gerencial', label: 'Gerencial de Control de Comisiones', enabled: true },
  { id: 'individual', label: 'Individual de Comisiones', enabled: true },
  { id: 'operativo', label: 'Operativo de Cierre y Aprobación', enabled: true },
]
const reconciliationRows = [
  { client: 'Grupo Andino S.A.', period: 'Julio 2026', bank: 842500, applied: 842500, commission: 691200, status: 'Cuadrado' },
  { client: 'Inversiones Litoral', period: 'Julio 2026', bank: 615000, applied: 598000, commission: 488400, status: 'Descalce' },
  { client: 'Red Médica Nacional', period: 'Julio 2026', bank: 496000, applied: 496000, commission: 412600, status: 'Cuadrado' },
  { client: 'Constructora Norte', period: 'Julio 2026', bank: 278000, applied: 278000, commission: 227000, status: 'Cuadrado' },
  { client: 'Logística Integral', period: 'Julio 2026', bank: 200000, applied: 165500, commission: 168000, status: 'Retenido' },
]
const exceptions: [string, string, string, number, string][] = [
  ['STG-2026-0814', 'Cliente no identificado', 'Referencia bancaria sin RFC asociado', 18500, 'Alta'],
  ['STG-2026-0809', 'Factura inexistente', 'INV-78421 · Grupo del Centro', 12400, 'Media'],
  ['STG-2026-0796', 'Inconsistencia de monto', 'Diferencia entre depósito y factura', 8600, 'Alta'],
  ['STG-2026-0788', 'Cliente no identificado', 'Transferencia sin referencia', 5200, 'Baja'],
]
const aging = [
  { name: 'Vigente', amount: 1380000, percent: 100, color: 'bg-emerald-500' },
  { name: '1–30 días', amount: 485000, percent: 62, color: 'bg-blue-600' },
  { name: '31–60 días', amount: 292000, percent: 43, color: 'bg-amber-500' },
  { name: '61–90 días', amount: 148000, percent: 28, color: 'bg-orange-500' },
  { name: '+90 días', amount: 75600, percent: 16, color: 'bg-rose-600' },
]
const commissionRiskRows = [
  { name: 'Grupo del Centro', days: 96, amount: 32400, initials: 'GC', period: 'Julio 2026', status: 'Retenido' },
  { name: 'Comercializadora Delta', days: 64, amount: 21800, initials: 'CD', period: 'Julio 2026', status: 'Retenido' },
  { name: 'Servicios del Pacífico', days: 38, amount: 14200, initials: 'SP', period: 'Julio 2026', status: 'Retenido' },
]
const AGING_CUTOFF_DATE = '2026-07-31'
const BCV_CUTOFF_RATE = 36.5
const FROZEN_COMMISSION_RATE = 0.06
const agingInvoices = [
  { rif: 'J-30567812-4', client: 'Grupo del Centro', executive: 'Laura Méndez', invoice: 'FAC-2026-0412 / CTR-118', issued: '2026-03-18', due: '2026-04-26', original: 48000, collected: 12000, period: 'Julio 2026', bank: 'Banco Atenas · 0084', status: 'Retenido' },
  { rif: 'J-40122984-1', client: 'Logística Integral', executive: 'Carlos Rivas', invoice: 'FAC-2026-0398 / CTR-104', issued: '2026-03-02', due: '2026-04-16', original: 27600, collected: 0, period: 'Julio 2026', bank: 'Banco Nacional · 2910', status: 'Retenido' },
  { rif: 'J-31876450-9', client: 'Comercializadora Delta', executive: 'Laura Méndez', invoice: 'FAC-2026-0467 / CTR-121', issued: '2026-04-12', due: '2026-05-28', original: 52000, collected: 9500, period: 'Julio 2026', bank: 'Banco Atenas · 0084', status: 'Retenido' },
  { rif: 'J-29875531-0', client: 'Inversiones Litoral', executive: 'Andrés Pérez', invoice: 'FAC-2026-0473 / CTR-097', issued: '2026-04-20', due: '2026-05-20', original: 41800, collected: 17000, period: 'Julio 2026', bank: 'Banco Nacional · 2910', status: 'Descalce' },
  { rif: 'J-50214478-3', client: 'Servicios del Pacífico', executive: 'Carlos Rivas', invoice: 'FAC-2026-0519 / CTR-130', issued: '2026-05-15', due: '2026-06-22', original: 36500, collected: 4200, period: 'Julio 2026', bank: 'Banco Atenas · 0084', status: 'Retenido' },
  { rif: 'J-29875531-0', client: 'Inversiones Litoral', executive: 'Andrés Pérez', invoice: 'FAC-2026-0528 / CTR-097', issued: '2026-05-22', due: '2026-06-26', original: 23900, collected: 6400, period: 'Julio 2026', bank: 'Banco Nacional · 2910', status: 'Descalce' },
  { rif: 'J-40879932-5', client: 'Red Médica Nacional', executive: 'Mariana Torres', invoice: 'FAC-2026-0566 / CTR-112', issued: '2026-06-08', due: '2026-07-08', original: 64000, collected: 28000, period: 'Julio 2026', bank: 'Banco Atenas · 0084', status: 'Cuadrado' },
  { rif: 'J-31245098-7', client: 'Constructora Norte', executive: 'Mariana Torres', invoice: 'FAC-2026-0581 / CTR-125', issued: '2026-06-15', due: '2026-07-20', original: 38700, collected: 15000, period: 'Julio 2026', bank: 'Banco Nacional · 2910', status: 'Cuadrado' },
  { rif: 'J-30018874-2', client: 'Grupo Andino S.A.', executive: 'Andrés Pérez', invoice: 'FAC-2026-0612 / CTR-101', issued: '2026-07-03', due: '2026-08-02', original: 92500, collected: 20000, period: 'Julio 2026', bank: 'Banco Atenas · 0084', status: 'Cuadrado' },
  { rif: 'J-40879932-5', client: 'Red Médica Nacional', executive: 'Mariana Torres', invoice: 'FAC-2026-0634 / CTR-112', issued: '2026-07-10', due: '2026-08-09', original: 57400, collected: 0, period: 'Julio 2026', bank: 'Banco Atenas · 0084', status: 'Cuadrado' },
  { rif: 'J-31245098-7', client: 'Constructora Norte', executive: 'Mariana Torres', invoice: 'FAC-2026-0509 / CTR-125', issued: '2026-05-06', due: '2026-06-20', original: 30200, collected: 11800, period: 'Junio 2026', bank: 'Banco Nacional · 2910', status: 'Cuadrado' },
  { rif: 'J-30018874-2', client: 'Grupo Andino S.A.', executive: 'Andrés Pérez', invoice: 'FAC-2026-0447 / CTR-101', issued: '2026-04-02', due: '2026-05-08', original: 44800, collected: 21000, period: 'Mayo 2026', bank: 'Banco Atenas · 0084', status: 'Cuadrado' },
]
const agingBuckets = [
  { filter: '+90 días', label: 'Más de 90 Días', minDays: 91 },
  { filter: '61–90 días', label: '61 a 90 Días', minDays: 61 },
  { filter: '31–60 días', label: '31 a 60 Días', minDays: 31 },
  { filter: '1–30 días', label: '1 a 30 Días', minDays: 1 },
  { filter: 'Vigente', label: 'Al Día / Por Vencer', minDays: 0 },
]
const daysPastDue = (dueDate: string) => Math.max(0, Math.round((Date.parse(AGING_CUTOFF_DATE) - Date.parse(dueDate)) / 86_400_000))
const agingBucketIndex = (days: number) => agingBuckets.findIndex((bucket) => days >= bucket.minDays)
const ATENAS_147_DATA_READY = false
const pendingExportClass = (ready: boolean) => ready ? '' : 'cursor-not-allowed opacity-50'
function PendingDataState({ message, className = '' }: { message: string; className?: string }) {
  return <div role="status" className={`flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-8 text-center ${className}`}><Clock aria-hidden="true" className="size-5 text-slate-400" /><p className="max-w-lg text-pretty text-xs leading-relaxed text-slate-500">{message}</p></div>
}
const formatMoney = (amount: number) => `$${amount.toLocaleString('en-US')}`
const downloadCsv = (filename: string, headers: string[], rows: (string | number)[][]) => {
  const escapeCell = (value: string | number) => {
    const text = String(value).normalize('NFC')
    return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
  }
  const content = [headers, ...rows].map((row) => row.map(escapeCell).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob([`\uFEFF${content}`], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
type SelectFilterProps = { label: string; value: string; options: string[]; onChange: (value: string) => void }

function SelectFilter({ label, value, options, onChange }: SelectFilterProps) {
  return <label className="flex min-w-[135px] flex-1 flex-col sm:max-w-[240px] xl:max-w-none"><span className="mb-1 truncate text-xs font-semibold text-slate-900">{label}</span><span className="relative"><select value={value} onChange={(event) => onChange(event.target.value)} className="h-9 w-full appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-8 text-xs text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100">{options.map((option) => <option key={option}>{option}</option>)}</select><ChevronDown aria-hidden="true" className="pointer-events-none absolute right-2.5 top-2.5 size-4 text-slate-400" /></span></label>
}
function AppliedFiltersLine({ items }: { items: [string, string][] }) {
  return <p aria-live="polite" className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs tabular-nums text-slate-500"><span className="font-medium text-slate-600">Filtro aplicado:</span>{items.map(([label, value], index) => <span key={label} className="inline-flex items-center gap-1.5">{index > 0 && <span aria-hidden="true">·</span>}<span>{label}: {value}</span></span>)}</p>
}



export default function BscDashboard({ initialView }: { initialView?: string }) {
  const [activeModule, setActiveModule] = useState(initialView === 'registrar-ingresos' ? 'Registrar ingresos' : initialView === 'cobro-ingreso' ? 'Cobro/Ingreso' : 'BSC Comisiones')
  const [activeTab, setActiveTab] = useState('individual')
  const [period, setPeriod] = useState('Julio 2026')
  const [client, setClient] = useState('Todos')
  const [bank, setBank] = useState('Todas')
  const [status, setStatus] = useState('Todos')
  const [agingFilter, setAgingFilter] = useState('Todos los tramos')
  const [agingExported, setAgingExported] = useState(false)
  const [riskExported, setRiskExported] = useState(false)
  const [query, setQuery] = useState('')
  const [matrixQuery, setMatrixQuery] = useState('')
  const [matrixFilter, setMatrixFilter] = useState('Todos')
  const [exceptionQuery, setExceptionQuery] = useState('')
  const [exceptionFilter, setExceptionFilter] = useState('Todos')
  const visibleRows = useMemo(() => reconciliationRows.filter((row) => (client === 'Todos' || row.client === client) && (status === 'Todos' || row.status === status) && row.client.toLowerCase().includes(query.toLowerCase())), [client, status, query])
  const tableRows = useMemo(() => visibleRows.filter((row) => (matrixFilter === 'Todos' || row.status === matrixFilter) && `${row.client} ${row.period}`.toLowerCase().includes(matrixQuery.toLowerCase())), [visibleRows, matrixFilter, matrixQuery])
  const visibleExceptions = useMemo(() => exceptions.filter(([id, cause, detail, , alert]) => (exceptionFilter === 'Todos' || alert === exceptionFilter) && `${id} ${cause} ${detail}`.toLowerCase().includes(exceptionQuery.toLowerCase())), [exceptionFilter, exceptionQuery])
  const clearFilters = () => { setPeriod('Julio 2026'); setClient('Todos'); setBank('Todas'); setStatus('Todos'); setAgingFilter('Todos los tramos'); setQuery('') }
  const exportCsv = () => {
    const content = [['Registro ID', 'Causa de retención', 'Detalle', 'Monto retenido', 'Alerta'], ...visibleExceptions.map((row) => row.map(String))].map((row) => row.map((value) => `"${value.replaceAll('"', '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a'); link.href = url; link.download = 'excepciones-cobranza-julio-2026.csv'; link.click(); URL.revokeObjectURL(url)
  }
  const exportAgingCsv = () => {
    const rows = agingInvoices
      .map((invoice) => {
        const days = daysPastDue(invoice.due)
        const outstanding = invoice.original - invoice.collected
        return { ...invoice, days, outstanding, bucket: agingBucketIndex(days) }
      })
      .filter((invoice) => (
        (period === 'Todos' || invoice.period === period)
        && (client === 'Todos' || invoice.client === client)
        && (bank === 'Todas' || invoice.bank === bank)
        && (status === 'Todos' || invoice.status === status)
        && (agingFilter === 'Todos los tramos' || agingBuckets[invoice.bucket].filter === agingFilter)
      ))
      .sort((a, b) => a.bucket - b.bucket || b.outstanding - a.outstanding)
      .map((invoice) => [
        agingBuckets[invoice.bucket].label,
        invoice.rif,
        invoice.client,
        invoice.executive,
        invoice.invoice,
        invoice.issued,
        invoice.due,
        invoice.days,
        invoice.original.toFixed(2),
        invoice.collected.toFixed(2),
        invoice.outstanding.toFixed(2),
        (invoice.days > 0 ? invoice.outstanding * FROZEN_COMMISSION_RATE : 0).toFixed(2),
        BCV_CUTOFF_RATE.toFixed(2),
        (invoice.outstanding * BCV_CUTOFF_RATE).toFixed(2),
      ])
    const periodSlug = period.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-')
    downloadCsv(`antiguedad-cartera-cxc-atenas-${periodSlug}.csv`, ['Tramo_Morosidad', 'RIF_Cliente', 'Razon_Social_Cliente', 'Ejecutivo_Comercial', 'Numero_Factura_Contrato', 'Fecha_Emision', 'Fecha_Vencimiento', 'Dias_Mora', 'Monto_Original_USD', 'Monto_Cobrado_USD', 'Saldo_Pendiente_USD', 'Comision_Congelada_USD', 'Tasa_BCV_Corte', 'Saldo_Pendiente_BS'], rows)
    setAgingExported(true)
    window.setTimeout(() => setAgingExported(false), 1500)
  }
  const exportRiskCsv = () => {
    const visibleRiskRows = commissionRiskRows.filter((item) => (
      (period === 'Todos' || item.period === period)
      && bank === 'Todas'
      && (client === 'Todos' || item.name === client)
      && (status === 'Todos' || item.status === status)
    ))
    const pausedTotal = visibleRiskRows.reduce((total, item) => total + item.amount, 0)
    const rows: (string | number)[][] = visibleRiskRows.map((item) => [item.name, item.days, item.amount.toFixed(2), 'Pausada por morosidad del cliente', item.period, 'Consolidado'])
    rows.push(['Total pausado', '', pausedTotal.toFixed(2), 'Pausada por morosidad del cliente', period === 'Todos' ? 'Todos' : period, 'Consolidado'])
    downloadCsv('comisiones-en-riesgo-atenas.csv', ['Cliente', 'Dias_Vencidos', 'Comision_Pausada_USD', 'Motivo', 'Periodo', 'Area'], rows)
    setRiskExported(true)
    window.setTimeout(() => setRiskExported(false), 1500)
  }
  const statusStyle: Record<string, string> = { Cuadrado: 'bg-emerald-50 text-emerald-700 ring-emerald-600/15', Descalce: 'bg-amber-50 text-amber-800 ring-amber-600/20', Retenido: 'bg-rose-50 text-rose-700 ring-rose-600/15' }

  return <div className="flex min-h-screen bg-slate-50 text-slate-800">
    <Sidebar active={activeModule === 'Registrar ingresos' ? 'registrar' : activeModule === 'Cobro/Ingreso' ? 'cobro' : 'bsc'} />
    <main className="min-w-0 flex-1">
      <header className="flex h-[64px] items-center justify-between border-b border-slate-200 bg-white px-5 md:px-8"><div className="flex h-9 w-full max-w-[350px] items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 text-slate-400"><Search className="size-4 shrink-0" /><input aria-label="Buscar cliente" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar cliente o referencia…" className="w-full bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400" /></div><div className="flex items-center gap-4"><button className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-50" aria-label="Notificaciones"><Bell className="size-[18px]" /><span className="absolute right-2 top-2 size-1.5 rounded-full bg-rose-500" /></button><div className="hidden items-center gap-2.5 sm:flex"><div className="grid size-8 place-items-center rounded-full bg-slate-800 text-[10px] font-semibold text-white">MG</div><div className="leading-tight"><strong className="block text-xs text-slate-700">María González</strong><span className="text-[10px] text-slate-400">Directora General</span></div><ChevronDown className="size-4 text-slate-400" /></div></div></header>
      {activeModule === 'BSC Comisiones' && <nav className="border-b border-slate-200 bg-white px-5 pt-3 md:px-8" aria-label="Tableros de comisiones"><ul className="-mb-px flex items-end gap-7 overflow-x-auto">{tabs.map((tab) => <li key={tab.id} className="shrink-0"><button type="button" onClick={() => { if (tab.enabled) setActiveTab(tab.id) }} aria-current={activeTab === tab.id ? 'page' : undefined} aria-disabled={!tab.enabled || undefined} title={tab.enabled ? undefined : 'Disponible próximamente'} className={`cursor-pointer border-b-2 px-0 pb-2 text-xs transition-colors ${activeTab === tab.id ? 'border-indigo-600 font-bold text-indigo-600' : 'border-transparent font-medium text-slate-500 hover:text-slate-800'}`}>{tab.label}</button></li>)}</ul></nav>}
      {activeModule === 'Registrar ingresos' ? <RegistrarIngresos /> : activeTab === 'individual' ? <IndividualCommissionView /> : activeTab === 'ejecutivo' ? <ExecutiveCommissionView /> : <div className="mx-auto flex max-w-[1600px] flex-col gap-5 p-4 md:p-7">
        <section className={`flex flex-col justify-between gap-3 rounded-2xl px-6 py-5 text-white shadow-sm md:flex-row md:items-center md:gap-5 ${activeTab === 'gerencial' ? 'bg-[#1e2b58]' : 'bg-slate-900'}`}><div className="min-w-0"><div className="mb-0.5 flex flex-wrap items-center gap-2"><p className="mb-0 text-[10px] font-bold uppercase tracking-[.16em] text-indigo-300">{activeTab === 'gerencial' ? 'BSC · COMISIONES' : 'BSC · COMISIONES · CIERRE OPERATIVO'}</p>{activeTab === 'operativo' && <span role="status" className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[9px] font-medium normal-case tracking-normal text-slate-300"><AlertTriangle className="size-3 shrink-0 text-amber-300" aria-hidden="true" />Sin insumos de aplicación CxC</span>}</div><h1 className="text-xl font-bold tracking-tight text-white">{activeTab === 'gerencial' ? 'Tablero Gerencial de Control de Comisiones' : 'Vista Financiera-Operativa y Conciliación'}</h1><p className="mt-1 text-[10px] font-medium uppercase tracking-[.08em] text-slate-300">{activeTab === 'gerencial' ? 'REVISIÓN, CONCILIACIÓN Y CIERRE MENSUAL' : 'S4-09 / ATENAS-116 · CONTROL DE INGRESOS, APLICACIONES Y CARTERA VENCIDA'}</p></div><button onClick={() => window.print()} className="inline-flex h-10 shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-white/20 bg-white/10 px-4 text-xs font-medium text-white transition hover:bg-white/20 md:self-auto"><Printer className="size-4" />Exportar PDF</button></section>
        {activeTab === 'operativo' && <div className="flex flex-col gap-5">
        <div className="flex flex-col"><section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm" aria-label="Filtros de conciliación"><div className="flex flex-wrap items-end gap-2.5 xl:flex-nowrap"><SelectFilter label="Período de conciliación" value={period} onChange={setPeriod} options={['Julio 2026', 'Junio 2026', 'Mayo 2026']} /><SelectFilter label="Cliente / cartera" value={client} onChange={setClient} options={['Todos', ...reconciliationRows.map((row) => row.client)]} /><SelectFilter label="Banco / cuenta de ingreso" value={bank} onChange={setBank} options={['Todas', 'Banco Atenas · 0084', 'Banco Nacional · 2910']} /><SelectFilter label="Estado de conciliación" value={status} onChange={setStatus} options={['Todos', 'Cuadrado', 'Descalce', 'Retenido']} /><SelectFilter label="Tramo de morosidad" value={agingFilter} onChange={setAgingFilter} options={['Todos los tramos', 'Vigente', '1–30 días', '31–60 días', '61–90 días', '+90 días']} /><button type="button" onClick={clearFilters} className="ml-auto inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-3 text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#1A1446]"><X aria-hidden="true" className="size-3.5" /><span className="text-xs font-medium">Limpiar</span></button></div></section><AppliedFiltersLine items={[['Período', period], ['Cliente', client], ['Banco', bank], ['Estado', status], ['Tramo', agingFilter]]} /></div>
<section aria-label="Métricas de conciliación" className="flex flex-col gap-4"><div className="grid grid-cols-1 gap-3 md:grid-cols-3">{[{ label: 'Total Ingresado en Banco', value: '$2,431,500', icon: CircleDollarSign, caption: 'Cobros procesados' }, { label: 'Total Aplicado a CxC', value: '$2,380,000', icon: Check, caption: 'Registros conciliados' }, { label: 'Total Comisión Activada', value: '$1,987,200', icon: BarChart3, caption: 'Comisiones calculadas' }].map(({ label, value, icon: Icon, caption }) => <article key={label} className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition-all duration-200 hover:shadow-md"><div className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600"><Icon className="size-4" /></span><span className="text-left text-xs font-semibold leading-tight text-slate-600">{label}</span></div><strong className="my-1 block text-2xl font-bold tracking-tight tabular-nums text-slate-900">{value}</strong><span className="block text-[11px] font-normal text-slate-400">{caption}</span></article>)}</div><div className="flex items-center justify-between gap-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3"><div className="flex min-w-0 items-center gap-3"><span className="grid size-7 shrink-0 place-items-center rounded-lg bg-amber-100 text-amber-700"><AlertTriangle className="size-4" aria-hidden="true" /></span><span className="text-xs font-semibold text-amber-900">Diferencia de Conciliación</span></div><strong className="shrink-0 text-base font-bold tabular-nums text-amber-900">−$51,500</strong></div></section>
        <section aria-labelledby="matrix-heading" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="flex flex-col gap-3 border-b border-slate-100 p-4 md:flex-row md:items-center md:justify-between md:px-5"><div className="flex items-center gap-2.5"><div><h2 id="matrix-heading" className="text-base font-bold text-slate-900">Matriz de Conciliación Tripartita</h2></div><span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">{tableRows.length} registros</span></div><div className="flex flex-col gap-2 sm:flex-row"><label className="flex h-9 min-w-0 items-center gap-2 rounded-lg border border-slate-200 px-3 text-slate-400 sm:w-64"><Search className="size-3.5 shrink-0"/><input aria-label="Buscar cliente o referencia en la matriz" value={matrixQuery} onChange={(event) => setMatrixQuery(event.target.value)} placeholder="Buscar cliente o referencia..." className="min-w-0 flex-1 bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400" /></label><button onClick={() => { const content = [['Cliente', 'Periodo', 'Ingresos Banco', 'Aplicación CxC', 'Comisión Activada', 'Estado'], ...tableRows.map((row) => [row.client, period, row.bank, row.applied, row.commission, row.status])].map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\n'); const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' })); const link = document.createElement('a'); link.href = url; link.download = 'matriz-conciliacion.csv'; link.click(); URL.revokeObjectURL(url) }} className="inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50"><Download className="size-3.5 text-slate-500"/>Exportar CSV</button></div></div><div className="mb-1 flex items-center gap-2 overflow-x-auto border-b border-slate-100 px-4 pb-4 pt-3 md:px-5">{[['Todos', visibleRows.length], ['Cuadrado', visibleRows.filter((row) => row.status === 'Cuadrado').length], ['Descalce', visibleRows.filter((row) => row.status === 'Descalce').length], ['Retenido', visibleRows.filter((row) => row.status === 'Retenido').length]].map(([name, count]) => <button key={name} type="button" aria-pressed={matrixFilter === name} onClick={() => setMatrixFilter(String(name))} className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs transition-colors ${matrixFilter === name ? 'bg-indigo-50 font-semibold text-indigo-600 shadow-sm' : 'font-medium text-slate-600 hover:bg-slate-50'}`}><span>{name === 'Todos' ? 'Todos' : name === 'Cuadrado' ? 'Cuadrados' : name === 'Descalce' ? 'Descalzados' : 'Retenidos'}</span><span className={`rounded-full px-1.5 py-0.5 text-[10px] ${matrixFilter === name ? 'bg-indigo-100/80 text-indigo-700' : 'bg-slate-100 text-slate-500'}`}>{count}</span></button>)}</div>
          <div className="overflow-x-auto"><table className="w-full min-w-[780px] border-collapse text-left"><thead className="bg-slate-50/70"><tr>{['Cliente', 'Período', 'Ingresos Banco', 'Aplicación CxC', 'Comisión Activada', 'Estado'].map((heading) => <th key={heading} className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-400">{heading}</th>)}</tr></thead><tbody>{tableRows.map((row) => <tr key={row.client} className="border-t border-slate-100 transition-colors hover:bg-slate-50/70"><td className="px-4 py-3.5 text-xs font-semibold text-slate-800">{row.client}</td><td className="px-4 py-3.5 text-xs text-slate-500">{period}</td><td className="px-4 py-3.5 text-xs font-semibold tabular-nums text-slate-900">{formatMoney(row.bank)}</td><td className="px-4 py-3.5 text-xs font-semibold tabular-nums text-slate-900">{formatMoney(row.applied)}</td><td className="px-4 py-3.5 text-xs font-semibold tabular-nums text-slate-900">{formatMoney(row.commission)}</td><td className="px-4 py-3.5"><span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ${statusStyle[row.status]}`}>{row.status}</span></td></tr>)}</tbody></table>{tableRows.length === 0 && <p className="px-4 py-8 text-center text-xs text-slate-500">No se encontraron registros con estos filtros.</p>}</div><div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-[11px] text-slate-500"><span>Mostrando {tableRows.length ? 1 : 0}–{tableRows.length} de {visibleRows.length} registros</span><div className="flex items-center gap-1"><button disabled aria-label="Página anterior" className="grid size-7 place-items-center rounded-md text-slate-300">‹</button><span className="grid size-7 place-items-center rounded-md bg-indigo-50 text-xs font-medium text-indigo-600">1</span><button disabled aria-label="Página siguiente" className="grid size-7 place-items-center rounded-md text-slate-300">›</button></div></div>
        </section>
        <section aria-labelledby="exceptions-heading" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="flex flex-col gap-3 border-b border-slate-100 p-4 md:flex-row md:items-center md:justify-between md:px-5"><div className="flex items-center gap-2.5"><div><h2 id="exceptions-heading" className="text-base font-bold text-slate-900">Panel de Excepciones de Cobranza</h2></div><span className={`rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-medium tabular-nums ${ATENAS_147_DATA_READY ? 'text-slate-600' : 'text-slate-400'}`}>{ATENAS_147_DATA_READY ? visibleExceptions.length : '—'} incidencias</span><span title="Datos de referencia hasta completar ATENAS-147" className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-500"><Clock aria-hidden="true" className="size-3" />Pendiente de datos ATENAS-147</span></div><div className="flex flex-col gap-2 sm:flex-row"><label className="flex h-9 min-w-0 items-center gap-2 rounded-lg border border-slate-200 px-3 text-slate-400 sm:w-64"><Search className="size-3.5 shrink-0"/><input disabled={!ATENAS_147_DATA_READY} aria-label="Buscar cliente o referencia en excepciones" value={exceptionQuery} onChange={(event) => setExceptionQuery(event.target.value)} placeholder="Buscar cliente o referencia..." className="min-w-0 flex-1 bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400 disabled:cursor-not-allowed" /></label><button type="button" onClick={exportCsv} disabled={!ATENAS_147_DATA_READY} title={ATENAS_147_DATA_READY ? 'Exportar registros de excepciones a CSV' : 'Disponible cuando ATENAS-147 genere registros'} className={`inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 shadow-sm transition-colors enabled:hover:bg-slate-50 ${pendingExportClass(ATENAS_147_DATA_READY)}`}><Download className="size-3.5 text-slate-500" />Exportar CSV</button></div></div><div className="mb-1 flex items-center gap-2 overflow-x-auto border-b border-slate-100 px-4 pb-4 pt-3 md:px-5">{[['Todos', exceptions.length], ['Alta', exceptions.filter((row) => row[4] === 'Alta').length], ['Media', exceptions.filter((row) => row[4] === 'Media').length], ['Baja', exceptions.filter((row) => row[4] === 'Baja').length]].map(([name, count]) => <button key={name} type="button" disabled={!ATENAS_147_DATA_READY} aria-pressed={exceptionFilter === name} onClick={() => setExceptionFilter(String(name))} className={`flex disabled:cursor-not-allowed shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs transition-colors ${exceptionFilter === name ? 'bg-indigo-50 font-semibold text-indigo-600 shadow-sm' : 'font-medium text-slate-600 hover:bg-slate-50'}`}><span>{name === 'Todos' ? 'Todos' : `Prioridad ${name}`}</span><span className={`rounded-full px-1.5 py-0.5 text-[10px] ${exceptionFilter === name ? 'bg-indigo-100/80 text-indigo-700' : 'bg-slate-100 text-slate-500'}`}>{ATENAS_147_DATA_READY ? count : '—'}</span></button>)}</div><div className="overflow-x-auto"><table className="w-full min-w-[780px] border-collapse text-left"><thead className="bg-slate-50/70"><tr>{['Registro ID', 'Cliente / Factura', 'Causa de Retención', 'Monto Retenido ($)', 'Alerta', 'Acción'].map((heading) => <th key={heading} className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-400">{heading}</th>)}</tr></thead><tbody>{ATENAS_147_DATA_READY ? visibleExceptions.map(([id, cause, detail, amount, alert]) => <tr key={id} className="border-t border-slate-100 transition-colors hover:bg-slate-50/70"><td className="px-4 py-3.5 font-mono text-[11px] font-medium text-slate-500">{id}</td><td className="px-4 py-3.5"><span className="block text-xs font-medium text-slate-800">{cause === 'Cliente no identificado' ? 'Sin identificar' : detail.split(' · ')[1] || 'Registro de cobranza'}</span><span className="block text-[10px] text-slate-500">{detail}</span></td><td className="px-4 py-3.5 text-xs text-slate-600">{cause}</td><td className="px-4 py-3.5 text-xs font-semibold tabular-nums text-slate-900">{formatMoney(amount)}</td><td className="px-4 py-3.5"><span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ${alert === 'Alta' ? 'bg-rose-50 text-rose-700' : alert === 'Media' ? 'bg-amber-50 text-amber-800' : 'bg-emerald-50 text-emerald-700'}`}>{alert}</span></td><td className="px-4 py-3.5"><button className="text-xs font-semibold text-indigo-700 hover:text-indigo-900">Revisar</button></td></tr>) : <tr><td colSpan={6} className="px-4 py-5"><PendingDataState message="Pendiente de generación de datos desde ATENAS-147 (DIG-05 — Formulario Web de Aplicación de Ingresos). La vista ATENAS-143 está validada y mostrará las excepciones en cuanto existan registros." /></td></tr>}</tbody></table>{ATENAS_147_DATA_READY && visibleExceptions.length === 0 && <p className="px-4 py-8 text-center text-xs text-slate-500">No se encontraron incidencias.</p>}</div><div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-[11px] text-slate-500"><span className="tabular-nums">{ATENAS_147_DATA_READY ? `Mostrando ${visibleExceptions.length ? 1 : 0}–${visibleExceptions.length} de ${exceptions.length} incidencias` : 'Sin registros disponibles'}</span><div className="flex items-center gap-1"><button disabled aria-label="Página anterior" className="grid size-7 place-items-center rounded-md text-slate-300">‹</button><span className="grid size-7 place-items-center rounded-md bg-indigo-50 text-xs font-medium text-indigo-600">1</span><button disabled aria-label="Página siguiente" className="grid size-7 place-items-center rounded-md text-slate-300">›</button></div></div></section>
        <section aria-labelledby="aging-heading" className="space-y-4"><header className="mb-4"><p className="mb-0.5 text-[11px] font-semibold uppercase tracking-wider text-indigo-600">CARTERA Y EXPOSICIÓN</p><h2 id="aging-heading" className="text-base font-bold text-slate-900">Control de Antigüedad de CxC y Riesgo de Comisiones</h2></header><div className="grid grid-cols-1 gap-4 lg:grid-cols-12"><article className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-200 hover:shadow-md lg:col-span-7"><div className="mb-5 flex items-start justify-between gap-3"><div><h3 className="text-base font-semibold text-slate-900">Antigüedad de cartera</h3><p className="mt-1 text-xs text-slate-400">Saldo pendiente por tramo de morosidad</p></div><button type="button" onClick={exportAgingCsv} title="Descargar antigüedad de cartera filtrada en CSV" aria-label="Descargar antigüedad de cartera filtrada en CSV" className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-xs font-medium text-[#1E2B58] transition-colors hover:border-[#93C5FD] hover:bg-[#EFF6FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#93C5FD] focus-visible:ring-offset-2">{agingExported ? <Check aria-hidden="true" className="size-3.5 text-emerald-600" /> : <Download aria-hidden="true" className="size-3.5" />}{agingExported ? 'Descargado' : 'Exportar CSV'}</button></div><div className="flex flex-col gap-4">{aging.filter((item) => agingFilter === 'Todos los tramos' || item.name === agingFilter).map((item) => <div key={item.name}><div className="flex items-center justify-between gap-3 text-xs"><span className="font-medium text-slate-600">{item.name}</span><strong className="font-semibold tabular-nums text-slate-900">{formatMoney(item.amount)}</strong></div><div className="my-2 h-2 w-full overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${item.color}`} style={{ width: `${item.percent}%` }} /></div></div>)}</div><div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-sm font-semibold text-slate-900"><span>Total de cartera vencida</span><strong className="tabular-nums">$1,000,600</strong></div></article>
            <article className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-200 hover:shadow-md lg:col-span-5"><div className="mb-4 flex flex-col gap-2 xl:flex-row xl:items-start xl:justify-between"><div className="min-w-0"><h3 className="text-base font-semibold text-slate-900">Comisiones en Riesgo</h3><div className="mt-1 flex flex-wrap items-center gap-2"><p className="text-xs text-slate-400">Pausadas por morosidad del cliente</p>{ATENAS_147_DATA_READY && <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-medium text-rose-600">{commissionRiskRows.length} casos</span>}<span title="Datos de referencia hasta completar ATENAS-147" className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-500"><Clock aria-hidden="true" className="size-3" />Pendiente de datos ATENAS-147</span></div></div><button type="button" onClick={exportRiskCsv} disabled={!ATENAS_147_DATA_READY} title={ATENAS_147_DATA_READY ? 'Descargar comisiones en riesgo filtradas en CSV' : 'Disponible cuando ATENAS-147 genere registros'} aria-label="Descargar comisiones en riesgo filtradas en CSV" className={`inline-flex h-7 shrink-0 self-end items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-xs font-medium text-[#1E2B58] transition-colors enabled:hover:border-[#93C5FD] enabled:hover:bg-[#EFF6FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#93C5FD] focus-visible:ring-offset-2 xl:self-auto ${pendingExportClass(ATENAS_147_DATA_READY)}`}>{riskExported ? <Check aria-hidden="true" className="size-3.5 text-emerald-600" /> : <Download aria-hidden="true" className="size-3.5" />}{riskExported ? 'Descargado' : 'Exportar CSV'}</button></div>{ATENAS_147_DATA_READY ? <div className="flex flex-col divide-y divide-slate-100">{commissionRiskRows.map((item) => <div key={item.name} className="flex items-center gap-3 py-3"><div className="grid size-9 shrink-0 place-items-center rounded-xl bg-rose-50 text-[10px] font-bold text-rose-600">{item.initials}</div><div className="min-w-0 flex-1"><strong className="block truncate text-xs font-semibold text-slate-900">{item.name}</strong><span className="text-xs text-slate-500">{item.days} días vencidos</span></div><strong className="text-sm font-semibold tabular-nums text-slate-900">{formatMoney(item.amount)}</strong></div>)}</div> : <PendingDataState className="min-h-44" message="Pendiente de datos desde ATENAS-147 (DIG-05 — Formulario Web de Aplicación de Ingresos). Las comisiones pausadas por morosidad se mostrarán en cuanto existan registros." />}<div className="mt-4 flex items-center justify-between rounded-xl border border-slate-200/60 bg-slate-50/80 p-4"><span className="text-sm font-medium text-slate-700">Comisión total pausada</span><strong className={`text-lg font-bold tabular-nums ${ATENAS_147_DATA_READY ? 'text-slate-900' : 'text-slate-400'}`}>{ATENAS_147_DATA_READY ? formatMoney(commissionRiskRows.reduce((total, item) => total + item.amount, 0)) : '—'}</strong></div></article></div></section>
        <footer className="pb-2 text-center text-[10px] text-slate-400">ATENAS ERP · Conciliación operativa · Datos de referencia para julio 2026</footer>
        </div>}
        {activeTab === 'gerencial' && <GerencialCommissionView />}
      </div>}
    </main>
  </div>
}
