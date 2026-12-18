import type { Metadata } from 'next'
import PoteCIModule from '@/components/pote-ci/PoteCIModule'

export const metadata: Metadata = {
  title: 'Ajuste Pote CI · ATENAS',
  description: 'Edición manual del reparto del Pote CI (1.5%) de Consumer Insights.',
}

export default function PoteCIAjustePage() {
  return <PoteCIModule />
}
