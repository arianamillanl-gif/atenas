export const companyAreas = [
  { key: 'comercialA', label: 'Comercial A', dataAreas: ['Comercial'] },
  { key: 'comercialB', label: 'Comercial B', dataAreas: ['Operaciones', 'Finanzas'] },
  { key: 'consumerInsights', label: 'Consumer Insights', dataAreas: ['Consumer Insights'] },
  { key: 'healthIntelligence', label: 'Health Intelligence', dataAreas: ['Health Intelligence'] },
  { key: 'geomarketing', label: 'Geomarketing', dataAreas: ['Marketing', 'Geomarketing'] },
  { key: 'retailServices', label: 'Retail Services', hint: 'Incluye Catman', dataAreas: ['Servicio', 'Retail Services', 'Catman'] },
] as const

export type CompanyArea = (typeof companyAreas)[number]
export type CompanyAreaKey = CompanyArea['key']

export const COMMERCIAL_CONSOLIDATED_OPTION = 'Comercial (Consolidado de A y B)'
export const ALL_AREAS_OPTION = 'Todos'

const areaLabel = (key: CompanyAreaKey) => companyAreas.find((area) => area.key === key)?.label ?? ''

export const areaFilterGroups: { label: string; options: { value: string; hint?: string }[] }[] = [
  {
    label: 'Comercial',
    options: [
      { value: areaLabel('comercialA') },
      { value: areaLabel('comercialB') },
      { value: COMMERCIAL_CONSOLIDATED_OPTION, hint: 'Suma Comercial A + Comercial B' },
    ],
  },
  {
    label: 'Vértices / Servicios',
    options: (['consumerInsights', 'healthIntelligence', 'geomarketing', 'retailServices'] as const).map((key) => {
      const area = companyAreas.find((item) => item.key === key)
      return { value: area?.label ?? key, hint: area && 'hint' in area ? area.hint : undefined }
    }),
  },
]

const optionToAreaKeys: Record<string, CompanyAreaKey[]> = {
  ...Object.fromEntries(companyAreas.map((area) => [area.label, [area.key]])),
  [COMMERCIAL_CONSOLIDATED_OPTION]: ['comercialA', 'comercialB'],
}

export const resolveAreaKeys = (selected?: string[] | null): CompanyAreaKey[] => {
  const options = (selected ?? []).filter((option) => option !== ALL_AREAS_OPTION)
  if (options.length === 0) return companyAreas.map((area) => area.key)
  const keys = new Set(options.flatMap((option) => optionToAreaKeys[option] ?? []))
  return companyAreas.filter((area) => keys.has(area.key)).map((area) => area.key)
}

export const isAllAreasSelection = (selected?: string[] | null) => (selected ?? []).filter((option) => option !== ALL_AREAS_OPTION).length === 0

export const matchesAreaSelection = (selected?: string[] | null, dataArea?: string | null) => {
  if (isAllAreasSelection(selected)) return true
  if (!dataArea) return false
  const keys = resolveAreaKeys(selected)
  return companyAreas.some((area) => keys.includes(area.key) && (area.dataAreas as readonly string[]).includes(dataArea))
}

// A/B and their consolidated option are mutually exclusive so the same area is never counted twice.
export const toggleAreaOption = (selected: string[] | null | undefined, option: string): string[] => {
  const current = (selected ?? []).filter((item) => item !== ALL_AREAS_OPTION)
  if (option === ALL_AREAS_OPTION) return []
  if (current.includes(option)) return current.filter((item) => item !== option)
  const commercialParts = [areaLabel('comercialA'), areaLabel('comercialB')]
  if (option === COMMERCIAL_CONSOLIDATED_OPTION) return [...current.filter((item) => !commercialParts.includes(item)), option]
  if (commercialParts.includes(option)) return [...current.filter((item) => item !== COMMERCIAL_CONSOLIDATED_OPTION), option]
  return [...current, option]
}

export const getAreaLabel = (dataArea?: string | null) => {
  if (!dataArea) return 'Sin área'
  return companyAreas.find((area) => (area.dataAreas as readonly string[]).includes(dataArea))?.label ?? dataArea
}

export const formatAreaSelection = (selected?: string[] | null) => {
  const options = (selected ?? []).filter((option) => option !== ALL_AREAS_OPTION)
  if (options.length === 0) return ALL_AREAS_OPTION
  if (options.length === 1) return options[0]
  return `${options.length} áreas seleccionadas`
}
