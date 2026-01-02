'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface DeploymentPhase {
  name: string
  priority: string
  requiresAPIs: boolean
  status?: 'pending' | 'running' | 'completed' | 'error'
}

export function DeploymentExecutor() {
  const [isDeploying, setIsDeploying] = useState(false)
  const [phases, setPhases] = useState<DeploymentPhase[]>([
    {
      name: 'Fase 1: Validación y Verificación Interna',
      priority: 'high',
      requiresAPIs: false,
      status: 'pending',
    },
    {
      name: 'Fase 2: Verificación de Componentes y UI',
      priority: 'high',
      requiresAPIs: false,
      status: 'pending',
    },
    {
      name: 'Fase 3: Verificación de Servicios Internos',
      priority: 'high',
      requiresAPIs: false,
      status: 'pending',
    },
    {
      name: 'Fase 4: Verificación de API Routes',
      priority: 'high',
      requiresAPIs: false,
      status: 'pending',
    },
    {
      name: 'Fase 5: Verificación de Agentes',
      priority: 'high',
      requiresAPIs: false,
      status: 'pending',
    },
    {
      name: 'Fase 6: Validaciones Críticas (Facturación y Escala)',
      priority: 'high',
      requiresAPIs: false,
      status: 'pending',
    },
    {
      name: 'Fase 7: Generación de Reportes',
      priority: 'medium',
      requiresAPIs: false,
      status: 'pending',
    },
    {
      name: 'Fase 8: Verificación de Integraciones (APIs)',
      priority: 'low',
      requiresAPIs: true,
      status: 'pending',
    },
  ])
  const [deploymentResult, setDeploymentResult] = useState<any>(null)
  const [currentPhase, setCurrentPhase] = useState<string>('')

  const startDeployment = async () => {
    setIsDeploying(true)
    setCurrentPhase('Iniciando despliegue completo...')
    setPhases((prev) =>
      prev.map((p) => ({ ...p, status: 'pending' as const }))
    )

    try {
      const response = await fetch('/api/deploy/complete', {
        method: 'POST',
      })

      if (!response.ok) {
        throw new Error('Error ejecutando despliegue')
      }

      const data = await response.json()
      setDeploymentResult(data)

      // Actualizar estados de fases
      if (data.deploymentResult?.phases) {
        setPhases((prev) =>
          prev.map((phase, index) => {
            const phaseResult = data.deploymentResult.phases[index]
            const phaseResults = data.deploymentResult.results.filter((r: any) =>
              r.taskId.startsWith(`deploy-${index + 1}`)
            )
            const completed = phaseResults.filter(
              (r: any) => r.status === 'completed'
            ).length

            return {
              ...phase,
              status:
                completed === phaseResults.length
                  ? 'completed'
                  : phaseResults.some((r: any) => r.status === 'error')
                  ? 'error'
                  : 'completed',
            }
          })
        )
      }

      setCurrentPhase('Despliegue completado')
    } catch (error) {
      console.error('Error:', error)
      setCurrentPhase('Error en despliegue')
    } finally {
      setIsDeploying(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Despliegue Completo - ROGERS IA</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">
            Los agentes ejecutarán todo lo planificado. Prioriza tareas sin APIs,
            deja integraciones para el final.
          </p>
          <Button
            onClick={startDeployment}
            disabled={isDeploying}
            size="lg"
            className="w-full"
          >
            {isDeploying ? '🚀 Desplegando...' : '🚀 Iniciar Despliegue Completo'}
          </Button>
          {currentPhase && (
            <p className="mt-4 text-sm text-muted-foreground">{currentPhase}</p>
          )}
        </CardContent>
      </Card>

      {/* Fases de Despliegue */}
      <div className="space-y-4">
        {phases.map((phase, index) => (
          <Card
            key={index}
            className={
              phase.status === 'completed'
                ? 'border-green-200 bg-green-50'
                : phase.status === 'error'
                ? 'border-red-200 bg-red-50'
                : phase.status === 'running'
                ? 'border-blue-200 bg-blue-50'
                : phase.requiresAPIs
                ? 'border-yellow-200 bg-yellow-50'
                : ''
            }
          >
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                {phase.status === 'completed' && '✅'}
                {phase.status === 'running' && '🔄'}
                {phase.status === 'error' && '❌'}
                {phase.status === 'pending' && phase.requiresAPIs && '⏳'}
                {phase.status === 'pending' && !phase.requiresAPIs && '⏳'}
                {phase.name}
                {phase.requiresAPIs && (
                  <span className="text-xs text-yellow-600 ml-2">
                    (Requiere APIs)
                  </span>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4 text-sm">
                <span className="text-muted-foreground">
                  Prioridad: {phase.priority}
                </span>
                <span className="text-muted-foreground">
                  APIs: {phase.requiresAPIs ? 'Sí' : 'No'}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Resultados */}
      {deploymentResult && (
        <Card>
          <CardHeader>
            <CardTitle>Reporte de Despliegue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-4">
              <div>
                <div className="text-2xl font-bold">
                  {deploymentResult.summary?.totalPhases || 0}
                </div>
                <div className="text-sm text-muted-foreground">Fases</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {deploymentResult.summary?.completed || 0}
                </div>
                <div className="text-sm text-muted-foreground">Completadas</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-red-600">
                  {deploymentResult.summary?.errors || 0}
                </div>
                <div className="text-sm text-muted-foreground">Errores</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-yellow-600">
                  {deploymentResult.summary?.apisPending || 0}
                </div>
                <div className="text-sm text-muted-foreground">APIs Pendientes</div>
              </div>
            </div>

            {deploymentResult.summary?.bmadCompliant !== undefined && (
              <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="font-semibold mb-2">BMAD Compliance</div>
                <div className="text-sm">
                  {deploymentResult.summary.bmadCompliant} archivos cumplen con BMAD
                </div>
              </div>
            )}

            {deploymentResult.summary?.apisPending > 0 && (
              <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="font-semibold mb-2">⚠️ APIs Pendientes</div>
                <div className="text-sm">
                  {deploymentResult.summary.apisPending} fases requieren
                  configuración de APIs externas. Estas se ejecutarán al final.
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

