export type CatalogService = { id: string; name: string; vertice: string; familia: string }

export const SERVICE_CATALOG: CatalogService[] = [
  { id: 'SRV-CONS-ERP', name: 'Consultoría ERP – Fase I', vertice: 'Consultoría y Tecnología', familia: 'Implementación' },
  { id: 'SRV-LIC-CLOUD', name: 'Licencia SaaS Atenas Cloud', vertice: 'Tecnología', familia: 'Licenciamiento' },
  { id: 'SRV-SOP-ANUAL', name: 'Soporte y Mantenimiento Anual', vertice: 'Tecnología', familia: 'Soporte recurrente' },
  { id: 'SRV-AUD-FISC', name: 'Auditoría Fiscal Preventiva', vertice: 'Asesoría Tributaria', familia: 'Cumplimiento' },
  { id: 'SRV-CAP-INC', name: 'Capacitación In-Company', vertice: 'Formación Corporativa', familia: 'Capacitación' },
  { id: 'SRV-OUT-CONT', name: 'Outsourcing Contable Mensual', vertice: 'Servicios Contables', familia: 'Outsourcing' },
]

export const SALES_REPS = ['María González', 'Carlos Méndez', 'Andrea Salazar', 'Luis Rivas', 'Daniela Ortega']
export const FRAMEWORK_CONTRACTS = ['CM-2025-014 · Delta 360 Servicios Integrales', 'CM-2024-087 · Grupo Delta Corporativo', 'CM-2026-003 · Acuerdo Marco Tecnología']
export const PROVIDERS = ['Nexo Cloud Partners, C.A.', 'Sistemas Andinos 2020, S.A.', 'Formarte Consultores', 'TaxPro Auditores Asociados']

export type PaymentTerms = {
  modalidad: 'Contado' | 'Cuotas' | 'Recurrente'
  periodicidad: 'Única' | 'Mensual' | 'Trimestral' | 'Semestral' | 'Anual'
  cuotas: number
  moneda: 'USD' | 'VES' | 'EUR'
  iva: 'Gravado 16%' | 'Exento' | 'Exonerado'
  retencion: 'Sin retención' | 'IVA 75%' | 'IVA 100%' | 'ISLR 2%'
  politica: 'Tasa BCV del día de pago' | 'Tasa BCV de emisión' | 'Tasa fija contractual'
  inicio: string
  /** Percentage of the service amount billed in each payment; empty means an even split. */
  distribucion: string[]
}

export type ServiceLine = {
  id: string
  serviceId: string
  operacion: '' | 'Venta Nueva' | 'Renovación'
  valor: 'Vendido' | 'Abonado'
  monto: string
  comision: boolean
  subcontratado: boolean
  proveedor: string
  subModo: 'monto' | 'pct'
  subValor: string
  expanded: boolean
  pago: PaymentTerms
}

export const defaultTerms = (): PaymentTerms => ({ modalidad: 'Contado', periodicidad: 'Única', cuotas: 1, moneda: 'USD', iva: 'Gravado 16%', retencion: 'Sin retención', politica: 'Tasa BCV del día de pago', inicio: '2026-11-15', distribucion: [] })

export const emptyLine = (): ServiceLine => ({ id: crypto.randomUUID(), serviceId: '', operacion: '', valor: 'Vendido', monto: '', comision: true, subcontratado: false, proveedor: '', subModo: 'pct', subValor: '', expanded: true, pago: defaultTerms() })

export const INITIAL_LINES: ServiceLine[] = [
  { id: 'l1', serviceId: 'SRV-CONS-ERP', operacion: 'Venta Nueva', valor: 'Vendido', monto: '1797.00', comision: true, subcontratado: false, proveedor: '', subModo: 'pct', subValor: '', expanded: true, pago: { ...defaultTerms(), modalidad: 'Cuotas', periodicidad: 'Mensual', cuotas: 3 } },
  { id: 'l2', serviceId: 'SRV-LIC-CLOUD', operacion: 'Renovación', valor: 'Vendido', monto: '450.00', comision: false, subcontratado: true, proveedor: 'Nexo Cloud Partners, C.A.', subModo: 'pct', subValor: '35', expanded: false, pago: { ...defaultTerms(), retencion: 'IVA 75%' } },
  { id: 'l3', serviceId: 'SRV-CAP-INC', operacion: 'Venta Nueva', valor: 'Abonado', monto: '0.00', comision: false, subcontratado: false, proveedor: '', subModo: 'pct', subValor: '', expanded: false, pago: defaultTerms() },
]

export const parseAmount = (value: string) => {
  const n = Number.parseFloat(value.replace(/,/g, ''))
  return Number.isFinite(n) ? n : 0
}

const usd = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
export const fmt = (value: number) => usd.format(value)
export const fmtUsd = (value: number) => `$${usd.format(value)}`

export const roundCents = (value: number) => Math.round(value * 100) / 100

export const STEP_MONTHS = { Única: 0, Mensual: 1, Trimestral: 3, Semestral: 6, Anual: 12 } as const

export function addMonths(iso: string, months: number) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1 + months, d)).toISOString().slice(0, 10)
}

export const paymentCount = (terms: PaymentTerms) => (terms.modalidad === 'Contado' ? 1 : Math.max(1, terms.cuotas))

export const paymentDueDates = (terms: PaymentTerms) => {
  const step = STEP_MONTHS[terms.periodicidad] || 1
  return Array.from({ length: paymentCount(terms) }, (_, i) => addMonths(terms.inicio || '2026-11-15', i * step))
}

/** Even split in hundredths of a percent; the last payment absorbs the rounding remainder. */
export const equalSplit = (n: number) => {
  const share = Math.floor(10000 / n) / 100
  return Array.from({ length: n }, (_, i) => (i === n - 1 ? roundCents(100 - share * (n - 1)) : share).toFixed(2))
}

export const paymentShares = (terms: PaymentTerms) => {
  const n = paymentCount(terms)
  const shares = terms.distribucion.length === n ? terms.distribucion : equalSplit(n)
  return shares.map(parseAmount)
}

export const sharesTotal = (terms: PaymentTerms) => roundCents(paymentShares(terms).reduce((sum, pct) => sum + pct, 0))

/** Net amount per payment from the service base amount; when the shares add up to 100 % the last payment absorbs rounding so the total matches exactly. */
export const paymentNetAmounts = (base: number, terms: PaymentTerms) => {
  const n = paymentCount(terms)
  if (terms.distribucion.length !== n) {
    const share = Math.floor((base / n) * 100) / 100
    return Array.from({ length: n }, (_, i) => (i === n - 1 ? roundCents(base - share * (n - 1)) : share))
  }
  const shares = paymentShares(terms)
  const amounts = shares.map((pct) => roundCents((base * pct) / 100))
  if (amounts.length > 1 && Math.abs(sharesTotal(terms) - 100) < 0.005) {
    amounts[amounts.length - 1] = roundCents(base - amounts.slice(0, -1).reduce((sum, amount) => sum + amount, 0))
  }
  return amounts
}

export type PaymentModality = 'Continua' | 'Puntual'

/** Continua when the service is billed in 2 or more payments, Puntual when it is billed in exactly one. */
export const serviceModality = (terms: PaymentTerms): PaymentModality => (paymentCount(terms) >= 2 ? 'Continua' : 'Puntual')

export const pagosLabel = (n: number) => `${n} ${n === 1 ? 'pago' : 'pagos'}`
