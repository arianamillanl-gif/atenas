'use client'

import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'

type AttentionCase = { client: string; service: string; reason: string; reference: string; amount: number }

const attentionCases: Record<string, AttentionCase[]> = {
  'Pendientes de Activación': [
    { client: 'Farmacias del Ahorro', service: 'Gestión integral · Renovación 2026', reason: 'Falta de cobro efectivo', reference: 'REF-2026-0412', amount: 1400000 },
    { client: 'Droguerías Cruz Verde', service: 'Optimización de compras', reason: 'Falta de cobro efectivo', reference: 'REF-2026-0419', amount: 1200000 },
    { client: 'Clínica del Country', service: 'Acompañamiento estratégico', reason: 'Falta de cobro efectivo', reference: 'REF-2026-0427', amount: 1120000 },
    { client: 'Salud Total EPS', service: 'Auditoría médica · Fase II', reason: 'Falta de cobro efectivo', reference: 'REF-2026-0431', amount: 1000000 },
    { client: 'Salud Total EPS', service: 'Auditoría médica · Fase II', reason: 'Pago parcial', reference: 'REF-2026-0435', amount: 1300000 },
    { client: 'Colsubsidio', service: 'Renovación de servicios', reason: 'Pago parcial', reference: 'REF-2026-0440', amount: 960000 },
    { client: 'Fundación Santa Fe', service: 'Consultoría de procesos', reason: 'Pago adelantado', reference: 'REF-2026-0446', amount: 1360000 },
  ],
  'Observadas o en Ajustes': [
    { client: 'Clínica del Country', service: 'Acompañamiento estratégico', reason: 'Documentación incompleta', reference: 'REF-2026-0391', amount: 300000 },
    { client: 'Droguerías Cruz Verde', service: 'Optimización de compras', reason: 'Documentación incompleta', reference: 'REF-2026-0396', amount: 220000 },
    { client: 'Colsubsidio', service: 'Onboarding de operación', reason: 'Datos incorrectos', reference: 'REF-2026-0402', amount: 280000 },
    { client: 'Farmacias del Ahorro', service: 'Expansión regional', reason: 'Diferencia en parámetros', reference: 'REF-2026-0408', amount: 180000 },
  ],
  'Congeladas o Diferidas': [
    { client: 'Salud Total EPS', service: 'Gestión de cartera', reason: 'Meta global no cumplida', reference: 'REF-2026-0355', amount: 1200000 },
    { client: 'Droguerías Cruz Verde', service: 'Estrategia comercial', reason: 'Meta global no cumplida', reference: 'REF-2026-0361', amount: 1000000 },
    { client: 'Clínica del Country', service: 'Patrocinio evento sectorial', reason: 'Meta global no cumplida', reference: 'REF-2026-0367', amount: 900000 },
    { client: 'Fundación Santa Fe', service: 'Renovación anual', reason: 'Observación de cartera', reference: 'REF-2026-0372', amount: 1240000 },
    { client: 'Farmacias del Ahorro', service: 'Gestión integral · Renovación 2026', reason: 'Observación de cartera', reference: 'REF-2026-0378', amount: 1000000 },
    { client: 'Colsubsidio', service: 'Renovación de servicios', reason: 'Reclasificación o excepción', reference: 'REF-2026-0384', amount: 940000 },
  ],
  'Anulada o Reservada': [
    { client: 'Salud Total EPS', service: 'Auditoría médica · Fase II', reason: 'Reserva de cierre', reference: 'REF-2026-0301', amount: 300000 },
    { client: 'Clínica del Country', service: 'Acompañamiento estratégico', reason: 'Reserva de cierre', reference: 'REF-2026-0307', amount: 260000 },
    { client: 'Fundación Santa Fe', service: 'Consultoría de procesos', reason: 'Anulación de compromiso', reference: 'REF-2026-0312', amount: 200000 },
    { client: 'Farmacias del Ahorro', service: 'Expansión regional', reason: 'Anulación de compromiso', reference: 'REF-2026-0318', amount: 220000 },
  ],
}

const money = (value: number) => `$${value.toLocaleString('en-US')}`

export function AttentionCasesDrawer({ item, onClose }: { item: { title: string; count: number; amount: string }; onClose: () => void }) {
  const cases = attentionCases[item.title] ?? []
  const reasons = Array.from(new Set(cases.map((caseItem) => caseItem.reason)))
  const [selectedReason, setSelectedReason] = useState('Todos')
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const visibleCases = selectedReason === 'Todos' ? cases : cases.filter((caseItem) => caseItem.reason === selectedReason)

  useEffect(() => {
    closeButtonRef.current?.focus()
  }, [])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  return <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40" onClick={onClose}>
    <aside role="dialog" aria-modal="true" aria-labelledby="attention-drawer-title" onClick={(event) => event.stopPropagation()} className="flex h-full w-full max-w-3xl flex-col bg-white shadow-2xl">
      <header className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-5">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[.16em] text-slate-400">Comisiones que requieren atención</p>
          <h2 id="attention-drawer-title" className="mt-1 text-base font-bold text-slate-900">{item.title}</h2>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-slate-100 px-2.5 py-1 font-semibold text-slate-700"><span className="tabular-nums">{item.count}</span> casos</span>
            <span className="font-semibold tabular-nums text-slate-900">{item.amount}</span>
          </div>
        </div>
        <button ref={closeButtonRef} type="button" onClick={onClose} aria-label="Cerrar" className="grid size-9 shrink-0 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600">
          <X aria-hidden="true" className="size-4" />
        </button>
      </header>
      <div role="group" aria-label="Filtrar por razón" className="flex flex-wrap gap-2 border-b border-slate-100 px-6 py-3">
        {['Todos', ...reasons].map((reason) => {
          const count = reason === 'Todos' ? cases.length : cases.filter((caseItem) => caseItem.reason === reason).length
          const isSelected = selectedReason === reason
          return <button key={reason} type="button" aria-pressed={isSelected} onClick={() => setSelectedReason(reason)} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 ${isSelected ? 'border-[#1e2b58] bg-[#1e2b58] text-white' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}>
            {reason} <span className="tabular-nums opacity-80">{count}</span>
          </button>
        })}
      </div>
      <div className="min-h-0 flex-1 overflow-auto">
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead className="sticky top-0 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            <tr>
              <th scope="col" className="whitespace-nowrap px-6 py-3">Cliente / Servicio</th>
              <th scope="col" className="whitespace-nowrap px-4 py-3">Razón / Observación</th>
              <th scope="col" className="whitespace-nowrap px-4 py-3">Referencia</th>
              <th scope="col" className="whitespace-nowrap px-6 py-3 text-right">Monto</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visibleCases.map((caseItem) => <tr key={caseItem.reference} className="hover:bg-slate-50">
              <td className="px-6 py-3 align-top">
                <p className="font-semibold text-slate-800">{caseItem.client}</p>
                <p className="mt-0.5 text-slate-500">{caseItem.service}</p>
              </td>
              <td className="px-4 py-3 align-top whitespace-nowrap text-slate-700">{caseItem.reason}</td>
              <td className="px-4 py-3 align-top whitespace-nowrap tabular-nums text-slate-500">{caseItem.reference}</td>
              <td className="px-6 py-3 align-top whitespace-nowrap text-right font-semibold tabular-nums text-slate-900">{money(caseItem.amount)}</td>
            </tr>)}
          </tbody>
        </table>
      </div>
    </aside>
  </div>
}
