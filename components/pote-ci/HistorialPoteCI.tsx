'use client'

import { History, X } from 'lucide-react'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'

export type VersionPoteCI = {
  numero_version: number
  estado: 'BORRADOR' | 'PUBLICADO'
  activo: boolean
  creado_el: string
  usuario: string
  observaciones: string
  ponderaciones?: Record<string, string>
}

export const HISTORIAL_ENDPOINT = '/api/v1/operations/pote-ci/ponderacion/historial'

const periodoValido = (value: string) => /^\d{4}(0[1-9]|1[0-2])$/.test(value)

/**
 * MOCK. En DEV, el orden (numero_version desc), el flag `activo` y el período (YYYYMM)
 * se hidratarán desde GET /api/v1/operations/pote-ci/ponderacion/historial?periodo=YYYYMM.
 * Un período sin historial devuelve [] (la cabecera conserva v1 · EQUITATIVO_AUTO).
 */
const historialEnMemoria = new Map<string, VersionPoteCI[]>()

export function getHistorialPoteCI(periodo: string): VersionPoteCI[] {
  if (!periodoValido(periodo)) return []
  const existente = historialEnMemoria.get(periodo)
  if (existente) return [...existente]

  const [yyyy, mm] = [periodo.slice(0, 4), periodo.slice(4, 6)]
  const fecha = (dd: string, hora: string) => `${dd}/${mm}/${yyyy} ${hora}`
  const iniciales: VersionPoteCI[] = [
    { numero_version: 4, estado: 'PUBLICADO', activo: true, creado_el: fecha('18', '16:42'), usuario: 'María González', observaciones: 'Ajuste aprobado por Coordinación CI según participación en estudios del período.' },
    { numero_version: 3, estado: 'BORRADOR', activo: false, creado_el: fecha('15', '11:08'), usuario: 'Alexmary Montiel', observaciones: 'Propuesta 40/30/20/10 pendiente de validación con Dirección.' },
    { numero_version: 2, estado: 'PUBLICADO', activo: false, creado_el: fecha('09', '09:30'), usuario: 'María González', observaciones: 'Restablecido a reparto equitativo por cambio de equipo CI.' },
    { numero_version: 1, estado: 'BORRADOR', activo: false, creado_el: fecha('03', '14:15'), usuario: 'Alexmary Montiel', observaciones: 'Carga inicial de ponderación manual para el período.' },
  ]
  historialEnMemoria.set(periodo, iniciales)
  return [...iniciales]
}

export function agregarVersionPoteCI(periodo: string, version: VersionPoteCI) {
  const versiones = getHistorialPoteCI(periodo)
  const actualizadas = versiones.map((item) => ({ ...item, activo: version.estado === 'PUBLICADO' ? false : item.activo }))
  historialEnMemoria.set(periodo, [version, ...actualizadas])
}

export default function HistorialPoteCI({ open, onOpenChange, periodo }: { open: boolean; onOpenChange: (open: boolean) => void; periodo: string }) {
  const versiones = getHistorialPoteCI(periodo)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        overlayClassName="bg-slate-900/40 backdrop-blur-xs duration-200 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0"
        className="top-0 right-0 left-auto flex h-dvh w-full max-w-full translate-x-0 translate-y-0 flex-col gap-0 rounded-none border-l border-slate-200/80 bg-white p-0 text-slate-900 shadow-2xl ring-0 duration-300 ease-out sm:max-w-md data-open:zoom-in-100 data-open:slide-in-from-right data-closed:zoom-out-100 data-closed:slide-out-to-right"
      >
        <DialogHeader className="flex-row items-start justify-between gap-4 border-b border-slate-100 px-6 py-5">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#1E2B58]/[0.07] text-[#1E2B58]"><History size={18} aria-hidden="true" /></span>
            <div>
              <DialogTitle className="text-base font-semibold text-slate-900">Historial de versiones</DialogTitle>
              <DialogDescription className="mt-1 text-xs text-slate-500">Auditoría del Pote CI · Período <span className="font-semibold text-slate-700 tabular-nums">{periodo}</span></DialogDescription>
            </div>
          </div>
          <DialogClose className="flex size-8 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2B58]/30" aria-label="Cerrar historial">
            <X size={16} aria-hidden="true" />
          </DialogClose>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {versiones.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-[13px] text-slate-500">Ingresa un período válido (YYYYMM) para consultar su historial.</p>
          ) : (
            <ol className="flex flex-col gap-3" aria-label={`Versiones del período ${periodo}`}>
              {versiones.map((v) => (
                <li key={v.numero_version} className={`rounded-2xl border p-4 ${v.activo ? 'border-[#1E2B58]/25 bg-[#1E2B58]/[0.03]' : 'border-slate-200/80 bg-white'}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-slate-900 tabular-nums">v{v.numero_version}</span>
                    <span className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${v.estado === 'PUBLICADO' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-slate-200 bg-slate-50 text-slate-600'}`}>{v.estado}</span>
                    {v.activo && <span className="inline-flex rounded-full bg-[#1E2B58] px-2 py-0.5 text-[10px] font-semibold text-white">Activa</span>}
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                    <div><dt className="text-slate-400">Fecha de creación</dt><dd className="font-medium text-slate-700 tabular-nums">{v.creado_el}</dd></div>
                    <div><dt className="text-slate-400">Usuario</dt><dd className="font-medium text-slate-700">{v.usuario}</dd></div>
                    <div><dt className="text-slate-400">Vigencia</dt><dd className="font-medium text-slate-700">{v.activo ? 'Vigente' : 'No vigente'}</dd></div>
                    <div><dt className="text-slate-400">Versión</dt><dd className="font-medium text-slate-700 tabular-nums">v{v.numero_version}</dd></div>
                    <div className="col-span-2"><dt className="text-slate-400">Motivo / Observaciones</dt><dd className="leading-relaxed text-slate-700 text-pretty">{v.observaciones}</dd></div>
                  </dl>
                </li>
              ))}
            </ol>
          )}
        </div>

        <div className="border-t border-slate-100 px-6 py-4">
          <DialogClose className="h-10 w-full rounded-full bg-[#1E2B58] text-[13px] font-semibold text-white shadow-sm transition hover:bg-[#16203F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2B58] focus-visible:ring-offset-2">Cerrar</DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  )
}
