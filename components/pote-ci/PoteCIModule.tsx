'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { Sidebar, Topbar } from '../personas/Shell'
import PoteCIAjusteView from './PoteCIAjusteView'
import SimulacionEstadoBar, { ESCENARIOS, type EscenarioPoteCI } from './SimulacionEstadoBar'

export default function PoteCIModule() {
  const [collapsed, setCollapsed] = useState(false)
  const [escenario, setEscenario] = useState<EscenarioPoteCI>('EDITOR')

  return (
    <main className="app-shell">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((v) => !v)} active="ventas" />
      <section className="content flex min-h-screen flex-col bg-slate-50 font-sans text-slate-900">
        <Topbar section="Ventas" />
        <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-4 px-4 py-6 md:px-8 md:py-8">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
            <span>Ventas</span><ChevronRight size={12} aria-hidden="true" />
            <Link href="/ventas-verificadas" className="rounded transition hover:text-[#1E2B58] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2B58]/30">Ventas verificadas</Link><ChevronRight size={12} aria-hidden="true" />
            <span aria-current="page" className="font-semibold text-slate-700">Ajuste Pote CI</span>
          </nav>
          <SimulacionEstadoBar value={escenario} onChange={setEscenario} />
          <PoteCIAjusteView rolEfectivo={ESCENARIOS[escenario].rolEfectivo} estadoPeriodo={ESCENARIOS[escenario].estadoPeriodo} />
        </div>
      </section>
    </main>
  )
}
