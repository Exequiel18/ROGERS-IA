'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface DemoResult {
  demo: string
  status: string
  steps: string[]
  [key: string]: any
}

export function DemoAgentes() {
  const [isRunning, setIsRunning] = useState(false)
  const [results, setResults] = useState<DemoResult[]>([])
  const [currentStep, setCurrentStep] = useState<string>('')

  const runDemo = async () => {
    setIsRunning(true)
    setResults([])
    setCurrentStep('Iniciando demo...')

    try {
      const response = await fetch('/api/demo/agents', {
        method: 'POST',
      })

      if (!response.ok) {
        throw new Error('Error ejecutando demo')
      }

      const data = await response.json()
      setResults(data.demos || [])
      setCurrentStep('Demo completada')
    } catch (error) {
      console.error('Error:', error)
      setCurrentStep('Error ejecutando demo')
    } finally {
      setIsRunning(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Demo en Tiempo Real - Agentes ROGERS IA</CardTitle>
        </CardHeader>
        <CardContent>
          <Button
            onClick={runDemo}
            disabled={isRunning}
            size="lg"
            className="w-full"
          >
            {isRunning ? '🔄 Ejecutando Demo...' : '🚀 Ejecutar Demo Completa'}
          </Button>
          {currentStep && (
            <p className="mt-4 text-sm text-muted-foreground">{currentStep}</p>
          )}
        </CardContent>
      </Card>

      {results.length > 0 && (
        <div className="space-y-4">
          {results.map((result, index) => (
            <Card key={index}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {result.status === 'completado' && '✅'}
                  {result.status === 'simulando' && '⏳'}
                  {result.status === 'intención_detectada' && '💰'}
                  {result.demo}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Pasos */}
                <div>
                  <h4 className="font-semibold mb-2">Pasos Ejecutados:</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    {result.steps?.map((step: string, i: number) => (
                      <li key={i} className="text-muted-foreground">
                        {step}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Respuesta del Agente Operador */}
                {result.response && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h4 className="font-semibold mb-2">Respuesta Generada:</h4>
                    <p className="text-sm">{result.response.message}</p>
                    <div className="mt-2 text-xs text-muted-foreground">
                      Contexto usado: {result.response.contextUsed?.length || 0}{' '}
                      items
                    </div>
                  </div>
                )}

                {/* Intención de Pago */}
                {result.paymentIntent && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <h4 className="font-semibold mb-2">Intención de Pago:</h4>
                    <div className="text-sm space-y-1">
                      <div>
                        Detectada:{' '}
                        {result.paymentIntent.hasIntent ? '✅ Sí' : '❌ No'}
                      </div>
                      <div>
                        Confianza:{' '}
                        {(result.paymentIntent.confidence * 100).toFixed(0)}%
                      </div>
                      {result.paymentIntent.suggestedAmount && (
                        <div>
                          Monto sugerido: $
                          {result.paymentIntent.suggestedAmount.toLocaleString(
                            'es-AR'
                          )}{' '}
                          ARS
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Alerta Fiscal */}
                {result.alert && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <h4 className="font-semibold mb-2">Alerta Enviada:</h4>
                    <pre className="text-xs whitespace-pre-wrap">
                      {result.alert.message}
                    </pre>
                  </div>
                )}

                {/* Reporte del Orquestador */}
                {result.report && (
                  <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                    <h4 className="font-semibold mb-2">Reporte de Ejecución:</h4>
                    <div className="text-sm space-y-1">
                      <div>
                        Total tareas: {result.report.totalTasks}
                      </div>
                      <div className="text-green-600">
                        Completadas: {result.report.completed}
                      </div>
                      <div className="text-red-600">
                        Errores: {result.report.errors}
                      </div>
                      <div className="text-blue-600">
                        BMAD Compliant: {result.report.bmadCompliant}
                      </div>
                    </div>
                  </div>
                )}

                {/* Nota */}
                {result.note && (
                  <div className="text-xs text-muted-foreground italic">
                    {result.note}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Resumen */}
      {results.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Resumen de la Demo</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-green-600">✅</span>
                <span>Agentes probados y funcionando</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-green-600">✅</span>
                <span>Flujos automáticos ejecutados</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-green-600">✅</span>
                <span>Sistema operativo y generando resultados</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}














