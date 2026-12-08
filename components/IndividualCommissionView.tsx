'use client'

import { useState } from 'react'
import { CalendarDays, FileDown, History, type LucideIcon } from 'lucide-react'
import CollectionMonitor from '@/components/individual-commission/CollectionMonitor'
import KpiCards from '@/components/individual-commission/KpiCards'
import LeaderTeamPanel from '@/components/individual-commission/LeaderTeamPanel'
import LiquidationHistory from '@/components/individual-commission/LiquidationHistory'
import ProfileHeader from '@/components/individual-commission/ProfileHeader'
import SalesMatrix from '@/components/individual-commission/SalesMatrix'
import { individualCommissionData } from '@/lib/individual-commission/mock-data'
import { buildKpis, forPeriod } from '@/lib/individual-commission/selectors'
import type { Currency, TeamScope } from '@/lib/individual-commission/types'

const { profile, periodOptions, bcvReference, commissionLines, collections, teamSales, payoutBatches } = individualCommissionData

type Subview = 'period' | 'history'

const subviewTabs: { id: Subview; label: string; Icon: LucideIcon }[] = [
  { id: 'period', label: 'Mi Periodo de Comisiones', Icon: CalendarDays },
  { id: 'history', label: 'Mi Liquidación e Historial', Icon: History },
]

export default function IndividualCommissionView() {
  const [subview, setSubview] = useState<Subview>('period')
  const [periodCode, setPeriodCode] = useState(periodOptions[0]?.code ?? '')
  const [currency, setCurrency] = useState<Currency>('USD')
  const [teamScope, setTeamScope] = useState<TeamScope>('individual')

  const scope: TeamScope = profile.role === 'LÍDER' ? teamScope : 'individual'
  const periodLines = forPeriod(commissionLines, periodCode)
  const periodCollections = forPeriod(collections, periodCode)
  const periodTeam = forPeriod(teamSales, periodCode)
  const leaderLines = periodLines.filter((line) => line.salesRole === 'LÍDER')
  const kpis = buildKpis(periodLines)

  const renderPeriodContent = () => {
    if (scope === 'equipo') {
      return <LeaderTeamPanel team={periodTeam} leaderLines={leaderLines} currency={currency} bcvRate={bcvReference.value} />
    }
    return (
      <>
        <KpiCards metrics={kpis} currency={currency} bcvRate={bcvReference.value} />
        <SalesMatrix lines={periodLines} currency={currency} bcvRate={bcvReference.value} />
        <CollectionMonitor records={periodCollections} currency={currency} bcvRate={bcvReference.value} />
      </>
    )
  }

  return <div className="mx-auto flex max-w-[1600px] flex-col gap-5 p-4 md:p-7">
    <section className="flex flex-col justify-between gap-4 rounded-2xl bg-[#1e2b58] px-6 py-5 text-white shadow-sm sm:flex-row sm:items-center">
      <div>
        <p className="mb-1 text-[10px] font-bold uppercase tracking-[.16em] text-blue-200">SEGUIMIENTO PERSONAL DE COMISIONES</p>
        <h1 className="text-xl font-bold tracking-tight">Tablero Individual de Comisiones</h1>
        <p className="mt-1 text-xs text-slate-300">Consulta y seguimiento de tu desempeño por periodo</p>
      </div>
      <button onClick={() => window.print()} className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-lg border border-white/20 bg-white/10 px-4 text-xs font-semibold text-white transition hover:bg-white/20 sm:self-auto">
        <FileDown className="size-4" aria-hidden="true" />
        Exportar PDF
      </button>
    </section>

    <ProfileHeader
      profile={profile}
      periodOptions={periodOptions}
      period={periodCode}
      onPeriodChange={setPeriodCode}
      currency={currency}
      onCurrencyChange={setCurrency}
      bcvRate={bcvReference.value}
      bcvSource={bcvReference.source}
      scope={scope}
      onScopeChange={setTeamScope}
    />

    <div role="tablist" aria-label="Vista de comisiones" className="flex w-fit max-w-full gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm">
      {subviewTabs.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={subview === id}
          onClick={() => setSubview(id)}
          className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition ${subview === id ? 'bg-[#1e2b58] text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}
        >
          <Icon aria-hidden="true" className="size-4" />
          {label}
        </button>
      ))}
    </div>

    {subview === 'period' ? renderPeriodContent() : <LiquidationHistory batches={payoutBatches} profile={profile} />}

    <footer className="pb-2 text-center text-[10px] text-slate-400">ATENAS ERP · Tablero individual del consultor · Datos de referencia</footer>
  </div>
}
