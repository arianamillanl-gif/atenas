'use client'

import { useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { Sidebar, Topbar } from '../personas/Shell'
import VentasTabs from '../ventas-verificadas/VentasTabs'
import PoteCIAjusteView from './PoteCIAjusteView'

export default function PoteCIModule() {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <main className="app-shell">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((v) => !v)} active="ventas" />
      <section className="content flex min-h-screen flex-col bg-slate-50 font-sans text-slate-900">
        <Topbar section="Ventas" />
        <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-4 px-4 py-6 md:px-8 md:py-8">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
            <span>Ventas</span><ChevronRight size={12} aria-hidden="true" />
            <span>Ventas verificadas</span><ChevronRight size={12} aria-hidden="true" />
            <span aria-current="page" className="font-semibold text-slate-700">Ajuste Pote CI</span>
          </nav>
          <PoteCIAjusteView headerSlot={<VentasTabs active="poteci" />} />
        </div>
      </section>
    </main>
  )
}
