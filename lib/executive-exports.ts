export type ExportFormat = 'xlsx' | 'csv'
export type ExportCurrency = 'USD' | 'Bs.'
export type ExportReportCode = 'EXP-01' | 'EXP-02' | 'EXP-03' | 'EXP-04'
export type ExportColumnType = 'text' | 'date' | 'money' | 'percent' | 'integer' | 'boolean'
export type ExportCellValue = string | number | null

export type ExportColumn = {
  key: string
  header: string
  type: ExportColumnType
  width?: number
}

export type ExportRow = Record<string, ExportCellValue>

export type ExportFilters = {
  year: number
  month: number
  area: string
  commissionType: string
  commissionStatus: string
  currency: ExportCurrency
  rate: number
}

export type ExportSheet = {
  sheetName: string
  columns: ExportColumn[]
  rows: ExportRow[]
  /** Widens each .xlsx column to fit its header and longest value, plus a margin. */
  autoWidth?: boolean
  /** Landscape, fit-to-width page setup with the header row repeated on every printed page. */
  printSetup?: boolean
}

export type ExportTable = ExportSheet & {
  scopeNote: string
  /** Data sheets written to the .xlsx in order; defaults to the table itself. The CSV always uses the table's own columns and rows. */
  sheets?: ExportSheet[]
  /** Replaces the default "Registros exportados" metadata line. */
  recordCounts?: [string, string][]
  /** Report-specific metadata lines appended after the record counts. */
  metadataExtra?: [string, string][]
}

export type ExportReportDefinition = {
  code: ExportReportCode
  title: string
  description: string
  postMvp?: boolean
  /** Hides the report from the export menu while keeping its builder available. */
  hidden?: boolean
  build: (filters: ExportFilters) => ExportTable
}

export type ExportContext = {
  filters: ExportFilters
  user: string
  generatedAt: Date
}

const MONTH_NAMES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
const MONTH_SHORT = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
const ALL = 'Todos'

const pad2 = (value: number) => String(value).padStart(2, '0')
const round2 = (value: number) => Math.round((Number.isFinite(value) ? value : 0) * 100) / 100

export const formatPeriodLabel = (filters: Pick<ExportFilters, 'year' | 'month'>) => `${MONTH_NAMES[filters.month - 1] ?? ''} ${filters.year}`.trim()
export const formatPeriodToken = (filters: Pick<ExportFilters, 'year' | 'month'>) => `${filters.year}${pad2(filters.month)}`
export const formatIsoDate = (date: Date) => `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
const formatIsoDateTime = (date: Date) => `${formatIsoDate(date)} ${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`

export const buildExportFilename = (code: ExportReportCode, filters: ExportFilters, generatedAt: Date, format: ExportFormat) => (
  `ATENAS_145_${code}_${formatPeriodToken(filters)}_${formatIsoDate(generatedAt).replaceAll('-', '')}.${format}`
)

type Beneficiary = { name: string; role: string; share: number }
type ClientProfile = {
  client: string
  solution: string
  product: string
  /** False for ad-hoc products sold outside the solution's catalog vertex. */
  inVertex: boolean
  area: string
  manager: string
  leader: string
  executive: string
  clientClass: ClientClassification
  contractType: ContractType
  commissionType: string
  beneficiaries: Beneficiary[]
  closingAmount: number
  closingCollected: number
  closingCommission: number
  closingStatus: string
}

// Closing-month amounts mirror the "Conciliación por cliente" table of the executive board.
const clientProfiles: ClientProfile[] = [
  { client: 'Grupo Andino S.A.', solution: 'Consumer Insights', product: 'Panel de Consumo Masivo', inVertex: true, area: 'Comercial A', manager: 'Patricia Salazar', leader: 'Jorge Villalobos', executive: 'María Fernanda Ruiz', clientClass: 'Platinum', contractType: 'CONTINUO', commissionType: 'Venta Nueva', closingAmount: 842500, closingCollected: 842500, closingCommission: 691200, closingStatus: 'Lista para Aprobación', beneficiaries: [{ name: 'María Fernanda Ruiz', role: 'Ejecutiva comercial', share: 0.6 }, { name: 'Equipo gerencial', role: 'Gerencial', share: 0.4 }] },
  { client: 'Inversiones Litoral', solution: 'Geomarketing', product: 'Mapa de Potencial Comercial', inVertex: true, area: 'Comercial B', manager: 'Ricardo Peña', leader: 'Daniela Ortiz', executive: 'Carlos Mendoza', clientClass: 'Gold', contractType: 'PUNTUAL', commissionType: 'Renovación', closingAmount: 615000, closingCollected: 598000, closingCommission: 488400, closingStatus: 'En Revisión', beneficiaries: [{ name: 'Carlos Mendoza', role: 'Ejecutivo comercial', share: 1 }] },
  { client: 'Red Médica Nacional', solution: 'Health Intelligence', product: 'Monitor de Prescripción Médica', inVertex: true, area: 'Health Intelligence', manager: 'Elena Rojas', leader: 'Andrés Castillo', executive: 'Ana Sofía Torres', clientClass: 'Silver', contractType: 'CONTINUO', commissionType: 'Venta Nueva', closingAmount: 496000, closingCollected: 496000, closingCommission: 412600, closingStatus: 'Lista para Aprobación', beneficiaries: [{ name: 'Ana Sofía Torres', role: 'Ejecutiva comercial', share: 0.7 }, { name: 'Luis Ramírez', role: 'Soporte técnico', share: 0.3 }] },
  { client: 'Constructora Norte', solution: 'Geomarketing', product: 'Estudio de Ubicación de Proyectos', inVertex: false, area: 'Geomarketing', manager: 'Ricardo Peña', leader: 'Daniela Ortiz', executive: 'Luis Ramírez', clientClass: 'Bronze', contractType: 'PUNTUAL', commissionType: 'On Hand', closingAmount: 278000, closingCollected: 278000, closingCommission: 227000, closingStatus: 'Lista para Aprobación', beneficiaries: [{ name: 'Luis Ramírez', role: 'Ejecutivo comercial', share: 1 }] },
  { client: 'Logística Integral', solution: 'Retail Services', product: 'Auditoría de Punto de Venta', inVertex: true, area: 'Retail Services', manager: 'Gabriel Méndez', leader: 'Sofía Herrera', executive: 'Carlos Mendoza', clientClass: 'No Clasificado', contractType: 'CONTINUO', commissionType: 'Renovación', closingAmount: 200000, closingCollected: 165500, closingCommission: 168000, closingStatus: 'Congelado / Diferido', beneficiaries: [{ name: 'Carlos Mendoza', role: 'Ejecutivo comercial', share: 0.5 }, { name: 'Equipo gerencial', role: 'Gerencial', share: 0.5 }] },
]

type MockSale = {
  id: string
  date: Date
  year: number
  month: number
  profile: ClientProfile
  status: string
  amount: number
  collected: number
  commission: number
}

const MOCK_YEAR = 2026
const CLOSING_MONTH = 7

const mockSales: MockSale[] = clientProfiles.flatMap((profile, clientIndex) => (
  Array.from({ length: CLOSING_MONTH }, (_, monthIndex) => {
    const month = monthIndex + 1
    const isClosing = month === CLOSING_MONTH
    const factor = isClosing ? 1 : 0.52 + monthIndex * 0.06 + clientIndex * 0.015
    const amount = round2(profile.closingAmount * factor)
    const commission = round2(amount * (profile.closingCommission / profile.closingAmount))
    const collected = isClosing ? profile.closingCollected : amount
    return {
      id: `VTA-${MOCK_YEAR}${pad2(month)}-${pad2(clientIndex + 1)}`,
      date: new Date(MOCK_YEAR, monthIndex, 8 + clientIndex * 3),
      year: MOCK_YEAR,
      month,
      profile,
      status: isClosing ? profile.closingStatus : 'Pagada',
      amount,
      collected,
      commission,
    }
  })
))

const toCurrency = (amountUsd: number, filters: ExportFilters) => round2(filters.currency === 'USD' ? amountUsd : amountUsd * filters.rate)
const currencyLabel = (filters: ExportFilters) => (filters.currency === 'USD' ? 'USD' : 'Bs.')

const matchesFilter = (selected: string, value: string) => selected === ALL || selected === '' || selected === value

const scopedSales = (filters: ExportFilters) => mockSales.filter((sale) => (
  sale.year === filters.year
  && sale.month <= filters.month
  && matchesFilter(filters.area, sale.profile.area)
  && matchesFilter(filters.commissionType, sale.profile.commissionType)
  && matchesFilter(filters.commissionStatus, sale.status)
))

const cumulativeNote = (filters: ExportFilters) => `Acumulado Enero–${MONTH_NAMES[filters.month - 1] ?? ''} ${filters.year}`

const MASTER_SALE_COLUMNS: ExportColumn[] = [
  { key: 'Anio', header: 'Anio', type: 'integer', width: 8 },
  { key: 'Mes', header: 'Mes', type: 'integer', width: 6 },
  { key: 'Area_Gerencia', header: 'Area_Gerencia', type: 'text', width: 20 },
  { key: 'Gerente_Responsable', header: 'Gerente_Responsable', type: 'text', width: 20 },
  { key: 'Lider_Comercial', header: 'Lider_Comercial', type: 'text', width: 18 },
  { key: 'Ejecutivo_Responsable', header: 'Ejecutivo_Responsable', type: 'text', width: 22 },
  { key: 'Beneficiario_Comision', header: 'Beneficiario_Comision', type: 'text', width: 22 },
  { key: 'Cliente_Razon_Social', header: 'Cliente_Razon_Social', type: 'text', width: 24 },
  { key: 'Clasificacion_Cliente', header: 'Clasificacion_Cliente', type: 'text', width: 18 },
  { key: 'Tipo_Contratacion', header: 'Tipo_Contratacion', type: 'text', width: 18 },
  { key: 'Tipo_Venta', header: 'Tipo_Venta', type: 'text', width: 14 },
  { key: 'Vertice_Solucion', header: 'Vertice_Solucion', type: 'text', width: 20 },
  { key: 'Producto_Concreto', header: 'Producto_Concreto', type: 'text', width: 30 },
  { key: 'Fecha_Cierre_Venta', header: 'Fecha_Cierre_Venta', type: 'date', width: 18 },
  { key: 'Monto_Venta_USD', header: 'Monto_Venta_USD', type: 'money', width: 17 },
  { key: 'Monto_Cobrado_USD', header: 'Monto_Cobrado_USD', type: 'money', width: 18 },
  { key: 'Comision_Generada_USD', header: 'Comision_Generada_USD', type: 'money', width: 21 },
]

const COMMISSION_STATUS_COLUMN: ExportColumn = { key: 'Estado_Comision', header: 'Estado_Comision', type: 'text', width: 22 }

const MASTER_BENEFICIARY_COLUMNS: ExportColumn[] = [
  ...MASTER_SALE_COLUMNS,
  { key: 'Rol_Beneficiario', header: 'Rol_Beneficiario', type: 'text', width: 20 },
  { key: 'Porcentaje_Reparto', header: 'Porcentaje_Reparto', type: 'percent', width: 18 },
  { key: 'Es_Fila_Principal_Venta', header: 'Es_Fila_Principal_Venta', type: 'boolean', width: 22 },
  { key: 'Monto_Venta_Prorrateado_O_Unico_USD', header: 'Monto_Venta_Prorrateado_O_Unico_USD', type: 'money', width: 34 },
  { key: 'Monto_Venta_Referencia_USD', header: 'Monto_Venta_Referencia_USD', type: 'money', width: 26 },
  COMMISSION_STATUS_COLUMN,
]

export type ClientClassification = 'Platinum' | 'Gold' | 'Silver' | 'Bronze' | 'No Clasificado'
export type ContractType = 'CONTINUO' | 'PUNTUAL'

const CONSOLIDATED_BENEFICIARY = 'Consolidado Venta'

// Default order: Fecha_Cierre_Venta DESC, Area_Gerencia ASC, Monto_Venta_USD DESC.
const compareMasterSales = (a: MockSale, b: MockSale) => (
  b.date.getTime() - a.date.getTime()
  || a.profile.area.localeCompare(b.profile.area, 'es')
  || b.amount - a.amount
)

const saleBaseRow = (sale: MockSale, beneficiary: string, commissionUsd: number): ExportRow => ({
  Anio: sale.year,
  Mes: sale.month,
  Area_Gerencia: sale.profile.area,
  Gerente_Responsable: sale.profile.manager,
  Lider_Comercial: sale.profile.leader,
  Ejecutivo_Responsable: sale.profile.executive,
  Beneficiario_Comision: beneficiary,
  Cliente_Razon_Social: sale.profile.client,
  Clasificacion_Cliente: sale.profile.clientClass,
  Tipo_Contratacion: sale.profile.contractType,
  Tipo_Venta: sale.profile.commissionType,
  Vertice_Solucion: sale.profile.solution,
  Producto_Concreto: sale.profile.product,
  Fecha_Cierre_Venta: formatIsoDate(sale.date),
  Monto_Venta_USD: round2(sale.amount),
  Monto_Cobrado_USD: round2(sale.collected),
  Comision_Generada_USD: round2(commissionUsd),
})

// EXP-01 columns are named *_USD by specification, so amounts stay in USD regardless of the selected display currency.
const buildMasterReport = (filters: ExportFilters): ExportTable => {
  const sales = [...scopedSales(filters)].sort(compareMasterSales)

  const saleRows: ExportRow[] = sales.map((sale) => ({
    ...saleBaseRow(sale, CONSOLIDATED_BENEFICIARY, sale.commission),
    Estado_Comision: sale.status,
  }))

  const beneficiaryRows: ExportRow[] = sales.flatMap((sale) => sale.profile.beneficiaries.map((beneficiary, index) => {
    const isPrincipal = index === 0
    return {
      ...saleBaseRow(sale, beneficiary.name, sale.commission * beneficiary.share),
      Rol_Beneficiario: beneficiary.role,
      Porcentaje_Reparto: beneficiary.share,
      Es_Fila_Principal_Venta: isPrincipal ? 'TRUE' : 'FALSE',
      Monto_Venta_Prorrateado_O_Unico_USD: isPrincipal ? round2(sale.amount) : 0,
      Monto_Venta_Referencia_USD: round2(sale.amount),
      Estado_Comision: sale.status,
    }
  }))

  const detailSheet: ExportSheet = { sheetName: 'Ventas_Detalle', columns: [...MASTER_SALE_COLUMNS, COMMISSION_STATUS_COLUMN], rows: saleRows, autoWidth: true }
  const beneficiarySheet: ExportSheet = { sheetName: 'Comisiones_Por_Beneficiario', columns: MASTER_BENEFICIARY_COLUMNS, rows: beneficiaryRows, autoWidth: true }

  return {
    ...beneficiarySheet,
    sheets: [detailSheet, beneficiarySheet],
    recordCounts: [
      ['Registros Ventas_Detalle', String(saleRows.length)],
      ['Registros Comisiones_Por_Beneficiario', String(beneficiaryRows.length)],
    ],
    scopeNote: `${cumulativeNote(filters)}. Ventas_Detalle: 1 fila = 1 venta verificada. Comisiones_Por_Beneficiario: 1 fila = venta × beneficiario × regla; para totalizar ventas sume Monto_Venta_Prorrateado_O_Unico_USD (solo la fila principal lleva el monto). Montos en USD. Orden: Fecha_Cierre_Venta DESC, Area_Gerencia ASC, Monto_Venta_USD DESC.`,
  }
}

const VERTEX_IN = 'Dentro de Vértice'
const VERTEX_OUT = 'Fuera de Vértice - Ad-Hoc'

const SOLUTION_MONTH_COLUMNS: ExportColumn[] = [
  { key: 'Anio', header: 'Anio', type: 'integer', width: 8 },
  { key: 'Trimestre', header: 'Trimestre', type: 'text', width: 10 },
  { key: 'Mes', header: 'Mes', type: 'integer', width: 6 },
  { key: 'Area_Gerencia', header: 'Area_Gerencia', type: 'text', width: 20 },
  { key: 'Vertice_Solucion', header: 'Vertice_Solucion', type: 'text', width: 20 },
  { key: 'Producto_Concreto', header: 'Producto_Concreto', type: 'text', width: 30 },
  { key: 'Flag_Vertice', header: 'Flag_Vertice', type: 'text', width: 26 },
  { key: 'Cantidad_Ventas', header: 'Cantidad_Ventas', type: 'integer', width: 16 },
  { key: 'Venta_Verificada_USD', header: 'Venta_Verificada_USD', type: 'money', width: 20 },
  { key: 'Pct_Participacion_Periodo', header: 'Pct_Participacion_Periodo', type: 'percent', width: 24 },
  { key: 'Cobranza_Efectiva_USD', header: 'Cobranza_Efectiva_USD', type: 'money', width: 21 },
  { key: 'Comision_Generada_USD', header: 'Comision_Generada_USD', type: 'money', width: 21 },
  { key: 'Venta_Verificada_BS', header: 'Venta_Verificada_BS', type: 'money', width: 20 },
]

type SolutionMonthGroup = {
  year: number
  month: number
  area: string
  solution: string
  product: string
  inVertex: boolean
  saleIds: Set<string>
  amount: number
  collected: number
  commission: number
}

// Grain: Año × Mes × Área × Vértice × Producto Concreto. USD columns stay in USD; Venta_Verificada_BS uses the cut-off BCV rate.
const buildSolutionMonthReport = (filters: ExportFilters): ExportTable => {
  const sales = scopedSales(filters)
  const periodTotals = new Map<string, number>()
  const groups = new Map<string, SolutionMonthGroup>()
  sales.forEach((sale) => {
    const periodKey = `${sale.year}|${sale.month}`
    periodTotals.set(periodKey, (periodTotals.get(periodKey) ?? 0) + sale.amount)
    const key = [sale.year, sale.month, sale.profile.area, sale.profile.solution, sale.profile.product].join('|')
    const group = groups.get(key) ?? { year: sale.year, month: sale.month, area: sale.profile.area, solution: sale.profile.solution, product: sale.profile.product, inVertex: sale.profile.inVertex, saleIds: new Set<string>(), amount: 0, collected: 0, commission: 0 }
    group.saleIds.add(sale.id)
    group.amount += sale.amount
    group.collected += sale.collected
    group.commission += sale.commission
    groups.set(key, group)
  })

  // Default order: Anio DESC, Mes DESC, Venta_Verificada_USD DESC.
  const rows: ExportRow[] = Array.from(groups.values())
    .sort((a, b) => b.year - a.year || b.month - a.month || b.amount - a.amount)
    .map((group) => {
      const periodTotal = periodTotals.get(`${group.year}|${group.month}`) ?? 0
      return {
        Anio: group.year,
        Trimestre: `Q${Math.ceil(group.month / 3)}`,
        Mes: group.month,
        Area_Gerencia: group.area,
        Vertice_Solucion: group.solution,
        Producto_Concreto: group.product,
        Flag_Vertice: group.inVertex ? VERTEX_IN : VERTEX_OUT,
        Cantidad_Ventas: group.saleIds.size,
        Venta_Verificada_USD: round2(group.amount),
        Pct_Participacion_Periodo: periodTotal > 0 ? Math.round((group.amount / periodTotal) * 10000) / 10000 : 0,
        Cobranza_Efectiva_USD: round2(group.collected),
        Comision_Generada_USD: round2(group.commission),
        Venta_Verificada_BS: round2(group.amount * filters.rate),
      }
    })

  return {
    sheetName: 'Resumen_Producto_Mes',
    columns: SOLUTION_MONTH_COLUMNS,
    rows,
    autoWidth: true,
    printSetup: true,
    metadataExtra: [
      ['Tasa BCV del corte', `1 USD = Bs. ${filters.rate.toFixed(2)}`],
      ['Grano', 'Año × Mes × Área × Vértice × Producto Concreto'],
      ['Orden', 'Anio DESC, Mes DESC, Venta_Verificada_USD DESC'],
    ],
    scopeNote: `${cumulativeNote(filters)}. Montos en USD salvo Venta_Verificada_BS (tasa BCV del corte). Pct_Participacion_Periodo = venta del grupo / venta total del mes.`,
  }
}

// Mock quarterly targets per area (USD); actuals come from the same sales used in EXP-01 and EXP-02.
const quarterTargets: Record<string, [number, number, number, number]> = {
  'Comercial A': [1350000, 1650000, 1000000, 2600000],
  'Comercial B': [980000, 1180000, 700000, 1900000],
  'Health Intelligence': [800000, 960000, 560000, 1500000],
  Geomarketing: [450000, 540000, 330000, 860000],
  'Retail Services': [330000, 400000, 240000, 640000],
}

const buildTargetsReport = (filters: ExportFilters): ExportTable => {
  const cur = currencyLabel(filters)
  const columns: ExportColumn[] = [
    { key: 'area', header: 'Área', type: 'text', width: 20 },
    { key: 'quarter', header: 'Trimestre', type: 'text', width: 11 },
    { key: 'months', header: 'Meses incluidos', type: 'text', width: 16 },
    { key: 'target', header: `Meta (${cur})`, type: 'money', width: 16 },
    { key: 'actual', header: `Venta real (${cur})`, type: 'money', width: 18 },
    { key: 'achievement', header: 'Cumplimiento %', type: 'percent', width: 15 },
    { key: 'gap', header: `Brecha (${cur})`, type: 'money', width: 16 },
    { key: 'status', header: 'Estado', type: 'text', width: 14 },
  ]
  const sales = scopedSales(filters)
  const areas = Array.from(new Set(clientProfiles.map((profile) => profile.area))).filter((area) => matchesFilter(filters.area, area))
  const lastQuarter = Math.ceil(filters.month / 3)
  const rows: ExportRow[] = areas.flatMap((area) => Array.from({ length: lastQuarter }, (_, quarterIndex) => {
    const firstMonth = quarterIndex * 3 + 1
    const lastMonth = Math.min(firstMonth + 2, filters.month)
    const isPartial = lastMonth < firstMonth + 2
    const fullTarget = quarterTargets[area]?.[quarterIndex] ?? 0
    const target = isPartial ? fullTarget * ((lastMonth - firstMonth + 1) / 3) : fullTarget
    const actual = sales.filter((sale) => sale.profile.area === area && sale.month >= firstMonth && sale.month <= lastMonth).reduce((total, sale) => total + sale.amount, 0)
    const achievement = target > 0 ? actual / target : 0
    return {
      area,
      quarter: `${filters.year}-T${quarterIndex + 1}`,
      months: `${MONTH_SHORT[firstMonth - 1]}–${MONTH_SHORT[lastMonth - 1]}${isPartial ? ' (parcial)' : ''}`,
      target: toCurrency(target, filters),
      actual: toCurrency(actual, filters),
      achievement: round2(achievement * 10000) / 10000,
      gap: toCurrency(actual - target, filters),
      status: achievement >= 1 ? 'Cumplida' : achievement >= 0.9 ? 'En riesgo' : 'No cumplida',
    }
  }))
  return { sheetName: 'EXP-03 Metas x Trimestre', columns, rows, scopeNote: `${cumulativeNote(filters)}. Metas del trimestre en curso prorrateadas por los meses cerrados.` }
}

const buildClientProductMatrix = (filters: ExportFilters): ExportTable => {
  const cur = currencyLabel(filters)
  const columns: ExportColumn[] = [
    { key: 'client', header: 'Cliente', type: 'text', width: 24 },
    { key: 'solution', header: 'Producto / Solución', type: 'text', width: 22 },
    ...MONTH_SHORT.map((month, index): ExportColumn => ({ key: `m${index + 1}`, header: `${month} (${cur})`, type: 'money', width: 13 })),
    { key: 'total', header: `Total (${cur})`, type: 'money', width: 16 },
  ]
  const sales = scopedSales(filters)
  const groups = new Map<string, { client: string; solution: string; months: number[] }>()
  sales.forEach((sale) => {
    const key = `${sale.profile.client}|${sale.profile.solution}`
    const group = groups.get(key) ?? { client: sale.profile.client, solution: sale.profile.solution, months: Array.from({ length: 12 }, () => 0) }
    group.months[sale.month - 1] += sale.amount
    groups.set(key, group)
  })
  const rows: ExportRow[] = Array.from(groups.values())
    .sort((a, b) => a.client.localeCompare(b.client, 'es'))
    .map((group) => ({
      client: group.client,
      solution: group.solution,
      ...Object.fromEntries(group.months.map((value, index) => [`m${index + 1}`, toCurrency(value, filters)])),
      total: toCurrency(group.months.reduce((total, value) => total + value, 0), filters),
    }))
  return { sheetName: 'EXP-04 Cliente x Producto', columns, rows, scopeNote: `Año ${filters.year}, Enero–Diciembre. Los meses posteriores al cierre se informan en 0.00. Reporte Post-MVP (opcional al cierre).` }
}

export const executiveReports: ExportReportDefinition[] = [
  { code: 'EXP-01', title: 'Cuadro Maestro de Ventas y Comisiones', description: 'Venta, beneficiario, participación y comisión', build: buildMasterReport },
  { code: 'EXP-02', title: 'Resumen de Ventas por Producto / Solución y Mes', description: 'Ventas y comisión agregadas por mes', build: buildSolutionMonthReport },
  { code: 'EXP-03', title: 'Control de Metas y Cumplimiento por Área y Trimestre', description: 'Meta, venta real, brecha y estado', build: buildTargetsReport },
  { code: 'EXP-04', title: 'Matriz Mensual Cliente × Producto (Ene–Dic)', description: 'Venta mensual por cliente y producto', postMvp: true, hidden: true, build: buildClientProductMatrix },
]

export const visibleExecutiveReports = executiveReports.filter((report) => !report.hidden)

export const describeFilters = (filters: ExportFilters): [string, string][] => [
  ['Período de cierre', formatPeriodLabel(filters)],
  ['Área', filters.area || ALL],
  ['Tipo de comisión', filters.commissionType || ALL],
  ['Estado de comisión', filters.commissionStatus || ALL],
  ['Moneda', filters.currency === 'USD' ? 'USD' : `Bs. (1 USD = Bs. ${filters.rate.toFixed(2)})`],
]

const csvEscape = (value: string) => (/[",\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value)

const formatCsvCell = (value: ExportCellValue, type: ExportColumnType) => {
  if (value === null || value === undefined || value === '') return ''
  if (typeof value === 'string') return csvEscape(value)
  if (!Number.isFinite(value)) return ''
  if (type === 'integer') return String(Math.round(value))
  if (type === 'boolean') return value === 1 ? 'TRUE' : 'FALSE'
  if (type === 'percent') return (value * 100).toFixed(2)
  return value.toFixed(2)
}

export const buildCsv = (table: ExportTable) => {
  const header = table.columns.map((column) => csvEscape(column.header)).join(',')
  const lines = table.rows.map((row) => table.columns.map((column) => formatCsvCell(row[column.key] ?? null, column.type)).join(','))
  return `\uFEFF${[header, ...lines].join('\r\n')}\r\n`
}

const XLSX_FORMATS: Record<ExportColumnType, string | undefined> = {
  text: undefined,
  date: 'yyyy-mm-dd',
  money: '#,##0.00',
  percent: '0.00%',
  integer: '0',
  boolean: undefined,
}

const XLSX_WIDTH_MARGIN = 4
const XLSX_MAX_WIDTH = 60

// Approximates the rendered length of a cell in Excel's default font, including #,##0.00 thousands separators.
const displayLength = (value: ExportCellValue, type: ExportColumnType) => {
  if (value === null || value === undefined) return 0
  if (typeof value === 'string') return type === 'date' ? 10 : value.length
  if (type === 'money') return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).length
  if (type === 'percent') return `${(value * 100).toFixed(2)}%`.length
  if (type === 'boolean') return 5
  return String(value).length
}

const columnWidth = (sheet: ExportSheet, column: ExportColumn) => {
  const base = column.width ?? 16
  if (!sheet.autoWidth) return base
  // The header gets extra room for the autofilter dropdown arrow.
  const content = Math.max(column.header.length + 2, ...sheet.rows.map((row) => displayLength(row[column.key] ?? null, column.type)))
  return Math.min(XLSX_MAX_WIDTH, Math.max(base, content + XLSX_WIDTH_MARGIN))
}

const toExcelValue = (value: ExportCellValue, type: ExportColumnType): string | number | boolean | Date | null => {
  if (value === null || value === undefined || value === '') return null
  if (type === 'boolean') return value === 'TRUE' || value === 1
  if (type === 'date' && typeof value === 'string') {
    const [year, month, day] = value.split('-').map(Number)
    return year && month && day ? new Date(Date.UTC(year, month - 1, day)) : value
  }
  return value
}

export const buildXlsx = async (report: ExportReportDefinition, table: ExportTable, context: ExportContext): Promise<ArrayBuffer> => {
  const { default: ExcelJS } = await import('exceljs')
  const workbook = new ExcelJS.Workbook()
  workbook.creator = context.user
  workbook.created = context.generatedAt

  const dataSheets = table.sheets && table.sheets.length > 0 ? table.sheets : [table]
  dataSheets.forEach((dataSheet) => {
    const sheet = workbook.addWorksheet(dataSheet.sheetName.slice(0, 31), { views: [{ state: 'frozen', ySplit: 1 }] })
    sheet.columns = dataSheet.columns.map((column) => ({ header: column.header, key: column.key, width: columnWidth(dataSheet, column), style: XLSX_FORMATS[column.type] ? { numFmt: XLSX_FORMATS[column.type] } : {} }))
    dataSheet.rows.forEach((row) => {
      sheet.addRow(Object.fromEntries(dataSheet.columns.map((column) => [column.key, toExcelValue(row[column.key] ?? null, column.type)])))
    })
    const headerRow = sheet.getRow(1)
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } }
    headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E2B58' } }
    headerRow.alignment = { vertical: 'middle' }
    headerRow.height = 20
    sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: Math.max(1, dataSheet.columns.length) } }
    if (dataSheet.printSetup) {
      sheet.pageSetup = { orientation: 'landscape', paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: '1:1', horizontalCentered: true, margins: { left: 0.4, right: 0.4, top: 0.6, bottom: 0.6, header: 0.3, footer: 0.3 } }
      sheet.headerFooter = { oddHeader: `&L&B${report.code} · ${report.title}&R${formatPeriodLabel(context.filters)}`, oddFooter: `&L${context.user} · ${formatIsoDateTime(context.generatedAt)}&RPágina &P de &N` }
    }
  })

  const metadata = workbook.addWorksheet('Metadatos_Corte')
  metadata.columns = [{ header: 'Campo', key: 'field', width: 28 }, { header: 'Valor', key: 'value', width: 70 }]
  const metadataRows: [string, string][] = [
    ['Reporte', `${report.code} · ${report.title}`],
    ['Fecha/hora de generación', formatIsoDateTime(context.generatedAt)],
    ['Usuario', context.user],
    ...describeFilters(context.filters),
    ['Alcance', table.scopeNote],
    ...(table.recordCounts ?? [['Registros exportados', String(table.rows.length)]]),
    ...(table.metadataExtra ?? []),
    ['Estado del reporte', report.postMvp ? 'Post-MVP / opcional al cierre' : 'MVP'],
  ]
  metadataRows.forEach(([field, value]) => metadata.addRow({ field, value }))
  metadata.getRow(1).font = { bold: true }
  metadata.views = [{ state: 'frozen', ySplit: 1 }]

  return workbook.xlsx.writeBuffer() as Promise<ArrayBuffer>
}

const triggerDownload = (data: BlobPart, filename: string, mimeType: string) => {
  const url = URL.createObjectURL(new Blob([data], { type: mimeType }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export const downloadExecutiveReport = async (report: ExportReportDefinition, format: ExportFormat, context: ExportContext) => {
  const table = report.build(context.filters)
  const filename = buildExportFilename(report.code, context.filters, context.generatedAt, format)
  if (format === 'csv') {
    triggerDownload(buildCsv(table), filename, 'text/csv;charset=utf-8')
  } else {
    const buffer = await buildXlsx(report, table, context)
    triggerDownload(buffer, filename, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
  }
  return { filename, rows: table.rows.length }
}
