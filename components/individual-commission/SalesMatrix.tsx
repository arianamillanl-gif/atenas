'use client'

import { Fragment, useState } from 'react'
import { Download, Search } from 'lucide-react'
import type { ActivationStatus, CommissionLine, Currency } from '@/lib/individual-commission/types'
import {
  commissionOf,
  convertUsd,
  filterSalesLines,
  formatAmount,
  formatDate,
  groupSalesByClient,
  sharePercentOf,
  sumCommission,
  sumOf,
} from '@/lib/individual-commission/selectors'
import { downloadCsv } from '@/lib/individual-commission/exports'
import { ActivationBadge, Panel, SelectField } from './ui'

const activationOptions: { value: ActivationStatus | 'Todos'; label: string }[] = [
  { value: 'Todos', label: 'Todos los estatus' },
  { value: 'ACTIVADA', label: 'ACTIVADA' },
  { value: 'PENDIENTE_COBRO', label: 'PENDIENTE_COBRO' },
  { value: 'CONGELADA_MORA', label: 'CONGELADA_MORA' },
  { value: 'ANULADA', label: 'ANULADA' },
]

const columns = [
  'Cliente',
  'Servicio / Producto',
  'Vértice Analítico',
  'Fecha de Venta',
  'Monto Venta Elegible',
  'Familia de Regla',
  'Rol en la Venta',
  '% Reparto Aplicado',
  'Comisión Generada',
  'Estatus de Activación',
]
const rightAlignedColumns = [4, 7, 8]

type SalesMatrixProps = { lines: CommissionLine[]; currency: Currency; bcvRate: number }

export default function SalesMatrix({ lines, currency, bcvRate }: SalesMatrixProps) {
  const [query, setQuery] = useState('')
  const [activation, setActivation] = useState<ActivationStatus | 'Todos'>('Todos')

  const visibleLines = filterSalesLines(lines, { query, activation })
  const groups = groupSalesByClient(visibleLines)
  const totalEligibleUsd = sumOf(visibleLines, (line) => line.eligibleAmountUsd)
  const totalCommissionUsd = sumCommission(visibleLines)
  const currencyLabel = currency === 'USD' ? 'USD' : 'Bs.'

  const exportMatrix = () => {
    downloadCsv(
      `matriz-comisiones-${currency === 'USD' ? 'usd' : 'bs'}.csv`,
      ['Cliente', 'Oportunidad', 'Servicio / Producto', 'Vértice', 'Fecha de Venta', 'Monto Elegible', 'Familia de Regla', 'Rol', '% Reparto', `Comisión Generada (${currencyLabel})`, 'Estatus'],
      visibleLines.map((line) => [
        line.clientName,
        line.opportunityId,
        line.serviceName,
        line.vertex,
        formatDate(line.saleDate),
        convertUsd(line.eligibleAmountUsd, currency, bcvRate).toFixed(2),
        line.ruleFamily,
        line.salesRole,
        sharePercentOf(line),
        convertUsd(commissionOf(line), currency, bcvRate).toFixed(2),
        line.activation,
      ]),
    )
  }

  return (
    <Panel
      title="Matriz de Comisiones por Venta y Servicio"
      description="Desglose por cliente, oportunidad o venta y servicio o producto concreto."
      action={
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <label className="flex h-10 min-w-0 items-center gap-2 rounded-lg border border-slate-200 px-3 text-slate-400 sm:w-64">
            <Search aria-hidden="true" className="size-3.5 shrink-0" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Buscar cliente, oportunidad o servicio"
              placeholder="Buscar cliente, oportunidad o servicio…"
              className="min-w-0 flex-1 bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400"
            />
          </label>
          <SelectField label="ESTATUS" value={activation} options={activationOptions} onChange={setActivation} />
          <button type="button" onClick={exportMatrix} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50">
            <Download aria-hidden="true" className="size-3.5" />
            Exportar CSV
          </button>
        </div>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1180px] border-collapse text-left text-xs">
          <caption className="sr-only">Matriz de comisiones por cliente, oportunidad y servicio</caption>
          <thead className="bg-slate-50 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              {columns.map((column, index) => (
                <th key={column} scope="col" className={`whitespace-nowrap px-3 py-3 ${rightAlignedColumns.includes(index) ? 'text-right' : 'text-left'}`}>{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {groups.map((group) => (
              <Fragment key={group.clientName}>
                <tr className="border-t border-slate-200 bg-slate-50/60">
                  <th scope="rowgroup" colSpan={8} className="px-3 py-2.5 text-left text-xs font-bold text-slate-800">{group.clientName}</th>
                  <td className="px-3 py-2.5 text-right text-xs font-bold tabular-nums text-slate-900">{formatAmount(group.commissionUsd, currency, bcvRate)}</td>
                  <td />
                </tr>
                {group.opportunities.map((opportunity) => (
                  <Fragment key={opportunity.opportunityId}>
                    <tr className="border-t border-slate-100">
                      <th scope="row" colSpan={3} className="px-3 py-2 pl-6 text-left text-[11px] font-semibold text-slate-600">
                        Oportunidad <span className="font-mono">{opportunity.opportunityId}</span>
                      </th>
                      <td className="px-3 py-2 text-[11px] tabular-nums text-slate-500">{formatDate(opportunity.saleDate)}</td>
                      <td className="px-3 py-2 text-right text-[11px] font-semibold tabular-nums text-slate-700">{formatAmount(opportunity.eligibleAmountUsd, currency, bcvRate)}</td>
                      <td colSpan={3} />
                      <td className="px-3 py-2 text-right text-[11px] font-semibold tabular-nums text-slate-700">{formatAmount(opportunity.commissionUsd, currency, bcvRate)}</td>
                      <td />
                    </tr>
                    {opportunity.lines.map((line) => (
                      <tr key={line.id} className="border-t border-slate-100 transition-colors hover:bg-slate-50/70">
                        <td className="px-3 py-2.5" />
                        <td className="px-3 py-2.5 pl-8 font-medium text-slate-800">{line.serviceName}</td>
                        <td className="px-3 py-2.5">
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">{line.vertex}</span>
                        </td>
                        <td className="px-3 py-2.5 tabular-nums text-slate-600">{formatDate(line.saleDate)}</td>
                        <td className="px-3 py-2.5 text-right tabular-nums text-slate-800">{formatAmount(line.eligibleAmountUsd, currency, bcvRate)}</td>
                        <td className="px-3 py-2.5 text-slate-600">{line.ruleFamily}</td>
                        <td className="px-3 py-2.5 text-slate-600">{line.salesRole}</td>
                        <td className="px-3 py-2.5 text-right tabular-nums">
                          <span className="font-semibold text-slate-800">{sharePercentOf(line)}%</span>
                          {line.supervisionPercent > 0 && (
                            <span className="block text-[10px] text-slate-400">{line.sellerPercent}% vendedor + {line.supervisionPercent}% supervisión</span>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-slate-900">{formatAmount(commissionOf(line), currency, bcvRate)}</td>
                        <td className="px-3 py-2.5"><ActivationBadge status={line.activation} /></td>
                      </tr>
                    ))}
                  </Fragment>
                ))}
              </Fragment>
            ))}
            {groups.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-4 py-10 text-center text-xs text-slate-500">No hay comisiones para los filtros seleccionados.</td>
              </tr>
            )}
          </tbody>
          <tfoot className="border-t-2 border-slate-200 bg-slate-50 text-xs">
            <tr>
              <th scope="row" colSpan={4} className="px-3 py-3 text-left font-bold text-slate-800">Total visible</th>
              <td className="px-3 py-3 text-right font-bold tabular-nums text-slate-800">{formatAmount(totalEligibleUsd, currency, bcvRate)}</td>
              <td colSpan={3} />
              <td className="px-3 py-3 text-right font-bold tabular-nums text-slate-900">{formatAmount(totalCommissionUsd, currency, bcvRate)}</td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
    </Panel>
  )
}
