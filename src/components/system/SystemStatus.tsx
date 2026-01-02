'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface SystemStatusData {
  system: {
    status: string
    health: number
  }
  validations: {
    scoring: { valid: boolean; message: string; details: any }
    killCriteria: { valid: boolean; message: string; thresholdHours: number }
    valueUnits: { valid: boolean; message: string; components: number }
    ttfv: { valid: boolean; message: string; estimatedMinutes: number }
    ragContext: { valid: boolean; message: string; components: number }
    proactiveOperator: { valid: boolean; message: string; components: number }
    strategicComponents: {
      valid: boolean
      message: string
      components: {
        explorationMilestone: boolean
        contentSystem: boolean
        dfeMonitor: boolean
        teamRoles: boolean
        outcomePricing: boolean
      }
    }
    allValid: boolean
  }
  files: {
    total: number
    existing: number
    health: number
  }
  ready: {
    canGenerateValueUnits: boolean
    canPrioritizeLeads: boolean
    canDiscardDeadLeads: boolean
    fastTTFV: boolean
    hasRealContext: boolean
    isProactive: boolean
  }
}

export function SystemStatus() {
  const [status, setStatus] = useState<SystemStatusData | null>(null)
  const [loading, setLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState<string>('')

  const fetchStatus = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/system/status')
      if (!response.ok) {
        throw new Error('Error obteniendo estado')
      }
      const data = await response.json()
      setStatus(data)
      setLastUpdate(new Date().toLocaleTimeString('es-AR'))
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStatus()
    const interval = setInterval(fetchStatus, 5000) // Actualizar cada 5 segundos
    return () => clearInterval(interval)
  }, [])

  if (loading && !status) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <div className="text-muted-foreground">Cargando estado del sistema...</div>
        </CardContent>
      </Card>
    )
  }

  if (!status) {
    return null
  }

  // Calcular color de salud
  let healthColor = 'text-red-600'
  if (status.system.health === 100) {
    healthColor = 'text-green-600'
  } else if (status.system.health >= 80) {
    healthColor = 'text-yellow-600'
  }

  return (
    <div className="space-y-6">
      {/* Estado General */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Estado del Sistema</CardTitle>
            <div className="flex items-center gap-4">
              <Button onClick={fetchStatus} variant="outline" size="sm">
                🔄 Actualizar
              </Button>
              {lastUpdate && (
                <span className="text-xs text-muted-foreground">
                  Última actualización: {lastUpdate}
                </span>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <div className="text-sm text-muted-foreground">Estado</div>
              <div
                className={`text-2xl font-bold ${
                  status.system.status === 'operational'
                    ? 'text-green-600'
                    : 'text-yellow-600'
                }`}
              >
                {status.system.status === 'operational' ? '✅ Operacional' : '⚠️ Degradado'}
              </div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Salud del Sistema</div>
              <div className={`text-2xl font-bold ${healthColor}`}>
                {status.system.health}%
              </div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Archivos Críticos</div>
              <div className="text-2xl font-bold">
                {status.files.existing}/{status.files.total}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Validaciones Críticas */}
      <Card>
        <CardHeader>
          <CardTitle>Validaciones Críticas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Scoring */}
            <div
              className={`p-4 rounded-lg border ${
                status.validations.scoring.valid
                  ? 'bg-green-50 border-green-200'
                  : 'bg-red-50 border-red-200'
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">
                  {status.validations.scoring.valid ? '✅' : '❌'}
                </span>
                <span className="font-semibold">Scoring con Pesos Correctos</span>
              </div>
              <p className="text-sm text-muted-foreground">
                {status.validations.scoring.message}
              </p>
              {status.validations.scoring.details && (
                <div className="mt-2 text-xs space-y-1">
                  <div>Dolor: {status.validations.scoring.details.dolor.toFixed(2)}</div>
                  <div>Pago: {status.validations.scoring.details.pago.toFixed(2)}</div>
                  <div>
                    Facilidad: {status.validations.scoring.details.facilidad.toFixed(2)}
                  </div>
                  <div>Riesgo: {status.validations.scoring.details.riesgo.toFixed(2)}</div>
                </div>
              )}
            </div>

            {/* Kill Criteria */}
            <div
              className={`p-4 rounded-lg border ${
                status.validations.killCriteria.valid
                  ? 'bg-green-50 border-green-200'
                  : 'bg-red-50 border-red-200'
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">
                  {status.validations.killCriteria.valid ? '✅' : '❌'}
                </span>
                <span className="font-semibold">Kill Criteria</span>
              </div>
              <p className="text-sm text-muted-foreground">
                {status.validations.killCriteria.message}
              </p>
              <div className="mt-2 text-xs">
                Threshold: {status.validations.killCriteria.thresholdHours} horas
              </div>
            </div>

            {/* Unidades de Valor */}
            <div
              className={`p-4 rounded-lg border ${
                status.validations.valueUnits.valid
                  ? 'bg-green-50 border-green-200'
                  : 'bg-red-50 border-red-200'
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">
                  {status.validations.valueUnits.valid ? '✅' : '❌'}
                </span>
                <span className="font-semibold">Unidades de Valor</span>
              </div>
              <p className="text-sm text-muted-foreground">
                {status.validations.valueUnits.message}
              </p>
              <div className="mt-2 text-xs">
                Componentes: {status.validations.valueUnits.components}
              </div>
            </div>

            {/* TTFV */}
            <div
              className={`p-4 rounded-lg border ${
                status.validations.ttfv.valid
                  ? 'bg-green-50 border-green-200'
                  : 'bg-yellow-50 border-yellow-200'
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">
                  {status.validations.ttfv.valid ? '✅' : '⚠️'}
                </span>
                <span className="font-semibold">TTFV &lt; 10 Minutos</span>
              </div>
              <p className="text-sm text-muted-foreground">
                {status.validations.ttfv.message}
              </p>
              <div className="mt-2 text-xs">
                Tiempo estimado: {status.validations.ttfv.estimatedMinutes} minutos
              </div>
            </div>

            {/* RAG Context */}
            <div
              className={`p-4 rounded-lg border ${
                status.validations.ragContext.valid
                  ? 'bg-green-50 border-green-200'
                  : 'bg-red-50 border-red-200'
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">
                  {status.validations.ragContext.valid ? '✅' : '❌'}
                </span>
                <span className="font-semibold">RAG Context</span>
              </div>
              <p className="text-sm text-muted-foreground">
                {status.validations.ragContext.message}
              </p>
              <div className="mt-2 text-xs">
                Componentes: {status.validations.ragContext.components}
              </div>
            </div>

            {/* Operador Proactivo */}
            <div
              className={`p-4 rounded-lg border ${
                status.validations.proactiveOperator.valid
                  ? 'bg-green-50 border-green-200'
                  : 'bg-red-50 border-red-200'
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">
                  {status.validations.proactiveOperator.valid ? '✅' : '❌'}
                </span>
                <span className="font-semibold">Operador Proactivo</span>
              </div>
              <p className="text-sm text-muted-foreground">
                {status.validations.proactiveOperator.message}
              </p>
              <div className="mt-2 text-xs">
                Componentes: {status.validations.proactiveOperator.components}
              </div>
            </div>

            {/* Componentes Estratégicos */}
            <div
              className={`p-4 rounded-lg border ${
                status.validations.strategicComponents.valid
                  ? 'bg-green-50 border-green-200'
                  : 'bg-yellow-50 border-yellow-200'
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">
                  {status.validations.strategicComponents.valid ? '✅' : '⚠️'}
                </span>
                <span className="font-semibold">Componentes Estratégicos (Los 5 Críticos)</span>
              </div>
              <p className="text-sm text-muted-foreground">
                {status.validations.strategicComponents.message}
              </p>
              <div className="mt-2 space-y-1 text-xs">
                <div className="flex items-center gap-2">
                  {status.validations.strategicComponents.components.explorationMilestone ? (
                    <span className="text-green-600">✅</span>
                  ) : (
                    <span className="text-red-600">❌</span>
                  )}
                  <span>Exploration Milestone (Filtro de Calidad)</span>
                </div>
                <div className="flex items-center gap-2">
                  {status.validations.strategicComponents.components.contentSystem ? (
                    <span className="text-green-600">✅</span>
                  ) : (
                    <span className="text-red-600">❌</span>
                  )}
                  <span>Content System (Motor de Distribución)</span>
                </div>
                <div className="flex items-center gap-2">
                  {status.validations.strategicComponents.components.dfeMonitor ? (
                    <span className="text-green-600">✅</span>
                  ) : (
                    <span className="text-red-600">❌</span>
                  )}
                  <span>DFE Active Monitor (Escudo de Tranquilidad)</span>
                </div>
                <div className="flex items-center gap-2">
                  {status.validations.strategicComponents.components.teamRoles ? (
                    <span className="text-green-600">✅</span>
                  ) : (
                    <span className="text-red-600">❌</span>
                  )}
                  <span>Team Roles (Estructura de Escalamiento)</span>
                </div>
                <div className="flex items-center gap-2">
                  {status.validations.strategicComponents.components.outcomePricing ? (
                    <span className="text-green-600">✅</span>
                  ) : (
                    <span className="text-red-600">❌</span>
                  )}
                  <span>Outcome-Based Pricing (Service-as-a-Software)</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Capacidades del Sistema */}
      <Card>
        <CardHeader>
          <CardTitle>Capacidades del Sistema</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 md:grid-cols-2">
            <div className="flex items-center gap-2">
              {status.ready.canGenerateValueUnits ? (
                <span className="text-green-600">✅</span>
              ) : (
                <span className="text-red-600">❌</span>
              )}
              <span className="text-sm">Generar Unidades de Valor</span>
            </div>
            <div className="flex items-center gap-2">
              {status.ready.canPrioritizeLeads ? (
                <span className="text-green-600">✅</span>
              ) : (
                <span className="text-red-600">❌</span>
              )}
              <span className="text-sm">Priorizar Leads con Presupuesto</span>
            </div>
            <div className="flex items-center gap-2">
              {status.ready.canDiscardDeadLeads ? (
                <span className="text-green-600">✅</span>
              ) : (
                <span className="text-red-600">❌</span>
              )}
              <span className="text-sm">Descartar Leads Muertos</span>
            </div>
            <div className="flex items-center gap-2">
              {status.ready.fastTTFV ? (
                <span className="text-green-600">✅</span>
              ) : (
                <span className="text-red-600">❌</span>
              )}
              <span className="text-sm">TTFV &lt; 10 Minutos</span>
            </div>
            <div className="flex items-center gap-2">
              {status.ready.hasRealContext ? (
                <span className="text-green-600">✅</span>
              ) : (
                <span className="text-red-600">❌</span>
              )}
              <span className="text-sm">Contexto Real del Negocio</span>
            </div>
            <div className="flex items-center gap-2">
              {status.ready.isProactive ? (
                <span className="text-green-600">✅</span>
              ) : (
                <span className="text-red-600">❌</span>
              )}
              <span className="text-sm">Operador Proactivo</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Resumen Final */}
      {status.validations.allValid && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="text-green-900">
              ✅ Sistema Listo Para Facturar
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-green-800">
              Todas las validaciones críticas pasaron. ROGERS IA está operativo y listo
              para generar Unidades de Valor.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

