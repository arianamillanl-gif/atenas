export type Currency = 'USD' | 'VES'
export type ConsultantRole = 'EJECUTIVO' | 'SENIOR' | 'LÍDER'
export type TeamScope = 'individual' | 'equipo'
export type VertexCode = 'RETAIL' | 'HOME_PANTRY' | 'GEOMARKETING' | 'HI' | 'CI'
export type RuleFamily = 'VN-Venta Nueva' | 'OH-On Hand' | 'Pote CI' | 'Patrocinio'
export type SalesRole = 'GERENTE' | 'LÍDER' | 'EJECUTIVO' | 'SENIOR'
export type ActivationStatus = 'ACTIVADA' | 'PENDIENTE_COBRO' | 'CONGELADA_MORA' | 'ANULADA'
export type CollectionTrigger = 'Cobrado -> Libera Comisión' | 'En Tiempo -> Pendiente' | 'Mora > 60 Días -> Congela Comisión'
export type PayoutBatchStatus = 'PAGADO' | 'PROCESANDO_PAGO' | 'RETENIDO'

export interface ConsultantProfile {
  personaId: string
  carteraId: string
  fullName: string
  initials: string
  executiveCode: string
  role: ConsultantRole
  businessUnit: string
}

export interface PeriodOption {
  code: string
  label: string
}

export interface BcvReference {
  value: number
  source: string
}

export interface CommissionLine {
  id: string
  periodCode: string
  clientName: string
  opportunityId: string
  saleDate: string
  serviceName: string
  vertex: VertexCode
  ruleFamily: RuleFamily
  eligibleAmountUsd: number
  salesRole: SalesRole
  sellerPercent: number
  supervisionPercent: number
  activation: ActivationStatus
}

export interface CollectionRecord {
  id: string
  periodCode: string
  clientName: string
  documentRef: string
  opportunityId: string
  dueDate: string
  daysOverdue: number
  billedUsd: number
  collectedUsd: number
  commissionImpactUsd: number
}

export interface TeamMemberSales {
  periodCode: string
  consultantName: string
  executiveCode: string
  role: 'EJECUTIVO' | 'SENIOR'
  salesTotalUsd: number
}

export interface PayoutBatch {
  batchId: string
  periodCode: string
  paidDate: string | null
  amountUsd: number
  bcvRate: number | null
  status: PayoutBatchStatus
}

export interface IndividualCommissionData {
  profile: ConsultantProfile
  periodOptions: PeriodOption[]
  bcvReference: BcvReference
  commissionLines: CommissionLine[]
  collections: CollectionRecord[]
  teamSales: TeamMemberSales[]
  payoutBatches: PayoutBatch[]
}

export interface KpiMetric {
  id: 'generada' | 'activada' | 'pendiente' | 'congelada'
  label: string
  amountUsd: number
  cases: number
  sharePercent: number
}

export interface OpportunityGroup {
  opportunityId: string
  saleDate: string
  eligibleAmountUsd: number
  commissionUsd: number
  lines: CommissionLine[]
}

export interface ClientSalesGroup {
  clientName: string
  commissionUsd: number
  opportunities: OpportunityGroup[]
}
