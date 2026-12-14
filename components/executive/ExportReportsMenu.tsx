'use client'

import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, Download, FileSpreadsheet, Loader2, TriangleAlert } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import {
  describeFilters,
  downloadExecutiveReport,
  executiveReports,
  visibleExecutiveReports,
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
const BUNDLE_REPORTS: ExportReportCode[] = ['EXP-01', 'EXP-02', 'EXP-03']
const DONE_INDICATOR_MS = 2200
const TOOLTIP_DELAY_MS = 150

const formatTooltip = (code: ExportReportCode, format: ExportFormat) => {
  if (format === 'csv') return 'Descargar CSV (.csv)'
  return code === 'EXP-01' ? 'Descargar Excel con pestañas (.xlsx)' : 'Descargar Excel (.xlsx)'
}

type FilterSummaryEntry = [label: string, value: string]
type FilterSummaryPreview = 'live' | 'long-sample'

/** Display-only sample to validate long values; downloads always use the live filters. */
const LONG_FILTER_SAMPLE: FilterSummaryEntry[] = [
  ['Período de cierre', 'Julio - Diciembre 2026'],
  ['Área', 'Comercial, Consultoría e Inteligencia'],
  ['Tipo de comisión', 'Venta Nueva, Renovación y Eventos'],
  ['Estado de comisión', 'Pendiente de Activación / En Revisión'],
]

/** Switch to 'live' to show the dashboard's real (short) state: "Julio 2026" / "Todos". */
const FILTER_SUMMARY_PREVIEW: FilterSummaryPreview = 'long-sample'

function StateIcon({ pending, done, idle }: { pending: boolean; done: boolean; idle: React.ReactNode }) {
  if (pending) return <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
  if (done) return <Check className="size-3.5" aria-hidden="true" />
  return <>{idle}</>
}

export function ExportReportsMenu({ baseFilters, user }: ExportReportsMenuProps) {
  const [currency, setCurrency] = useState<ExportCurrency>('USD')
  const [pendingKey, setPendingKey] = useState<string | null>(null)
  const [doneKey, setDoneKey] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<DownloadFeedback>(null)
  const doneTimer = useRef<number | null>(null)

  useEffect(() => () => { if (doneTimer.current !== null) window.clearTimeout(doneTimer.current) }, [])

  const filters: ExportFilters = { ...baseFilters, currency }
  const liveFilters: FilterSummaryEntry[] = describeFilters(filters).filter(([label]) => label !== 'Moneda')
  const inheritedFilters = (FILTER_SUMMARY_PREVIEW as FilterSummaryPreview) === 'long-sample' ? LONG_FILTER_SAMPLE : liveFilters
  const bundleReports = executiveReports.filter((report) => BUNDLE_REPORTS.includes(report.code))
  const isBusy = pendingKey !== null

  const runDownloads = async (key: string, reports: ExportReportDefinition[], format: ExportFormat) => {
    if (isBusy || reports.length === 0) return
    setPendingKey(key)
    setDoneKey(null)
    setFeedback(null)
    try {
      const generatedAt = new Date()
      const results: { filename: string; rows: number }[] = []
      for (const report of reports) {
        results.push(await downloadExecutiveReport(report, format, { filters, user, generatedAt }))
      }
      const [first] = results
      setFeedback({
        tone: 'success',
        message: results.length === 1 && first ? `${first.filename} · ${first.rows} filas` : `${results.length} reportes descargados en .${format}`,
      })
      setDoneKey(key)
      if (doneTimer.current !== null) window.clearTimeout(doneTimer.current)
      doneTimer.current = window.setTimeout(() => setDoneKey(null), DONE_INDICATOR_MS)
    } catch {
      setFeedback({ tone: 'error', message: 'No se pudo generar el archivo. Intenta nuevamente.' })
    } finally {
      setPendingKey(null)
    }
  }

  return (
    <DropdownMenu onOpenChange={(open) => { if (!open) { setFeedback(null); setDoneKey(null) } }}>
      <DropdownMenuTrigger className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 font-medium text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 data-[popup-open]:bg-white/20">
        <FileSpreadsheet className="size-4" aria-hidden="true" />
        <span className="text-xs">Exportar Reportes</span>
        <ChevronDown className="size-3.5 opacity-80" aria-hidden="true" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" sideOffset={8} className="w-[440px] max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 bg-white p-0 font-sans text-slate-900 shadow-xl ring-0">
        <div className="flex flex-col gap-0.5 px-5 pb-3 pt-3.5">
          <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#1e2b58]">Centro de Exportación Ejecutiva</p>
          <p className="text-xs leading-relaxed text-slate-500">Los reportes heredan los filtros activos del tablero.</p>
        </div>

        <div className="mx-5 flex flex-col gap-2.5">
          <dl aria-label="Filtros heredados" className="grid grid-cols-2 items-start gap-x-5 gap-y-3 rounded-lg bg-slate-50 px-3.5 py-3">
            {inheritedFilters.map(([label, value]) => (
              <div key={label} className="flex min-w-0 flex-col gap-0.5">
                <dt className="text-[10px] font-medium text-slate-500">{label}</dt>
                <dd title={value} className="break-words text-xs font-semibold leading-snug text-slate-900">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="flex items-center justify-between gap-3 px-1">
            <span id="export-currency-label" className="text-[11px] font-medium text-slate-600">Moneda</span>
            <div role="group" aria-labelledby="export-currency-label" className="flex shrink-0 gap-0.5 rounded-lg border border-slate-200 bg-white p-0.5">
              {CURRENCIES.map((item) => {
                const checked = currency === item
                return (
                  <DropdownMenuItem
                    key={item}
                    role="menuitemradio"
                    aria-checked={checked}
                    closeOnClick={false}
                    onClick={() => setCurrency(item)}
                    className={`h-7 w-12 justify-center rounded-md px-0 py-0 ${checked ? 'bg-[#1e2b58] text-white focus:bg-[#1e2b58] focus:text-white' : 'text-slate-600 focus:bg-slate-100 focus:text-slate-900'}`}
                  >
                    <span className="text-[11px] font-semibold">{item}</span>
                  </DropdownMenuItem>
                )
              })}
            </div>
          </div>
        </div>

        <TooltipProvider delay={TOOLTIP_DELAY_MS}>
          <ul aria-label="Reportes disponibles" className="mt-2 flex flex-col">
            {visibleExecutiveReports.map((report) => (
              <li key={report.code} className="flex items-center gap-3 border-b border-slate-100 px-5 py-2 last:border-b-0">
                <span className="w-[52px] shrink-0 rounded-md bg-slate-100 py-1 text-center font-mono text-[10px] font-bold text-[#1e2b58]">{report.code}</span>
                <p title={report.description} className="min-w-0 flex-1 text-pretty text-xs font-semibold leading-snug text-slate-900">
                  {report.title}
                  {report.postMvp && <span className="ml-1.5 inline-block rounded border border-slate-200 bg-slate-50 px-1.5 align-middle text-[10px] font-medium leading-4 text-slate-500">Post-MVP</span>}
                </p>
                <div className="flex shrink-0 gap-1.5">
                  {FORMATS.map((format) => {
                    const key = `${report.code}-${format}`
                    return (
                      <Tooltip key={format}>
                        <TooltipTrigger
                          render={
                            <DropdownMenuItem
                              disabled={isBusy && pendingKey !== key}
                              aria-label={`Descargar ${report.title} en formato ${format.toUpperCase()}`}
                              closeOnClick={false}
                              onClick={() => { void runDownloads(key, [report], format) }}
                              className={`h-7 w-[50px] justify-center rounded-md border px-0 py-0 transition-colors ${doneKey === key ? 'border-emerald-200 bg-emerald-50 text-emerald-700 focus:bg-emerald-50 focus:text-emerald-700' : 'border-slate-200 bg-white text-slate-700 focus:border-[#1e2b58] focus:bg-[#1e2b58] focus:text-white'}`}
                            />
                          }
                        >
                          <StateIcon pending={pendingKey === key} done={doneKey === key} idle={<span className="text-[11px] font-semibold">.{format}</span>} />
                        </TooltipTrigger>
                        <TooltipContent side="top" sideOffset={6} className="rounded-md bg-slate-900 px-2 py-1 text-[11px] font-medium text-white shadow-md">
                          {formatTooltip(report.code, format)}
                        </TooltipContent>
                      </Tooltip>
                    )
                  })}
                </div>
              </li>
            ))}
          </ul>
        </TooltipProvider>

        <div className="flex flex-col gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-3.5">
          <div className="flex gap-2">
            <DropdownMenuItem
              disabled={isBusy && pendingKey !== 'bundle-xlsx'}
              closeOnClick={false}
              onClick={() => { void runDownloads('bundle-xlsx', bundleReports, 'xlsx') }}
              className={`h-9 flex-1 justify-center gap-2 rounded-lg px-3 transition-colors ${doneKey === 'bundle-xlsx' ? 'bg-emerald-600 text-white focus:bg-emerald-600 focus:text-white' : 'bg-[#1e2b58] text-white focus:bg-[#2a3b74] focus:text-white'}`}
            >
              <StateIcon pending={pendingKey === 'bundle-xlsx'} done={doneKey === 'bundle-xlsx'} idle={<Download className="size-3.5" aria-hidden="true" />} />
              <span className="text-xs font-semibold">{doneKey === 'bundle-xlsx' ? 'Descarga completada' : 'Descargar EXP-01 a EXP-03 en .xlsx'}</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={isBusy && pendingKey !== 'bundle-csv'}
              aria-label="Todos (.csv): descargar EXP-01 a EXP-03 en CSV"
              closeOnClick={false}
              onClick={() => { void runDownloads('bundle-csv', bundleReports, 'csv') }}
              className={`h-9 shrink-0 justify-center gap-1.5 rounded-lg border px-3 transition-colors ${doneKey === 'bundle-csv' ? 'border-emerald-200 bg-emerald-50 text-emerald-700 focus:bg-emerald-50 focus:text-emerald-700' : 'border-slate-300 bg-white text-slate-700 focus:border-[#1e2b58] focus:bg-white focus:text-[#1e2b58]'}`}
            >
              <StateIcon pending={pendingKey === 'bundle-csv'} done={doneKey === 'bundle-csv'} idle={<Download className="size-3.5" aria-hidden="true" />} />
              <span className="text-xs font-semibold">Todos (.csv)</span>
            </DropdownMenuItem>
          </div>
          <p role="status" aria-live="polite" className={`${feedback || isBusy ? 'flex' : 'sr-only'} items-center gap-1.5 text-[11px] leading-4 ${feedback?.tone === 'error' ? 'text-rose-700' : 'text-slate-500'}`}>
            {feedback && (feedback.tone === 'error' ? <TriangleAlert className="size-3 shrink-0" aria-hidden="true" /> : <Check className="size-3 shrink-0 text-emerald-600" aria-hidden="true" />)}
            <span className="truncate">{feedback?.message ?? (isBusy ? 'Generando archivo…' : '')}</span>
          </p>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
