'use client'

import { useState } from 'react'
import { Check, ChevronDown, FileSpreadsheet, Loader2, TriangleAlert } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  describeFilters,
  downloadExecutiveReport,
  executiveReports,
  type ExportCurrency,
  type ExportFilters,
  type ExportFormat,
  type ExportReportCode,
  type ExportReportDefinition,
} from '@/lib/executive-exports'

type ExportReportsMenuProps = {
  baseFilters: Omit<ExportFilters, 'currency'>
  user: string
}

type DownloadFeedback = { tone: 'success' | 'error'; message: string } | null

const FORMATS: ExportFormat[] = ['xlsx', 'csv']
const CURRENCIES: ExportCurrency[] = ['USD', 'Bs.']
const QUICK_REPORTS: ExportReportCode[] = ['EXP-01', 'EXP-02', 'EXP-03']

function SegmentedOption({ label, checked, onSelect }: { label: string; checked: boolean; onSelect: () => void }) {
  return (
    <DropdownMenuItem
      role="menuitemradio"
      aria-checked={checked}
      closeOnClick={false}
      onClick={onSelect}
      className={`h-7 flex-1 justify-center rounded-md px-2.5 py-0 ${checked ? 'bg-[#1e2b58] text-white focus:bg-[#1e2b58] focus:text-white' : 'text-slate-600 focus:bg-slate-100 focus:text-slate-900'}`}
    >
      <span className="text-[11px] font-semibold">{label}</span>
    </DropdownMenuItem>
  )
}

export function ExportReportsMenu({ baseFilters, user }: ExportReportsMenuProps) {
  const [currency, setCurrency] = useState<ExportCurrency>('USD')
  const [quickFormat, setQuickFormat] = useState<ExportFormat>('xlsx')
  const [pendingKey, setPendingKey] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<DownloadFeedback>(null)

  const filters: ExportFilters = { ...baseFilters, currency }
  const filterSummary = describeFilters(filters)
  const isBusy = pendingKey !== null

  const runDownloads = async (key: string, reports: ExportReportDefinition[], format: ExportFormat) => {
    if (isBusy || reports.length === 0) return
    setPendingKey(key)
    setFeedback(null)
    try {
      const generatedAt = new Date()
      const results = []
      for (const report of reports) {
        results.push(await downloadExecutiveReport(report, format, { filters, user, generatedAt }))
      }
      setFeedback({
        tone: 'success',
        message: results.length === 1 ? `Descargado ${results[0].filename} · ${results[0].rows} filas` : `Descargados ${results.length} reportes en .${format}`,
      })
    } catch {
      setFeedback({ tone: 'error', message: 'No se pudo generar el archivo. Intenta nuevamente.' })
    } finally {
      setPendingKey(null)
    }
  }

  return (
    <DropdownMenu onOpenChange={(open) => { if (!open) setFeedback(null) }}>
      <DropdownMenuTrigger className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 font-medium text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 data-[state=open]:bg-white/20">
        <FileSpreadsheet className="size-4" aria-hidden="true" />
        <span className="text-xs">Exportar Reportes (Excel / CSV)</span>
        <ChevronDown className="size-3.5 opacity-80" aria-hidden="true" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" sideOffset={8} className="w-[min(440px,calc(100vw-2rem))] rounded-xl border border-slate-200 bg-white p-0 font-sans text-slate-900 shadow-xl">
        <div className="flex flex-col gap-1 px-4 pb-3 pt-3.5">
          <p className="text-[9px] font-bold uppercase tracking-[.16em] text-[#1e2b58]">Centro de Exportación Ejecutiva</p>
          <p className="text-xs leading-relaxed text-slate-500">Los reportes heredan los filtros activos del tablero.</p>
        </div>

        <dl className="mx-4 grid grid-cols-2 gap-x-4 gap-y-2 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2.5">
          {filterSummary.map(([label, value]) => (
            <div key={label} className={`flex min-w-0 flex-col ${label === 'Moneda' ? 'col-span-2' : ''}`}>
              <dt className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">{label}</dt>
              <dd className="truncate text-[11px] font-semibold text-slate-700">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="grid grid-cols-2 gap-3 px-4 pb-3 pt-3">
          <div className="flex flex-col gap-1.5">
            <span id="export-currency-label" className="text-[10px] font-semibold text-slate-500">Moneda</span>
            <div role="group" aria-labelledby="export-currency-label" className="flex gap-1 rounded-lg border border-slate-200 p-0.5">
              {CURRENCIES.map((item) => <SegmentedOption key={item} label={item} checked={currency === item} onSelect={() => setCurrency(item)} />)}
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <span id="export-format-label" className="text-[10px] font-semibold text-slate-500">Formato rápido</span>
            <div role="group" aria-labelledby="export-format-label" className="flex gap-1 rounded-lg border border-slate-200 p-0.5">
              {FORMATS.map((item) => <SegmentedOption key={item} label={`.${item}`} checked={quickFormat === item} onSelect={() => setQuickFormat(item)} />)}
            </div>
          </div>
        </div>

        <DropdownMenuSeparator className="mx-0 my-0 bg-slate-100" />

        <ul aria-label="Reportes disponibles" className="flex flex-col py-1">
          {executiveReports.map((report) => (
            <li key={report.code} className="flex items-center gap-3 px-4 py-2.5">
              <span className="w-12 shrink-0 rounded-md bg-indigo-50 py-1 text-center font-mono text-[10px] font-bold text-[#1e2b58]">{report.code}</span>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="text-pretty text-xs font-semibold leading-snug text-slate-800">{report.title}</span>
                <span className="flex flex-wrap items-center gap-1.5 text-[10px] leading-4 text-slate-500">
                  {report.description}
                  {report.postMvp && <span className="rounded-full bg-amber-50 px-1.5 py-px text-[9px] font-semibold text-amber-800">Post-MVP · opcional al cierre</span>}
                </span>
              </div>
              <div className="flex shrink-0 gap-1">
                {FORMATS.map((format) => {
                  const key = `${report.code}-${format}`
                  const isPending = pendingKey === key
                  const isQuick = quickFormat === format
                  return (
                    <DropdownMenuItem
                      key={format}
                      disabled={isBusy && !isPending}
                      aria-label={`Descargar ${report.code} en formato ${format}`}
                      closeOnClick={false}
                      onClick={() => { void runDownloads(key, [report], format) }}
                      className={`h-7 w-[52px] justify-center rounded-md border px-0 py-0 ${isQuick ? 'border-[#1e2b58] bg-[#1e2b58] text-white focus:bg-[#2a3b74] focus:text-white' : 'border-slate-200 text-slate-600 focus:bg-slate-100 focus:text-slate-900'}`}
                    >
                      {isPending ? <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> : <span className="text-[10px] font-semibold">.{format}</span>}
                    </DropdownMenuItem>
                  )
                })}
              </div>
            </li>
          ))}
        </ul>

        <DropdownMenuSeparator className="mx-0 my-0 bg-slate-100" />

        <div className="flex flex-col gap-2 px-4 py-3">
          <DropdownMenuItem
            disabled={isBusy && pendingKey !== 'quick'}
            closeOnClick={false}
            onClick={() => { void runDownloads('quick', executiveReports.filter((report) => QUICK_REPORTS.includes(report.code)), quickFormat) }}
            className="h-9 justify-center gap-2 rounded-lg bg-slate-900/[.04] text-[#1e2b58] focus:bg-indigo-50 focus:text-[#1e2b58]"
          >
            {pendingKey === 'quick' ? <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> : <FileSpreadsheet className="size-3.5" aria-hidden="true" />}
            <span className="text-[11px] font-semibold">Descargar EXP-01 a EXP-03 en .{quickFormat}</span>
          </DropdownMenuItem>
          <p role="status" aria-live="polite" className={`flex min-h-4 items-center gap-1.5 text-[10px] leading-4 ${feedback?.tone === 'error' ? 'text-rose-700' : 'text-emerald-700'}`}>
            {feedback && (feedback.tone === 'error' ? <TriangleAlert className="size-3 shrink-0" aria-hidden="true" /> : <Check className="size-3 shrink-0" aria-hidden="true" />)}
            <span className="truncate">{feedback?.message ?? ''}</span>
          </p>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
