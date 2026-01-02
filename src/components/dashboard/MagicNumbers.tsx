'use client'

import { Card } from '@/components/ui/card'
import { ConversationsCard } from './ConversationsCard'
import { LeadsCard } from './LeadsCard'
import { VentasCard } from './VentasCard'
import { TareaSemanalCard } from './TareaSemanalCard'

export function MagicNumbers() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <ConversationsCard />
      <LeadsCard />
      <VentasCard />
      <TareaSemanalCard />
    </div>
  )
}














