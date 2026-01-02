'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function ConversationsCard() {
  const [count, setCount] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/dashboard/conversaciones')
      .then(res => res.json())
      .then(data => {
        setCount(data.count || 0)
        setLoading(false)
      })
      .catch(() => {
        setCount(0)
        setLoading(false)
      })
  }, [])

  return (
    <Card className="mobile-first:min-h-[120px]">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Conversaciones
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">
          {loading ? '...' : count?.toLocaleString('es-AR') || '0'}
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          Activas esta semana
        </p>
      </CardContent>
    </Card>
  )
}







