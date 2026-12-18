'use client'

import { useState, type ReactNode } from 'react'
import Link from 'next/link'
import { AlertTriangle, ArrowLeft, CalendarDays, CheckCircle2, CircleDollarSign, Eye, History, Lock, Pencil, PiggyBank, RotateCcw, Save, Send, ShieldAlert } from 'lucide-react'
import PoteKpiCard from './PoteKpiCard'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import HistorialPoteCI, { getHistorialPoteCI } from './HistorialPoteCI'
import { SectionCard } from '@/components/ventas-verificadas/fields'

type EstadoPote = 'BORRADOR' | 'PUBLICADO'
type EstadoPeriodo = 'ABIERTO' | 'CERRADO'
export type RolUI = 'EDITOR' | 'LECTURA' | 'BLOQUEADO'

type EjecutivoCI = {
  persona_fk: string
  nombre: string
  rol: string
  porcentaje_equitativo: number
  /** Kept as text so partial decimals like "33." survive while typing. */
  porcentaje_manual: string
}

export type PoteCIAjusteProps = {
  rolEfectivo?: RolUI // Derivar en DEV desde JWT / perfil_efectivo (PF-04 / PF-05 CI)
  estadoPeriodo?: EstadoPeriodo
  baseCobradaUsd?: number
  versionActual?: number
  estadoActual?: EstadoPote | 'EQUITATIVO_AUTO'
  /** Rendered right below the page header, e.g. the section tab bar. */
  headerSlot?: ReactNode
}

const EJECUTIVOS_MOCK: EjecutivoCI[] = [
  { persona_fk: 'uuid-1', nombre: 'Alexmary Montiel', rol: 'Coordinación CI', porcentaje_equitativo: 25, porcentaje_manual: '40.00' },
  { persona_fk: 'uuid-2', nombre: 'Ejecutivo CI 2', rol: 'Consultor Senior', porcentaje_equitativo: 25, porcentaje_manual: '30.00' },
  { persona_fk: 'uuid-3', nombre: 'Ejecutivo CI 3', rol: 'Consultor', porcentaje_equitativo: 25, porcentaje_manual: '20.00' },
  { persona_fk: 'uuid-4', nombre: 'Ejecutivo CI 4', rol: 'Analista CI', porcentaje_equitativo: 25, porcentaje_manual: '10.00' },
]

const POTE_RATE = 0.015
const MIN_MOTIVO = 10

const usd = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const fmtUsd = (value: number) => `$${usd.format(value)}`

const parsePct = (raw: string) => {
  const n = Number.parseFloat(raw)
  return Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : 0
}

// Suma exacta en centésimas para evitar errores IEEE 754 (100.00% == 10000)
const toCentesimas = (val: number) => Math.round((Number.isFinite(val) ? val : 0) * 100)

const periodoValido = (value: string) => /^\d{4}(0[1-9]|1[0-2])$/.test(value)

export default function PoteCIAjusteView({
  rolEfectivo = 'EDITOR',
  estadoPeriodo = 'ABIERTO',
  baseCobradaUsd = 200000,
  versionActual = 1,
  estadoActual = 'EQUITATIVO_AUTO',
  headerSlot,
}: PoteCIAjusteProps) {
  const [periodo, setPeriodo] = useState('202701')
  const [filas, setFilas] = useState<EjecutivoCI[]>(EJECUTIVOS_MOCK)
  const [observaciones, setObservaciones] = useState('')
  const [mostrarRestablecer, setMostrarRestablecer] = useState(false)
  const [mostrarHistorial, setMostrarHistorial] = useState(false)
  const [motivoRestablecer, setMotivoRestablecer] = useState('')
  const [feedback, setFeedback] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null)

  const poteTotalUsd = Math.round(baseCobradaUsd * POTE_RATE * 100) / 100
  const sumaCentesimas = filas.reduce((acc, f) => acc + toCentesimas(parsePct(f.porcentaje_manual)), 0)
  const deltaCentesimas = 10000 - sumaCentesimas
  const sumaExacta100 = deltaCentesimas === 0
  const montos = filas.map((f) => Math.round(poteTotalUsd * parsePct(f.porcentaje_manual)) / 100)
  const montoTotal = montos.reduce((acc, m) => acc + m, 0)

  const versionVigente = getHistorialPoteCI(periodo).find((v) => v.activo)
  const esSoloLectura = rolEfectivo !== 'EDITOR' || estadoPeriodo === 'CERRADO'
  const motivoValido = observaciones.trim().length >= MIN_MOTIVO
  const motivoRestablecerValido = motivoRestablecer.trim().length >= MIN_MOTIVO

  const handlePorcentaje = (persona_fk: string, raw: string) => {
    const limpio = raw.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1')
    const acotado = parsePct(limpio) === 100 && Number.parseFloat(limpio) > 100 ? '100' : limpio
    setFilas((prev) => prev.map((f) => (f.persona_fk === persona_fk ? { ...f, porcentaje_manual: acotado } : f)))
  }

  const normalizarPorcentaje = (persona_fk: string) =>
    setFilas((prev) => prev.map((f) => (f.persona_fk === persona_fk ? { ...f, porcentaje_manual: parsePct(f.porcentaje_manual).toFixed(2) } : f)))

  const handleGuardar = (estadoDestino: EstadoPote) => {
    if (esSoloLectura) return
    if (!periodoValido(periodo)) {
      setFeedback({ tone: 'error', text: 'El período debe tener formato YYYYMM (ej. 202701).' })
      return
    }
    if (!motivoValido) {
      setFeedback({ tone: 'error', text: `El motivo es obligatorio y debe tener al menos ${MIN_MOTIVO} caracteres.` })
      return
    }
    if (estadoDestino === 'PUBLICADO' && !sumaExacta100) {
      setFeedback({ tone: 'error', text: `Para publicar, la suma debe ser 100.00% (diferencia: ${(deltaCentesimas / 100).toFixed(2)}%).` })
      return
    }
    const idempotencyKey = crypto.randomUUID()
    setFeedback({ tone: 'ok', text: `Listo para DEV (${estadoDestino}) · X-Idempotency-Key: ${idempotencyKey.slice(0, 8)}… · Delta: ${(deltaCentesimas / 100).toFixed(2)}%` })
  }

  const confirmarRestablecer = () => {
    if (!motivoRestablecerValido) return
    setFilas((prev) => prev.map((f) => ({ ...f, porcentaje_manual: f.porcentaje_equitativo.toFixed(2) })))
    setMostrarRestablecer(false)
    setMotivoRestablecer('')
    setFeedback({ tone: 'ok', text: 'Restablecido en maqueta; al pasar a DEV invoca POST /api/v1/operations/pote-ci/ponderacion/restablecer.' })
  }

  if (rolEfectivo === 'BLOQUEADO') {
    return (
      <div className="flex flex-col gap-6">
        {headerSlot}
        <div role="alert" className="flex flex-col items-center gap-4 rounded-2xl border border-slate-200/80 bg-white px-6 py-12 text-center shadow-sm">
          <span className="flex size-12 items-center justify-center rounded-full bg-rose-50 text-rose-600"><ShieldAlert size={22} aria-hidden="true" /></span>
          <div className="flex flex-col gap-1.5">
            <h1 className="text-lg font-semibold text-slate-900">Acceso denegado</h1>
            <p className="max-w-md text-[13px] leading-relaxed text-slate-500 text-pretty">No tienes permisos para acceder a la Edición Manual del Pote CI. Si necesitas acceso, solicítalo a Coordinación CI.</p>
            <code className="font-mono text-[11px] text-slate-400">HTTP 403 · ERR_FORBIDDEN_POTE_CI</code>
          </div>
          <Link href="/ventas-verificadas" className="inline-flex h-10 items-center gap-2 rounded-full bg-[#1E2B58] px-5 text-[13px] font-semibold text-white shadow-sm transition hover:bg-[#16203F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2B58] focus-visible:ring-offset-2">
            <ArrowLeft size={15} aria-hidden="true" />Volver a Ventas verificadas
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1E2B58]">ATENAS-85 · Extensión Pote CI (1.5%)</p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900 text-balance md:text-[28px]">Edición Manual del Pote CI</h1>
          <p className="mt-1 text-[13px] leading-relaxed text-slate-500 text-pretty">Sobrescribe el reparto equitativo automático de Consumer Insights (persistencia en app_operations).</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${estadoPeriodo === 'CERRADO' ? 'border-amber-200 bg-amber-50 text-amber-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`}>
            Período <span className="ml-1 tabular-nums">{periodo}</span>&nbsp;· {estadoPeriodo}
          </span>
          <span className="inline-flex items-center rounded-full border border-[#1E2B58]/20 bg-[#1E2B58]/[0.06] px-3 py-1 text-xs font-semibold text-[#1E2B58]">
            <span className="tabular-nums">v{versionVigente?.numero_version ?? versionActual}</span>&nbsp;· {versionVigente?.estado ?? estadoActual}
          </span>
        </div>
        <HistorialPoteCI open={mostrarHistorial} onOpenChange={setMostrarHistorial} periodo={periodo} />
      </div>

      {headerSlot}

      {estadoPeriodo === 'CERRADO' && (
        <p role="status" className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] font-medium text-amber-800">
          <Lock size={15} className="shrink-0" aria-hidden="true" />
          <span>Período cerrado/aprobado: vista en solo lectura. El backend rechazará ediciones con <code className="font-mono text-xs">HTTP 409 · ERR_POTE_CI_PERIOD_LOCKED</code>.</span>
        </p>
      )}
      {rolEfectivo === 'LECTURA' && estadoPeriodo === 'ABIERTO' && (
        <p role="status" className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-[13px] font-medium text-slate-700">
          <Eye size={15} className="shrink-0" aria-hidden="true" />
          <span>Modo solo lectura para tu perfil (PF-01..09). Puedes consultar el historial; la autorización definitiva se valida en el servidor.</span>
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <PoteKpiCard
          icon={CalendarDays}
          tint="slate"
          label="Período (YYYYMM)"
          labelFor="pote-periodo"
          footerLeft="Período contable"
          footerRight={<span className={estadoPeriodo === 'CERRADO' ? 'text-amber-600' : 'text-emerald-600'}>{estadoPeriodo}</span>}
        >
          <label
            htmlFor="pote-periodo"
            className={`-mx-2 inline-flex h-9 items-center gap-2 rounded-lg border px-2 transition has-[input:focus-visible]:ring-4 has-[input:focus-visible]:ring-[#1E2B58]/10 ${
              !periodoValido(periodo) ? 'border-rose-300!' : esSoloLectura ? 'cursor-not-allowed border-transparent!' : 'cursor-text border-transparent! hover:border-slate-200! has-[input:focus-visible]:border-[#1E2B58]/40!'
            }`}
          >
            <input
              id="pote-periodo"
              inputMode="numeric"
              maxLength={6}
              disabled={esSoloLectura}
              value={periodo}
              aria-invalid={!periodoValido(periodo)}
              aria-describedby={esSoloLectura ? 'pote-periodo-bloqueado' : undefined}
              onChange={(e) => setPeriodo(e.target.value.replace(/\D/g, ''))}
              className={`w-[6.2ch] border-0 bg-transparent p-0 text-2xl! leading-none! font-bold! tracking-tight tabular-nums outline-none disabled:cursor-not-allowed ${periodoValido(periodo) ? 'text-slate-900' : 'text-rose-700'}`}
            />
            <Pencil size={14} aria-hidden="true" className={`shrink-0 transition ${esSoloLectura ? 'text-slate-300 opacity-60' : 'text-slate-400'}`} />
            {esSoloLectura && <span id="pote-periodo-bloqueado" className="sr-only">Edición del período bloqueada</span>}
          </label>
        </PoteKpiCard>
        <PoteKpiCard icon={CircleDollarSign} tint="indigo" label="Base cobrada CI (USD)" footerLeft="Base liquidada" footerRight={<span className="text-indigo-600">CI (1.5%)</span>}>
          <strong className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">{fmtUsd(baseCobradaUsd)}</strong>
        </PoteKpiCard>
        <PoteKpiCard
          icon={PiggyBank}
          tint="amber"
          label="Pote CI estimado (1.5%)"
          footerLeft="Reparto objetivo"
          footerRight={<span className="text-[#1E2B58] tabular-nums">v{versionVigente?.numero_version ?? versionActual} · {versionVigente?.estado ?? estadoActual}</span>}
        >
          <strong className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">{fmtUsd(poteTotalUsd)}</strong>
        </PoteKpiCard>
        <PoteKpiCard
          icon={sumaExacta100 ? CheckCircle2 : AlertTriangle}
          tint={sumaExacta100 ? 'emerald' : 'rose'}
          label="Suma ponderación"
          live
          footerLeft={<span className="tabular-nums">{filas.length} ejecutivos</span>}
          footerRight={<span className={`tabular-nums ${sumaExacta100 ? 'text-emerald-600' : 'text-rose-600'}`}>Delta {(deltaCentesimas / 100).toFixed(2)}%</span>}
        >
          <strong className={`flex items-baseline gap-2 text-2xl font-bold tracking-tight tabular-nums ${sumaExacta100 ? 'text-emerald-600' : 'text-rose-600'}`}>
            {(sumaCentesimas / 100).toFixed(2)}%
            {!sumaExacta100 && <span className="text-xs font-semibold">{deltaCentesimas > 0 ? 'Falta asignar' : 'Excede 100%'}</span>}
          </strong>
        </PoteKpiCard>
      </div>

      <SectionCard title="Ponderación por ejecutivo CI" description="Ajusta el % manual de cada ejecutivo. El monto estimado se calcula sobre el Pote CI del período.">
        <div className="overflow-x-auto rounded-2xl border border-slate-200/80">
          <table className="w-full min-w-[640px] text-left text-[13px]">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Ejecutivo CI</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">% Equitativo</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">% Manual</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">Monto estimado (USD)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filas.map((f, i) => (
                <tr key={f.persona_fk}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-800">{f.nombre}</p>
                    <p className="text-xs text-slate-500">{f.rol}</p>
                  </td>
                  <td className="px-4 py-3 text-right text-slate-600 tabular-nums">{f.porcentaje_equitativo.toFixed(2)}%</td>
                  <td className="px-4 py-3">
                    <div className="relative ml-auto w-28">
                      <input
                        inputMode="decimal"
                        disabled={esSoloLectura}
                        aria-label={`% manual de ${f.nombre}`}
                        value={f.porcentaje_manual}
                        onChange={(e) => handlePorcentaje(f.persona_fk, e.target.value)}
                        onBlur={() => normalizarPorcentaje(f.persona_fk)}
                        className="h-9 w-full rounded-xl border border-slate-200/80 bg-white pl-3 pr-7 text-right text-[13px] font-semibold text-slate-800 tabular-nums outline-none transition focus:border-[#1E2B58] focus:ring-4 focus:ring-[#1E2B58]/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500"
                      />
                      <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-slate-400">%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-slate-900 tabular-nums">{fmtUsd(montos[i])}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t border-slate-200 bg-[#1E2B58]/[0.03] font-semibold text-slate-900">
              <tr>
                <td className="px-4 py-3">Total · <span className="tabular-nums">{filas.length}</span> ejecutivos</td>
                <td className="px-4 py-3 text-right tabular-nums text-slate-600">100.00%</td>
                <td className={`px-4 py-3 text-right tabular-nums ${sumaExacta100 ? 'text-emerald-700' : 'text-rose-700'}`}>{(sumaCentesimas / 100).toFixed(2)}%</td>
                <td className="px-4 py-3 text-right tabular-nums text-[#1E2B58]">{fmtUsd(montoTotal)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </SectionCard>

      <SectionCard title="Observaciones / Justificación" description={`Obligatoria para guardar o publicar (mínimo ${MIN_MOTIVO} caracteres).`}>
        <div className="flex flex-col gap-2">
          <label htmlFor="pote-observaciones" className="sr-only">Observaciones o justificación del ajuste</label>
          <textarea
            id="pote-observaciones"
            rows={3}
            disabled={esSoloLectura}
            value={observaciones}
            onChange={(e) => setObservaciones(e.target.value)}
            placeholder="Ej. Ajuste aprobado por Coordinación CI según participación en estudios Q1."
            className="w-full resize-y rounded-xl border border-slate-200/80 bg-white p-3.5 text-[13px] leading-relaxed text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#1E2B58] focus:ring-4 focus:ring-[#1E2B58]/10 disabled:cursor-not-allowed disabled:bg-slate-50"
          />
          <p className={`text-right text-[11px] tabular-nums ${motivoValido ? 'text-emerald-600' : 'text-slate-400'}`}>{observaciones.trim().length}/{MIN_MOTIVO} caracteres mínimos</p>
          {feedback && (
            <p role="status" className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium ${feedback.tone === 'ok' ? 'border-[#1E2B58]/15 bg-[#1E2B58]/[0.04] text-[#1E2B58]' : 'border-rose-200 bg-rose-50 text-rose-700'}`}>
              {feedback.tone === 'ok' ? <CheckCircle2 size={14} aria-hidden="true" /> : <AlertTriangle size={14} aria-hidden="true" />}
              <span className="break-all">{feedback.text}</span>
            </p>
          )}
        </div>
      </SectionCard>

      <footer className="sticky bottom-0 z-30 -mx-4 -mb-6 flex flex-col gap-3 border-t border-slate-200/80 bg-white/90 px-4 py-3.5 backdrop-blur-md md:-mx-8 md:-mb-8 md:flex-row md:items-center md:justify-between md:px-8">
        <button type="button" onClick={() => setMostrarHistorial(true)} className="inline-flex h-10 shrink-0 items-center gap-2 self-start whitespace-nowrap rounded-full border border-slate-200/80 bg-white px-5 text-[13px] font-medium text-slate-700 transition hover:bg-slate-50"><History size={15} />Consultar historial</button>
        <div className="flex flex-wrap items-center gap-2.5 md:flex-nowrap md:justify-end">
          <button type="button" disabled={esSoloLectura} onClick={() => setMostrarRestablecer(true)} className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-slate-200/80 bg-white px-5 text-[13px] font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50">
            <RotateCcw size={15} />Restablecer a equitativo
          </button>
          <button type="button" disabled={esSoloLectura || !motivoValido} onClick={() => handleGuardar('BORRADOR')} className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-slate-200/80 bg-white px-5 text-[13px] font-semibold text-[#1E2B58] transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50">
            <Save size={15} />Guardar borrador
          </button>
          <button type="button" disabled={esSoloLectura || !motivoValido || !sumaExacta100} onClick={() => handleGuardar('PUBLICADO')} className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#1E2B58] px-6 text-[13px] font-semibold text-white shadow-sm transition hover:bg-[#16203F] disabled:cursor-not-allowed disabled:opacity-40">
            <Send size={15} />Publicar ajuste (100.00%)
          </button>
        </div>
      </footer>

      <Dialog open={mostrarRestablecer} onOpenChange={(open) => { if (!open) { setMostrarRestablecer(false); setMotivoRestablecer('') } }}>
        <DialogContent
          showCloseButton={false}
          overlayClassName="bg-slate-900/40 backdrop-blur-xs duration-200 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0"
          className="flex w-full max-w-[calc(100vw-2rem)] flex-col gap-0 rounded-2xl border border-slate-100 bg-white p-6 text-slate-900 shadow-2xl duration-200 ease-out sm:max-w-md data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95"
        >
          <DialogHeader className="gap-0">
            <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
              <RotateCcw size={22} aria-hidden="true" />
            </div>
            <DialogTitle className="text-lg font-bold text-slate-900">Restablecer a reparto equitativo</DialogTitle>
            <DialogDescription className="mt-2 text-sm text-slate-500">Se reemplazarán los % manuales por el reparto equitativo. Indica el motivo para la auditoría.</DialogDescription>
          </DialogHeader>
          <label htmlFor="pote-motivo-restablecer" className="mb-1.5 mt-5 text-xs font-medium text-slate-600">Motivo de auditoría (mín. {MIN_MOTIVO} caracteres)</label>
          <input
            id="pote-motivo-restablecer"
            autoFocus
            value={motivoRestablecer}
            onChange={(e) => setMotivoRestablecer(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229) confirmarRestablecer() }}
            placeholder="Ej. Se revierte el ajuste por cambio de equipo"
            className="h-10 w-full rounded-xl border border-slate-200/80 bg-white px-3.5 text-[13px] text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#1E2B58] focus:ring-4 focus:ring-[#1E2B58]/10"
          />
          <div className="mt-6 flex gap-3">
            <button type="button" onClick={() => { setMostrarRestablecer(false); setMotivoRestablecer('') }} className="h-10 flex-1 rounded-xl px-4 text-sm font-medium text-slate-600 transition hover:bg-slate-100">Cancelar</button>
            <button type="button" disabled={!motivoRestablecerValido} onClick={confirmarRestablecer} className="h-10 flex-1 rounded-xl bg-rose-600 px-4 text-sm font-medium text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50">Confirmar restablecer</button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
