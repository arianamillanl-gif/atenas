import type { CollectionRecord, Currency } from '@/lib/individual-commission/types'
import {
  MORA_FREEZE_DAYS,
  formatAmount,
  formatDate,
  resolveCollectionTrigger,
  saldoOf,
  sumOf,
} from '@/lib/individual-commission/selectors'
import { Panel, TriggerBadge } from './ui'

const columns = [
  'Cliente',
  'N° Factura / Contrato',
  'Fecha Vencimiento CxC',
  'Días de Mora',
  'Monto Facturado',
  'Monto Cobrado',
  'Saldo Pendiente',
  'Impacto en Comisión',
  'Estatus Disparador',
]
const rightAlignedColumns = [4, 5, 6, 7]

type CollectionMonitorProps = { records: CollectionRecord[]; currency: Currency; bcvRate: number }

export default function CollectionMonitor({ records, currency, bcvRate }: CollectionMonitorProps) {
  const totals = {
    billed: sumOf(records, (record) => record.billedUsd),
    collected: sumOf(records, (record) => record.collectedUsd),
    balance: sumOf(records, saldoOf),
    impact: sumOf(records, (record) => record.commissionImpactUsd),
  }

  return (
    <Panel
      title="Monitor de Estatus de Cobranza"
      description={`Facturas que liberan, mantienen pendiente o congelan la comisión. Mora mayor a ${MORA_FREEZE_DAYS} días congela la comisión.`}
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1180px] border-collapse text-left text-xs">
          <caption className="sr-only">Estatus de cobranza de facturas y su impacto en la comisión</caption>
          <thead className="bg-slate-50 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              {columns.map((column, index) => (
                <th key={column} scope="col" className={`whitespace-nowrap px-4 py-3 ${rightAlignedColumns.includes(index) ? 'text-right' : 'text-left'}`}>{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {records.map((record) => {
              const balance = saldoOf(record)
              const isInArrears = record.daysOverdue > MORA_FREEZE_DAYS
              return (
                <tr key={record.id} className="border-t border-slate-100 transition-colors hover:bg-slate-50/70">
                  <th scope="row" className="px-4 py-3.5 text-left font-semibold text-slate-800">{record.clientName}</th>
                  <td className="px-4 py-3.5">
                    <span className="block text-slate-700">{record.documentRef}</span>
                    <span className="block font-mono text-[10px] text-slate-400">{record.opportunityId}</span>
                  </td>
                  <td className="px-4 py-3.5 tabular-nums text-slate-600">{formatDate(record.dueDate)}</td>
                  <td className={`px-4 py-3.5 text-left font-semibold tabular-nums ${isInArrears ? 'text-rose-700' : record.daysOverdue > 0 ? 'text-amber-700' : 'text-slate-500'}`}>{record.daysOverdue}</td>
                  <td className="px-4 py-3.5 text-right tabular-nums text-slate-700">{formatAmount(record.billedUsd, currency, bcvRate)}</td>
                  <td className="px-4 py-3.5 text-right tabular-nums text-slate-700">{formatAmount(record.collectedUsd, currency, bcvRate)}</td>
                  <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-slate-900">{formatAmount(balance, currency, bcvRate)}</td>
                  <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-slate-900">{formatAmount(record.commissionImpactUsd, currency, bcvRate)}</td>
                  <td className="px-4 py-3.5"><TriggerBadge trigger={resolveCollectionTrigger(record)} /></td>
                </tr>
              )
            })}
            {records.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-4 py-10 text-center text-xs text-slate-500">No hay facturas en cobranza para este período.</td>
              </tr>
            )}
          </tbody>
          <tfoot className="border-t-2 border-slate-200 bg-slate-50 text-xs">
            <tr>
              <th scope="row" colSpan={4} className="px-4 py-3 text-left font-bold text-slate-800">Total del período</th>
              <td className="px-4 py-3 text-right font-bold tabular-nums text-slate-800">{formatAmount(totals.billed, currency, bcvRate)}</td>
              <td className="px-4 py-3 text-right font-bold tabular-nums text-slate-800">{formatAmount(totals.collected, currency, bcvRate)}</td>
              <td className="px-4 py-3 text-right font-bold tabular-nums text-slate-800">{formatAmount(totals.balance, currency, bcvRate)}</td>
              <td className="px-4 py-3 text-right font-bold tabular-nums text-slate-900">{formatAmount(totals.impact, currency, bcvRate)}</td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
    </Panel>
  )
}
