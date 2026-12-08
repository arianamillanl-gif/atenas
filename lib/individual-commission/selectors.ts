import type {
  ActivationStatus,
  ClientSalesGroup,
  CollectionRecord,
  CollectionTrigger,
  CommissionLine,
  Currency,
  KpiMetric,
  PayoutBatch,
} from './types'

export const SUPERVISION_PERCENT = 10
export const LEADER_SELLER_PERCENT = 20
export const LEADER_TOTAL_PERCENT = LEADER_SELLER_PERCENT + SUPERVISION_PERCENT
export const MORA_FREEZE_DAYS = 60

const MONTHS_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

export function forPeriod<T extends { periodCode: string }>(items: readonly T[], periodCode: string): T[] {
  return items.filter((item) => item.periodCode === periodCode)
}

export function sumOf<T>(items: readonly T[], pick: (item: T) => number): number {
  return items.reduce((total, item) => total + pick(item), 0)
}

export function sharePercentOf(line: CommissionLine): number {
  return line.sellerPercent + line.supervisionPercent
}

// An anulada line does not generate commission, so every total excludes it.
export function commissionOf(line: CommissionLine): number {
  if (line.activation === 'ANULADA') return 0
  return (line.eligibleAmountUsd * sharePercentOf(line)) / 100
}

export function sumCommission(lines: readonly CommissionLine[]): number {
  return sumOf(lines, commissionOf)
}

export function supervisionBonusUsd(salesUsd: number): number {
  return (salesUsd * SUPERVISION_PERCENT) / 100
}

function toKpiMetric(id: KpiMetric['id'], label: string, lines: CommissionLine[], baseUsd: number): KpiMetric {
  const amountUsd = sumCommission(lines)
  return { id, label, amountUsd, cases: lines.length, sharePercent: baseUsd > 0 ? (amountUsd / baseUsd) * 100 : 0 }
}

export function buildKpis(lines: CommissionLine[]): KpiMetric[] {
  const generated = lines.filter((line) => line.activation !== 'ANULADA')
  const generatedUsd = sumCommission(generated)
  const withStatus = (status: ActivationStatus) => generated.filter((line) => line.activation === status)
  return [
    toKpiMetric('generada', 'Comisión Total Generada', generated, generatedUsd),
    toKpiMetric('activada', 'Comisión Activada por Cobranza', withStatus('ACTIVADA'), generatedUsd),
    toKpiMetric('pendiente', 'Comisión Pendiente por Cobro de Cliente', withStatus('PENDIENTE_COBRO'), generatedUsd),
    toKpiMetric('congelada', 'Comisión Congelada por Mora de Cliente (> 60 días)', withStatus('CONGELADA_MORA'), generatedUsd),
  ]
}

export function filterSalesLines(
  lines: readonly CommissionLine[],
  { query, activation }: { query: string; activation: ActivationStatus | 'Todos' },
): CommissionLine[] {
  const term = query.trim().toLocaleLowerCase('es')
  return lines.filter((line) => {
    const matchesStatus = activation === 'Todos' || line.activation === activation
    const haystack = `${line.clientName} ${line.opportunityId} ${line.serviceName}`.toLocaleLowerCase('es')
    return matchesStatus && (term === '' || haystack.includes(term))
  })
}

export function groupSalesByClient(lines: readonly CommissionLine[]): ClientSalesGroup[] {
  const byClient = new Map<string, Map<string, CommissionLine[]>>()
  for (const line of lines) {
    const byOpportunity = byClient.get(line.clientName) ?? new Map<string, CommissionLine[]>()
    byClient.set(line.clientName, byOpportunity)
    byOpportunity.set(line.opportunityId, [...(byOpportunity.get(line.opportunityId) ?? []), line])
  }
  return Array.from(byClient, ([clientName, byOpportunity]) => {
    const opportunities = Array.from(byOpportunity, ([opportunityId, opportunityLines]) => ({
      opportunityId,
      saleDate: opportunityLines[0]?.saleDate ?? '',
      eligibleAmountUsd: sumOf(opportunityLines, (line) => line.eligibleAmountUsd),
      commissionUsd: sumCommission(opportunityLines),
      lines: opportunityLines,
    }))
    return { clientName, commissionUsd: sumOf(opportunities, (group) => group.commissionUsd), opportunities }
  })
}

export function saldoOf(record: CollectionRecord): number {
  return record.billedUsd - record.collectedUsd
}

export function resolveCollectionTrigger(record: CollectionRecord): CollectionTrigger {
  if (saldoOf(record) <= 0) return 'Cobrado -> Libera Comisión'
  if (record.daysOverdue > MORA_FREEZE_DAYS) return 'Mora > 60 Días -> Congela Comisión'
  return 'En Tiempo -> Pendiente'
}

export function payoutBsAmount(batch: PayoutBatch): number | null {
  return batch.bcvRate === null ? null : batch.amountUsd * batch.bcvRate
}

export function convertUsd(amountUsd: number, currency: Currency, bcvRate: number): number {
  return currency === 'USD' ? amountUsd : amountUsd * bcvRate
}

const formatNumber = (value: number, locale: 'en-US' | 'es-VE') =>
  value.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export function formatUsd(amountUsd: number): string {
  return `$${formatNumber(amountUsd, 'en-US')}`
}

export function formatBolivares(amountBs: number): string {
  return `Bs. ${formatNumber(amountBs, 'es-VE')}`
}

export function formatAmount(amountUsd: number, currency: Currency, bcvRate: number): string {
  return currency === 'USD' ? formatUsd(amountUsd) : formatBolivares(amountUsd * bcvRate)
}

export function formatRate(rate: number): string {
  return formatNumber(rate, 'es-VE')
}

export function formatDate(iso: string | null): string {
  if (!iso) return '—'
  const [year, month, day] = iso.split('-').map(Number)
  return `${String(day).padStart(2, '0')} ${MONTHS_SHORT[(month ?? 1) - 1] ?? ''} ${year}`
}
