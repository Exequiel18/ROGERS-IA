'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface BMADReport {
  total: number
  compliant: number
  warnings: number
  violations: number
  violationsList: Array<{
    filePath: string
    lineCount: number
    suggestedModules?: string[]
  }>
}

export function BMADReport() {
  const [report, setReport] = useState<BMADReport | null>(null)
  const [loading, setLoading] = useState(false)

  const fetchReport = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/monitoring/bmad-report')
      if (!response.ok) {
        throw new Error('Error obteniendo reporte')
      }
      const data = await response.json()
      setReport(data.report)
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReport()
  }, [])

  if (loading) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <div className="text-muted-foreground">Cargando reporte BMAD...</div>
        </CardContent>
      </Card>
    )
  }

  if (!report) {
    return null
  }

  const complianceRate = Math.round((report.compliant / report.total) * 100)

  return (
    <div className="space-y-6">
      {/* Resumen */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Archivos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{report.total}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Compliant</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {report.compliant}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Warnings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {report.warnings}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Violaciones</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {report.violations}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tasa de Cumplimiento */}
      <Card>
        <CardHeader>
          <CardTitle>Tasa de Cumplimiento BMAD</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Compliance Rate</span>
              <span className="font-semibold">{complianceRate}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div
                className={`h-4 rounded-full transition-all ${
                  complianceRate === 100
                    ? 'bg-green-500'
                    : complianceRate >= 90
                    ? 'bg-yellow-500'
                    : 'bg-red-500'
                }`}
                style={{ width: `${complianceRate}%` }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Violaciones */}
      {report.violations > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-red-600">⚠️ Violaciones BMAD</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {report.violationsList.map((violation) => (
                <div
                  key={violation.filePath}
                  className="p-4 border border-red-200 rounded-lg bg-red-50"
                >
                  <div className="font-medium text-red-900">
                    {violation.filePath}
                  </div>
                  <div className="text-sm text-red-700 mt-1">
                    {violation.lineCount} líneas (máximo: 500)
                  </div>
                  {violation.suggestedModules && (
                    <div className="mt-2">
                      <div className="text-sm font-medium text-red-900">
                        Módulos sugeridos:
                      </div>
                      <ul className="list-disc list-inside text-sm text-red-700 mt-1">
                        {violation.suggestedModules.map((module, idx) => (
                          <li key={idx}>{module}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Botón de Actualización */}
      <div className="flex justify-end">
        <Button onClick={fetchReport} variant="outline">
          🔄 Actualizar Reporte
        </Button>
      </div>
    </div>
  )
}














