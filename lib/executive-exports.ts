export type ExportFormat = 'xlsx' | 'csv'
export type ExportCurrency = 'USD' | 'Bs.'
export type ExportReportCode = 'EXP-01' | 'EXP-02' | 'EXP-03' | 'EXP-04'
export type ExportColumnType = 'text' | 'date' | 'money' | 'percent' | 'integer'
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

export type ExportTable = {
  sheetName: string
  columns: ExportColumn[]
  rows: ExportRow[]
  scopeNote: string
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
  area: string
  commissionType: string
  beneficiaries: Beneficiary[]
  closingAmount: number
  closingCommission: number
  closingStatus: string
}

// Closing-month amounts mirror the "Conciliación por cliente" table of the executive board.
const clientProfiles: ClientProfile[] = [
  { client: 'Grupo Andino S.A.', solution: 'Consumer Insights', area: 'Comercial A', commissionType: 'Venta Nueva', closingAmount: 842500, closingCommission: 691200, closingStatus: 'Lista para Aprobación', beneficiaries: [{ name: 'María Fernanda Ruiz', role: 'Ejecutiva comercial', share: 0.6 }, { name: 'Equipo gerencial', role: 'Gerencial', share: 0.4 }] },
  { client: 'Inversiones Litoral', solution: 'Geomarketing', area: 'Comercial B', commissionType: 'Renovación', closingAmount: 615000, closingCommission: 488400, closingStatus: 'En Revisión', beneficiaries: [{ name: 'Carlos Mendoza', role: 'Ejecutivo comercial', share: 1 }] },
  { client: 'Red Médica Nacional', solution: 'Health Intelligence', area: 'Health Intelligence', commissionType: 'Venta Nueva', closingAmount: 496000, closingCommission: 412600, closingStatus: 'Lista para Aprobación', beneficiaries: [{ name: 'Ana Sofía Torres', role: 'Ejecutiva comercial', share: 0.7 }, { name: 'Luis Ramírez', role: 'Soporte técnico', share: 0.3 }] },
  { client: 'Constructora Norte', solution: 'Geomarketing', area: 'Geomarketing', commissionType: 'On Hand', closingAmount: 278000, closingCommission: 227000, closingStatus: 'Lista para Aprobación', beneficiaries: [{ name: 'Luis Ramírez', role: 'Ejecutivo comercial', share: 1 }] },
  { client: 'Logística Integral', solution: 'Retail Services', area: 'Retail Services', commissionType: 'Renovación', closingAmount: 200000, closingCommission: 168000, closingStatus: 'Congelado / Diferido', beneficiaries: [{ name: 'Carlos Mendoza', role: 'Ejecutivo comercial', share: 0.5 }, { name: 'Equipo gerencial', role: 'Gerencial', share: 0.5 }] },
]

type MockSale = {
  id: string
  date: Date
  year: number
  month: number
  profile: ClientProfile
  status: string
  amount: number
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
    return {
      id: `VTA-${MOCK_YEAR}${pad2(month)}-${pad2(clientIndex + 1)}`,
      date: new Date(MOCK_YEAR, monthIndex, 8 + clientIndex * 3),
      year: MOCK_YEAR,
      month,
      profile,
      status: isClosing ? profile.closingStatus : 'Pagada',
      amount,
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

const buildMasterReport = (filters: ExportFilters): ExportTable => {
  const cur = currencyLabel(filters)
  const columns: ExportColumn[] = [
    { key: 'saleId', header: 'ID venta', type: 'text', width: 18 },
    { key: 'saleDate', header: 'Fecha venta', type: 'date', width: 13 },
    { key: 'closingPeriod', header: 'Período cierre', type: 'text', width: 14 },
    { key: 'client', header: 'Cliente', type: 'text', width: 24 },
    { key: 'solution', header: 'Producto / Solución', type: 'text', width: 22 },
    { key: 'area', header: 'Área', type: 'text', width: 20 },
    { key: 'commissionType', header: 'Tipo de comisión', type: 'text', width: 16 },
    { key: 'commissionStatus', header: 'Estado de comisión', type: 'text', width: 22 },
    { key: 'beneficiary', header: 'Beneficiario', type: 'text', width: 22 },
    { key: 'role', header: 'Rol', type: 'text', width: 20 },
    { key: 'share', header: 'Participación %', type: 'percent', width: 15 },
    { key: 'saleAmount', header: `Monto venta (${cur})`, type: 'money', width: 18 },
    { key: 'attributedSale', header: `Venta atribuida (${cur})`, type: 'money', width: 20 },
    { key: 'commission', header: `Comisión beneficiario (${cur})`, type: 'money', width: 24 },
  ]
  // The sale amount appears only on the first beneficiary line so column sums never double-count a sale.
  const rows: ExportRow[] = scopedSales(filters).flatMap((sale) => sale.profile.beneficiaries.map((beneficiary, index) => ({
    saleId: sale.id,
    saleDate: formatIsoDate(sale.date),
    closingPeriod: `${sale.year}-${pad2(sale.month)}`,
    client: sale.profile.client,
    solution: sale.profile.solution,
    area: sale.profile.area,
    commissionType: sale.profile.commissionType,
    commissionStatus: sale.status,
    beneficiary: beneficiary.name,
    role: beneficiary.role,
    share: beneficiary.share,
    saleAmount: index === 0 ? toCurrency(sale.amount, filters) : null,
    attributedSale: toCurrency(sale.amount * beneficiary.share, filters),
    commission: toCurrency(sale.commission * beneficiary.share, filters),
  })))
  return { sheetName: 'EXP-01 Cuadro Maestro', columns, rows, scopeNote: `${cumulativeNote(filters)}. Una línea por venta y beneficiario; el monto de venta se informa solo en la primera línea de cada venta.` }
}

const buildSolutionMonthReport = (filters: ExportFilters): ExportTable => {
  const cur = currencyLabel(filters)
  const columns: ExportColumn[] = [
    { key: 'period', header: 'Mes', type: 'text', width: 10 },
    { key: 'monthName', header: 'Nombre del mes', type: 'text', width: 14 },
    { key: 'solution', header: 'Producto / Solución', type: 'text', width: 22 },
    { key: 'sales', header: 'N.º ventas', type: 'integer', width: 11 },
    { key: 'clients', header: 'N.º clientes', type: 'integer', width: 12 },
    { key: 'amount', header: `Monto venta (${cur})`, type: 'money', width: 18 },
    { key: 'commission', header: `Comisión (${cur})`, type: 'money', width: 16 },
    { key: 'monthShare', header: 'Participación en el mes %', type: 'percent', width: 22 },
  ]
  const sales = scopedSales(filters)
  const monthTotals = new Map<number, number>()
  sales.forEach((sale) => monthTotals.set(sale.month, (monthTotals.get(sale.month) ?? 0) + sale.amount))
  const groups = new Map<string, { month: number; solution: string; sales: number; clients: Set<string>; amount: number; commission: number }>()
  sales.forEach((sale) => {
    const key = `${sale.month}|${sale.profile.solution}`
    const group = groups.get(key) ?? { month: sale.month, solution: sale.profile.solution, sales: 0, clients: new Set<string>(), amount: 0, commission: 0 }
    group.sales += 1
    group.clients.add(sale.profile.client)
    group.amount += sale.amount
    group.commission += sale.commission
    groups.set(key, group)
  })
  const rows: ExportRow[] = Array.from(groups.values())
    .sort((a, b) => a.month - b.month || a.solution.localeCompare(b.solution, 'es'))
    .map((group) => {
      const monthTotal = monthTotals.get(group.month) ?? 0
      return {
        period: `${filters.year}-${pad2(group.month)}`,
        monthName: MONTH_NAMES[group.month - 1] ?? '',
        solution: group.solution,
        sales: group.sales,
        clients: group.clients.size,
        amount: toCurrency(group.amount, filters),
        commission: toCurrency(group.commission, filters),
        monthShare: monthTotal > 0 ? round2((group.amount / monthTotal) * 10000) / 10000 : 0,
      }
    })
  return { sheetName: 'EXP-02 Producto x Mes', columns, rows, scopeNote: `${cumulativeNote(filters)}. Montos por venta, sin desglose por beneficiario.` }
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
  if (type === 'percent') return (value * 100).toFixed(2)
  return value.toFixed(2)
}

export const buildCsv = (table: ExportTable) => {
  const header = table.columns.map((column) => csvEscape(column.type === 'percent' && !column.header.includes('%') ? `${column.header} %` : column.header)).join(',')
  const lines = table.rows.map((row) => table.columns.map((column) => formatCsvCell(row[column.key] ?? null, column.type)).join(','))
  return `\uFEFF${[header, ...lines].join('\r\n')}\r\n`
}

const XLSX_FORMATS: Record<ExportColumnType, string | undefined> = {
  text: undefined,
  date: 'yyyy-mm-dd',
  money: '#,##0.00',
  percent: '0.00%',
  integer: '0',
}

const toExcelValue = (value: ExportCellValue, type: ExportColumnType): string | number | Date | null => {
  if (value === null || value === undefined || value === '') return null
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

  const sheet = workbook.addWorksheet(table.sheetName.slice(0, 31), { views: [{ state: 'frozen', ySplit: 1 }] })
  sheet.columns = table.columns.map((column) => ({ header: column.header, key: column.key, width: column.width ?? 16, style: XLSX_FORMATS[column.type] ? { numFmt: XLSX_FORMATS[column.type] } : {} }))
  table.rows.forEach((row) => {
    sheet.addRow(Object.fromEntries(table.columns.map((column) => [column.key, toExcelValue(row[column.key] ?? null, column.type)])))
  })
  const headerRow = sheet.getRow(1)
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } }
  headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E2B58' } }
  headerRow.alignment = { vertical: 'middle' }
  headerRow.height = 20
  sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: Math.max(1, table.columns.length) } }

  const metadata = workbook.addWorksheet('Metadatos_Corte')
  metadata.columns = [{ header: 'Campo', key: 'field', width: 28 }, { header: 'Valor', key: 'value', width: 70 }]
  const metadataRows: [string, string][] = [
    ['Reporte', `${report.code} · ${report.title}`],
    ['Fecha/hora de generación', formatIsoDateTime(context.generatedAt)],
    ['Usuario', context.user],
    ...describeFilters(context.filters),
    ['Alcance', table.scopeNote],
    ['Registros exportados', String(table.rows.length)],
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
