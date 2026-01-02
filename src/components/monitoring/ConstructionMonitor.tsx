'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface ConstructionReport {
  totalTasks: number
  completed: number
  errors: number
  bmadCompliant: number
  successRate: string
}

interface AgentResult {
  taskId: string
  agentRole: string
  status: 'idle' | 'working' | 'completed' | 'error'
  error?: string
  output?: unknown
  bmadCompliant?: boolean
}

export function ConstructionMonitor() {
  const [report, setReport] = useState<ConstructionReport | null>(null)
  const [results, setResults] = useState<AgentResult[]>([])
  const [isExecuting, setIsExecuting] = useState(false)
  const [isMonitoring, setIsMonitoring] = useState(false)

  const executeConstruction = async () => {
    setIsExecuting(true)
    try {
      const response = await fetch('/api/agents/construction', {
        method: 'POST',
      })

      if (!response.ok) {
        throw new Error('Error ejecutando construcción')
      }

      const data = await response.json()
      setReport(data.summary)
      setResults(data.results || [])
    } catch (error) {
      console.error('Error:', error)
      alert('Error ejecutando construcción')
    } finally {
      setIsExecuting(false)
    }
  }

  const checkStatus = async () => {
    try {
      const response = await fetch('/api/agents/construction')
      const data = await response.json()
      // Actualizar estado si hay cambios
    } catch (error) {
      console.error('Error verificando estado:', error)
    }
  }

  useEffect(() => {
    if (isMonitoring) {
      const interval = setInterval(checkStatus, 2000)
      return () => clearInterval(interval)
    }
  }, [isMonitoring])

  const completedCount = results.filter((r) => r.status === 'completed').length
  const errorCount = results.filter((r) => r.status === 'error').length
  const bmadCompliantCount = results.filter((r) => r.bmadCompliant).length

  return (
    <div className="space-y-6">
      {/* Controles */}
      <Card>
        <CardHeader>
          <CardTitle>Monitoreo de Construcción</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <Button
              onClick={executeConstruction}
              disabled={isExecuting}
              size="lg"
            >
              {isExecuting ? 'Ejecutando...' : '🚀 Ejecutar Construcción Completa'}
            </Button>
            <Button
              variant="outline"
              onClick={() => setIsMonitoring(!isMonitoring)}
            >
              {isMonitoring ? '⏸️ Pausar Monitoreo' : '▶️ Iniciar Monitoreo'}
            </Button>
            <Button variant="outline" onClick={checkStatus}>
              🔄 Actualizar Estado
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Reporte General */}
      {report && (
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Total Tareas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{report.totalTasks}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Completadas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {report.completed}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Errores</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {report.errors}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">BMAD Compliant</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {report.bmadCompliant}/{report.totalTasks}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tasa de Éxito */}
      {report && (
        <Card>
          <CardHeader>
            <CardTitle>Tasa de Éxito</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progreso</span>
                <span>{report.successRate}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-4">
                <div
                  className="bg-primary h-4 rounded-full transition-all"
                  style={{
                    width: report.successRate,
                  }}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Resultados Detallados */}
      {results.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Resultados Detallados</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {results.map((result) => (
                <div
                  key={result.taskId}
                  className={`p-3 rounded border ${
                    result.status === 'completed'
                      ? 'bg-green-50 border-green-200'
                      : result.status === 'error'
                      ? 'bg-red-50 border-red-200'
                      : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="font-medium">{result.taskId}</div>
                      <div className="text-sm text-muted-foreground">
                        {result.agentRole}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {result.status === 'completed' && (
                        <span className="text-green-600">✅</span>
                      )}
                      {result.status === 'error' && (
                        <span className="text-red-600">❌</span>
                      )}
                      {result.bmadCompliant && (
                        <span className="text-blue-600" title="BMAD Compliant">
                          📏
                        </span>
                      )}
                    </div>
                  </div>
                  {result.error && (
                    <div className="mt-2 text-sm text-red-600">
                      Error: {result.error}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Análisis por Agente */}
      {results.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Análisis por Agente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {['architect', 'developer', 'compliance', 'treasurer', 'marketing'].map(
                (role) => {
                  const roleResults = results.filter((r) => r.agentRole === role)
                  const completed = roleResults.filter(
                    (r) => r.status === 'completed'
                  ).length
                  const errors = roleResults.filter((r) => r.status === 'error').length

                  return (
                    <div key={role} className="flex items-center justify-between p-2 border rounded">
                      <span className="font-medium capitalize">{role}</span>
                      <div className="flex gap-4 text-sm">
                        <span className="text-green-600">✅ {completed}</span>
                        {errors > 0 && <span className="text-red-600">❌ {errors}</span>}
                        <span className="text-muted-foreground">
                          Total: {roleResults.length}
                        </span>
                      </div>
                    </div>
                  )
                }
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}














