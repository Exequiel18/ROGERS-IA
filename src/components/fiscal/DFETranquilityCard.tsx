'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface DFETranquilityStatus {
  active: boolean
  lastCheck: Date
  notificationsCount: number
  criticalAlerts: number
  complianceScore: number
  message: string
  status: 'protected' | 'warning' | 'critical'
}

export function DFETranquilityCard({ userId }: { userId: string }) {
  const [status, setStatus] = useState<DFETranquilityStatus | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDFEStatus()
  }, [userId])

  const fetchDFEStatus = async () => {
    try {
      const response = await fetch(`/api/compliance/dfe-tranquility?userId=${userId}`)
      const data = await response.json()
      setStatus(data.status)
    } catch (error) {
      console.error('Error obteniendo estado DFE:', error)
    } finally {
      setLoading(false)
    }
  }

  const activateMonitoring = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/compliance/activate-dfe-tranquility', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      })
      const data = await response.json()
      if (data.activated) {
        setStatus(data.status)
      }
    } catch (error) {
      console.error('Error activando monitoreo:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-4">
          <div className="text-sm text-muted-foreground">Cargando...</div>
        </CardContent>
      </Card>
    )
  }

  if (!status) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">🛡️ Protección Fiscal</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Activa el monitoreo del Domicilio Fiscal Electrónico para estar protegido.
          </p>
          <Button onClick={activateMonitoring}>Activar Monitoreo</Button>
        </CardContent>
      </Card>
    )
  }

  const getStatusColor = () => {
    switch (status.status) {
      case 'protected':
        return 'bg-green-50 border-green-200'
      case 'warning':
        return 'bg-yellow-50 border-yellow-200'
      case 'critical':
        return 'bg-red-50 border-red-200'
      default:
        return 'bg-gray-50 border-gray-200'
    }
  }

  const getStatusIcon = () => {
    switch (status.status) {
      case 'protected':
        return '✅'
      case 'warning':
        return '⚠️'
      case 'critical':
        return '🚨'
      default:
        return '🔍'
    }
  }

  return (
    <Card className={`${getStatusColor()} border-2`}>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          {getStatusIcon()} Protección Fiscal Activa
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm font-medium mb-2">{status.message}</p>
        <div className="text-xs text-muted-foreground space-y-1">
          <div>Score de Cumplimiento: {status.complianceScore}%</div>
          <div>Última verificación: {new Date(status.lastCheck).toLocaleString('es-AR')}</div>
          {status.notificationsCount > 0 && (
            <div className="text-yellow-700 font-medium">
              {status.notificationsCount} notificación(es) pendiente(s)
            </div>
          )}
        </div>
        <Button
          variant="outline"
          size="sm"
          className="mt-4"
          onClick={fetchDFEStatus}
        >
          Actualizar Estado
        </Button>
      </CardContent>
    </Card>
  )
}













