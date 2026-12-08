import { formatBolivares, formatDate, formatRate, formatUsd, payoutBsAmount } from './selectors'
import type { ConsultantProfile, PayoutBatch } from './types'

export function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const content = [headers, ...rows].map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob([`\uFEFF${content}`], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function downloadPayoutCsv(batch: PayoutBatch, profile: ConsultantProfile) {
  downloadCsv(
    `comprobante-${batch.batchId}.csv`,
    ['Consultor', 'Código', 'Período', 'Lote de pago', 'Fecha de pago', 'Monto liquidado (USD)', 'Tasa BCV (Bs./USD)', 'Monto pagado (Bs.)', 'Estatus'],
    [[
      profile.fullName,
      profile.executiveCode,
      batch.periodCode,
      batch.batchId,
      formatDate(batch.paidDate),
      batch.amountUsd.toFixed(2),
      batch.bcvRate?.toFixed(2) ?? '',
      payoutBsAmount(batch)?.toFixed(2) ?? '',
      batch.status,
    ]],
  )
}

const escapeHtml = (value: string) =>
  value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

// Returns false when the browser blocks the popup, so the caller can explain the fallback.
export function printPayoutReceipt(batch: PayoutBatch, profile: ConsultantProfile): boolean {
  const popup = window.open('', '_blank')
  if (!popup) return false
  const bsAmount = payoutBsAmount(batch)
  const fields: [string, string][] = [
    ['Consultor', profile.fullName],
    ['Código', profile.executiveCode],
    ['Período', batch.periodCode],
    ['Lote de pago', batch.batchId],
    ['Fecha de pago', formatDate(batch.paidDate)],
    ['Monto liquidado', formatUsd(batch.amountUsd)],
    ['Tasa BCV', batch.bcvRate === null ? '—' : `Bs. ${formatRate(batch.bcvRate)}`],
    ['Monto pagado', bsAmount === null ? '—' : formatBolivares(bsAmount)],
  ]
  const rows = fields.map(([label, value]) => `<tr><th>${escapeHtml(label)}</th><td>${escapeHtml(value)}</td></tr>`).join('')
  popup.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Comprobante ${escapeHtml(batch.batchId)}</title><style>body{font-family:Arial,sans-serif;color:#0f172a;padding:40px}h1{font-size:20px;color:#1e2b58}p{color:#475569;font-size:13px}table{border-collapse:collapse;width:100%;margin-top:24px}th,td{padding:10px;border-bottom:1px solid #e2e8f0;text-align:left;font-size:13px}th{width:40%;color:#475569;font-weight:600}</style></head><body><h1>Comprobante de pago de comisiones</h1><p>ATENAS · Liquidación personal</p><table>${rows}</table></body></html>`)
  popup.document.close()
  popup.focus()
  popup.print()
  return true
}
