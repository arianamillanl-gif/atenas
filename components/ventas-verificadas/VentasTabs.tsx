import Link from 'next/link'
import { BadgeCheck, PieChart } from 'lucide-react'

export type VentasTabKey = 'ventas' | 'poteci'

const TABS: { key: VentasTabKey; label: string; href: string; icon: typeof BadgeCheck }[] = [
  { key: 'ventas', label: 'Ventas verificadas', href: '/ventas-verificadas', icon: BadgeCheck },
  { key: 'poteci', label: 'Ajuste Pote CI (1.5%)', href: '/configuracion/pote-ci-ajuste', icon: PieChart },
]

export default function VentasTabs({ active }: { active: VentasTabKey }) {
  return (
    <nav aria-label="Secciones de ventas verificadas" className="border-b border-slate-200/80">
      <ul className="flex gap-6 overflow-x-auto">
        {TABS.map(({ key, label, href, icon: Icon }) => {
          const isActive = key === active
          return (
            <li key={key} className="shrink-0">
              <Link
                href={href}
                aria-current={isActive ? 'page' : undefined}
                className={`group relative inline-flex items-center gap-2 rounded-t-md px-1 pb-3 pt-1 text-[13px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2B58]/30 ${isActive ? 'text-[#1E2B58]' : 'text-slate-500 hover:text-slate-800'}`}
              >
                <Icon size={15} aria-hidden="true" />
                {label}
                <span aria-hidden="true" className={`absolute inset-x-0 bottom-0 h-0.5 rounded-full transition ${isActive ? 'bg-[#1E2B58]' : 'bg-transparent group-hover:bg-slate-300'}`} />
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
