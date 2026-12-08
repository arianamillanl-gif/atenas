'use client'

import { useState } from 'react'
import { FileSpreadsheet, FileText } from 'lucide-react'
import type { ConsultantProfile, PayoutBatch, PayoutBatchStatus } from '@/lib/individual-commission/types'
import { formatAmount, formatBolivares, formatDate, formatRate, payoutBsAmount } from '@/lib/individual-commission/selectors'
import { downloadPayoutCsv, printPayoutReceipt } from '@/lib/individual-commission/exports'
import { Panel } from './ui'

const columns = [
  'Período (YYYYMM)',
  'N° Lote de Pago',
  'Fecha de Desembolso / Pago',
  'Monto Total Liquidado (USD)',
  'Tasa Oficial BCV (Bs./USD)',
  'Monto Total Pagado (Bs.)',
  'Estatus del Lote',
  'Comprobante',
]
const rightAlignedColumns = [3, 4, 5]

const statusTone: Record<PayoutBatchStatus, string> = {
  PAGADO: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  PROCESANDO_PAGO: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  RETENIDO: 'bg-rose-50 text-rose-700 ring-rose-600/20',
}

function ReceiptActions({ batch, profile }: { batch: PayoutBatch; profile: ConsultantProfile }) {
  const [message, setMessage] = useState('')
  const isAvailable = batch.status === 'PAGADO'

  const handleExcel = () => {
    downloadPayoutCsv(batch, profile)
    setMessage('Excel descargado')
  }

  const handlePdf = () => {
    const opened = printPayoutReceipt(batch, profile)
    setMessage(opened ? 'PDF listo para imprimir' : 'Permite las ventanas emergentes para generar el PDF')
  }

  return (
    <div className="flex flex-col items-start gap-1.5">
      <div className="flex gap-2">
        <button type="button" disabled={!isAvailable} onClick={handlePdf} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">
          <FileText aria-hidden="true" className="size-3.5" />
          PDF
        </button>
        <button type="button" disabled={!isAvailable} onClick={handleExcel} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">
          <FileSpreadsheet aria-hidden="true" className="size-3.5" />
          Excel
        </button>
      </div>
      <span role="status" className="text-[10px] text-slate-500">{isAvailable ? message : 'Disponible cuando el lote esté pagado'}</span>
    </div>
  )
}

type LiquidationHistoryProps = { batches: PayoutBatch[]; profile: ConsultantProfile }

export default function LiquidationHistory({ batches, profile }: LiquidationHistoryProps) {
  return (
    <Panel
      title="Historial de Liquidaciones y Pagos en Bolívares"
      description="Montos liquidados en USD y pagados en Bs. con la tasa BCV oficial de la fecha de pago. No depende del selector de moneda."
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1100px] border-collapse text-left text-xs">
          <caption className="sr-only">Historial de liquidaciones y pagos en bolívares</caption>
          <thead className="bg-slate-50 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              {columns.map((column, index) => (
                <th key={column} scope="col" className={`whitespace-nowrap px-4 py-3 ${rightAlignedColumns.includes(index) ? 'text-right' : 'text-left'}`}>{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {batches.map((batch) => {
              const bsAmount = payoutBsAmount(batch)
              return (
                <tr key={batch.batchId} className="border-t border-slate-100 transition-colors hover:bg-slate-50/70">
                  <th scope="row" className="px-4 py-3.5 text-left font-semibold tabular-nums text-slate-800">{batch.periodCode}</th>
                  <td className="px-4 py-3.5 font-mono text-[11px] text-slate-700">{batch.batchId}</td>
                  <td className="px-4 py-3.5 tabular-nums text-slate-600">{formatDate(batch.paidDate)}</td>
                  <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-slate-900">{formatAmount(batch.amountUsd, 'USD', 0)}</td>
                  <td className="px-4 py-3.5 text-right tabular-nums text-slate-700">{batch.bcvRate === null ? '—' : formatRate(batch.bcvRate)}</td>
                  <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-slate-900">{bsAmount === null ? '—' : formatBolivares(bsAmount)}</td>
                  <td className="px-4 py-3.5">
                    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ${statusTone[batch.status]}`}>{batch.status}</span>
                  </td>
                  <td className="px-4 py-3.5"><ReceiptActions batch={batch} profile={profile} /></td>
                </tr>
              )
            })}
            {batches.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-4 py-10 text-center text-xs text-slate-500">Aún no hay liquidaciones registradas.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Panel>
  )
}
