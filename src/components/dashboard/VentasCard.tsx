'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function VentasCard() {
  const [monto, setMonto] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/dashboard/ventas')
      .then(res => res.json())
      .then(data => {
        setMonto(data.montoTotal || 0)
        setLoading(false)
      })
      .catch(() => {
        setMonto(0)
        setLoading(false)
      })
  }, [])

  return (
    <Card className="mobile-first:min-h-[120px]">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Ventas (ARS)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">
          {loading ? '...' : `$${monto?.toLocaleString('es-AR') || '0'}`}
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          Este mes
        </p>
      </CardContent>
    </Card>
  )
}







