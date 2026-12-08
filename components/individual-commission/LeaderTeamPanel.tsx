import type { CommissionLine, Currency, TeamMemberSales } from '@/lib/individual-commission/types'
import {
  LEADER_SELLER_PERCENT,
  LEADER_TOTAL_PERCENT,
  SUPERVISION_PERCENT,
  formatAmount,
  sumCommission,
  sumOf,
  supervisionBonusUsd,
} from '@/lib/individual-commission/selectors'
import { Panel } from './ui'

type LeaderTeamPanelProps = { team: TeamMemberSales[]; leaderLines: CommissionLine[]; currency: Currency; bcvRate: number }

export default function LeaderTeamPanel({ team, leaderLines, currency, bcvRate }: LeaderTeamPanelProps) {
  const teamSalesUsd = sumOf(team, (member) => member.salesTotalUsd)
  const teamSupervisionUsd = supervisionBonusUsd(teamSalesUsd)
  const leaderCommissionUsd = sumCommission(leaderLines)
  const sellerSegmentPercent = (LEADER_SELLER_PERCENT / LEADER_TOTAL_PERCENT) * 100

  return (
    <div className="flex flex-col gap-5">
      <section aria-label="Bono de supervisión y líder vendedor" className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <article className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.14em] text-slate-500">Bono de Supervisión ({SUPERVISION_PERCENT}%)</p>
            <strong className="mt-2 block text-2xl font-bold tabular-nums tracking-tight text-slate-900">{formatAmount(teamSupervisionUsd, currency, bcvRate)}</strong>
          </div>
          <p className="text-xs text-slate-500">
            {SUPERVISION_PERCENT}% sobre la venta total de {team.length} {team.length === 1 ? 'consultor' : 'consultores'} del equipo ({formatAmount(teamSalesUsd, currency, bcvRate)}).
          </p>
        </article>
        <article className="flex flex-col gap-4 rounded-2xl border border-indigo-200 bg-indigo-50/60 p-5 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[.14em] text-indigo-700">Líder Vendedor</p>
              <strong className="mt-2 block text-2xl font-bold tabular-nums tracking-tight text-slate-900">{LEADER_TOTAL_PERCENT}% total</strong>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-slate-500">Comisión por ventas propias</p>
              <strong className="text-base font-bold tabular-nums text-slate-900">{formatAmount(leaderCommissionUsd, currency, bcvRate)}</strong>
            </div>
          </div>
          <div>
            <div role="img" aria-label={`Reparto del líder: ${LEADER_SELLER_PERCENT}% vendedor y ${SUPERVISION_PERCENT}% supervisión`} className="flex h-2.5 overflow-hidden rounded-full bg-white">
              <span className="bg-[#1e2b58]" style={{ width: `${sellerSegmentPercent}%` }} />
              <span className="flex-1 bg-indigo-400" />
            </div>
            <div className="mt-2 flex justify-between text-[11px] font-medium text-slate-600">
              <span>{LEADER_SELLER_PERCENT}% Vendedor</span>
              <span>{SUPERVISION_PERCENT}% Supervisión</span>
            </div>
          </div>
          <p className="text-xs text-slate-600">
            <span className="font-semibold text-slate-800">{LEADER_SELLER_PERCENT}% Vendedor + {SUPERVISION_PERCENT}% Supervisión = {LEADER_TOTAL_PERCENT}% total</span> sobre cada venta donde actúa como líder vendedor.
          </p>
        </article>
      </section>

      <Panel title="Desempeño por Consultor del Equipo" description="Venta total del equipo y bono de supervisión generado por cada consultor.">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <caption className="sr-only">Desempeño por consultor del equipo</caption>
            <thead className="bg-slate-50 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3 text-left">Consultor</th>
                <th scope="col" className="px-4 py-3 text-left">Código</th>
                <th scope="col" className="px-4 py-3 text-left">Rol</th>
                <th scope="col" className="px-4 py-3 text-right">Venta Total Equipo</th>
                <th scope="col" className="px-4 py-3 text-right">Bono de Supervisión generado ({SUPERVISION_PERCENT}%)</th>
              </tr>
            </thead>
            <tbody>
              {team.map((member) => (
                <tr key={member.executiveCode} className="border-t border-slate-100 transition-colors hover:bg-slate-50/70">
                  <th scope="row" className="px-4 py-3.5 text-left font-semibold text-slate-800">{member.consultantName}</th>
                  <td className="px-4 py-3.5 tabular-nums text-slate-600">{member.executiveCode}</td>
                  <td className="px-4 py-3.5"><span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">{member.role}</span></td>
                  <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-slate-900">{formatAmount(member.salesTotalUsd, currency, bcvRate)}</td>
                  <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-emerald-700">{formatAmount(supervisionBonusUsd(member.salesTotalUsd), currency, bcvRate)}</td>
                </tr>
              ))}
              {team.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-xs text-slate-500">No hay consultores de equipo registrados para este período.</td>
                </tr>
              )}
            </tbody>
            <tfoot className="border-t-2 border-slate-200 bg-slate-50 text-xs">
              <tr>
                <th scope="row" colSpan={3} className="px-4 py-3 text-left font-bold text-slate-800">Total del equipo</th>
                <td className="px-4 py-3 text-right font-bold tabular-nums text-slate-900">{formatAmount(teamSalesUsd, currency, bcvRate)}</td>
                <td className="px-4 py-3 text-right font-bold tabular-nums text-emerald-700">{formatAmount(teamSupervisionUsd, currency, bcvRate)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </Panel>
    </div>
  )
}
