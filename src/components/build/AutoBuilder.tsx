'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface BuildPhase {
  name: string
  description: string
  status?: 'pending' | 'building' | 'completed' | 'error'
}

export function AutoBuilder() {
  const [isBuilding, setIsBuilding] = useState(false)
  const [phases, setPhases] = useState<BuildPhase[]>([
    {
      name: 'Fase 1: Infraestructura Base',
      description: 'Validar estructura, conectar Supabase, verificar RAG',
      status: 'pending',
    },
    {
      name: 'Fase 2: Features Críticas',
      description: 'Dashboard, API Routes, Sistema de Scoring',
      status: 'pending',
    },
    {
      name: 'Fase 3: Integraciones Operativas',
      description: 'WhatsApp, Mercado Pago, Compliance',
      status: 'pending',
    },
    {
      name: 'Fase 4: Orquestación n8n',
      description: 'Configurar workflows y triggers',
      status: 'pending',
    },
    {
      name: 'Fase 5: Validación Final',
      description: 'Validar BMAD, generar reportes, verificar integraciones',
      status: 'pending',
    },
  ])
  const [buildResult, setBuildResult] = useState<any>(null)
  const [currentPhase, setCurrentPhase] = useState<string>('')

  const startBuild = async () => {
    setIsBuilding(true)
    setCurrentPhase('Iniciando construcción autónoma...')
    setPhases((prev) =>
      prev.map((p) => ({ ...p, status: 'pending' as const }))
    )

    try {
      const response = await fetch('/api/build/complete', {
        method: 'POST',
      })

      if (!response.ok) {
        throw new Error('Error ejecutando construcción')
      }

      const data = await response.json()
      setBuildResult(data)

      // Actualizar estados de fases
      if (data.buildResult?.phases) {
        setPhases((prev) =>
          prev.map((phase, index) => {
            const phaseResult = data.buildResult.phases[index]
            const phaseResults = data.buildResult.results.filter((r: any) =>
              r.taskId.startsWith(`build-${index + 1}`)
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

      setCurrentPhase('Construcción completada')
    } catch (error) {
      console.error('Error:', error)
      setCurrentPhase('Error en construcción')
    } finally {
      setIsBuilding(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Constructor Autónomo - ROGERS IA</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">
            Los agentes construirán ROGERS IA de principio a fin de forma
            autónoma
          </p>
          <Button onClick={startBuild} disabled={isBuilding} size="lg" className="w-full">
            {isBuilding ? '🏗️ Construyendo...' : '🚀 Iniciar Construcción Completa'}
          </Button>
          {currentPhase && (
            <p className="mt-4 text-sm text-muted-foreground">{currentPhase}</p>
          )}
        </CardContent>
      </Card>

      {/* Fases de Construcción */}
      <div className="space-y-4">
        {phases.map((phase, index) => (
          <Card
            key={index}
            className={
              phase.status === 'completed'
                ? 'border-green-200 bg-green-50'
                : phase.status === 'error'
                ? 'border-red-200 bg-red-50'
                : phase.status === 'building'
                ? 'border-blue-200 bg-blue-50'
                : ''
            }
          >
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                {phase.status === 'completed' && '✅'}
                {phase.status === 'building' && '🔄'}
                {phase.status === 'error' && '❌'}
                {phase.status === 'pending' && '⏳'}
                {phase.name}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                {phase.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Resultados */}
      {buildResult && (
        <Card>
          <CardHeader>
            <CardTitle>Reporte de Construcción</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-4">
              <div>
                <div className="text-2xl font-bold">
                  {buildResult.summary?.totalPhases || 0}
                </div>
                <div className="text-sm text-muted-foreground">Fases</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {buildResult.summary?.completed || 0}
                </div>
                <div className="text-sm text-muted-foreground">Completadas</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-red-600">
                  {buildResult.summary?.errors || 0}
                </div>
                <div className="text-sm text-muted-foreground">Errores</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-600">
                  {buildResult.summary?.successRate || '0%'}
                </div>
                <div className="text-sm text-muted-foreground">Tasa de Éxito</div>
              </div>
            </div>

            {buildResult.summary?.bmadCompliant !== undefined && (
              <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="font-semibold mb-2">BMAD Compliance</div>
                <div className="text-sm">
                  {buildResult.summary.bmadCompliant} archivos cumplen con BMAD
                  (máximo 500 líneas)
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}














