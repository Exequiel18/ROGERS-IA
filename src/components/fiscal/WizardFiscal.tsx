'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

// Tipo local (sin importar desde facturacion-assistant que usa server.ts)
interface FacturacionGuide {
  paso: number
  titulo: string
  descripcion: string
  accion: string
  url?: string
  completado: boolean
}

interface WizardFiscalProps {
  userId: string
  onComplete?: () => void
}

export function WizardFiscal({ userId, onComplete }: WizardFiscalProps) {
  const [pasoActual, setPasoActual] = useState(1)
  const [guia, setGuia] = useState<FacturacionGuide[]>([])
  const [loading, setLoading] = useState(false)
  
  // userId ya no se usa directamente (la API obtiene el user del token)
  // pero mantenemos el prop por compatibilidad

  const cargarGuia = async () => {
    setLoading(true)
    try {
      // Llamar a API route en lugar de importar función del servidor
      const response = await fetch('/api/fiscal/guide')
      
      if (!response.ok) {
        throw new Error('Error obteniendo guía de facturación')
      }
      
      const data = await response.json()
      
      if (data.success && data.guide) {
        setGuia(data.guide)
      } else {
        throw new Error(data.error || 'Error obteniendo guía')
      }
    } catch (error) {
      console.error('Error cargando guía:', error)
    } finally {
      setLoading(false)
    }
  }

  // Cargar guía al montar el componente
  useEffect(() => {
    cargarGuia()
  }, [userId])

  const pasoActualData = guia[pasoActual - 1]
  const totalPasos = guia.length
  const progreso = totalPasos > 0 ? (pasoActual / totalPasos) * 100 : 0

  const siguientePaso = () => {
    if (pasoActual < totalPasos) {
      setPasoActual(pasoActual + 1)
    } else {
      onComplete?.()
    }
  }

  const pasoAnterior = () => {
    if (pasoActual > 1) {
      setPasoActual(pasoActual - 1)
    }
  }

  const marcarCompletado = async (paso: number) => {
    try {
      // Actualizar en base de datos
      const response = await fetch('/api/compliance/dfe-tranquility', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          pasoCompletado: paso,
          datos: guia[paso - 1],
        }),
      })

      if (response.ok) {
        const nuevaGuia = [...guia]
        nuevaGuia[paso - 1] = { ...nuevaGuia[paso - 1], completado: true }
        setGuia(nuevaGuia)
      }
    } catch (error) {
      console.error('Error guardando progreso:', error)
      // Actualizar UI de todas formas
      const nuevaGuia = [...guia]
      nuevaGuia[paso - 1] = { ...nuevaGuia[paso - 1], completado: true }
      setGuia(nuevaGuia)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <div className="text-muted-foreground">Cargando guía de cumplimiento...</div>
        </CardContent>
      </Card>
    )
  }

  if (guia.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <p className="text-muted-foreground mb-4">
            No se pudo cargar la guía de cumplimiento.
          </p>
          <Button onClick={cargarGuia}>Reintentar</Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Header con progreso */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-2xl">
            Asistente de Cumplimiento Fiscal AFIP/ARCA
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-2">
            Guía paso a paso para cumplir con las normativas argentinas
          </p>
        </CardHeader>
        <CardContent>
          {/* Barra de progreso */}
          <div className="mb-4">
            <div className="flex justify-between text-sm mb-2">
              <span>Paso {pasoActual} de {totalPasos}</span>
              <span>{Math.round(progreso)}% completado</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-primary h-2 rounded-full transition-all duration-300"
                style={{ width: `${progreso}%` }}
              />
            </div>
          </div>

          {/* Lista de pasos */}
          <div className="space-y-2">
            {guia.map((paso, index) => (
              <div
                key={paso.paso}
                className={`flex items-center gap-3 p-2 rounded ${
                  index + 1 === pasoActual
                    ? 'bg-primary/10 border border-primary'
                    : ''
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                    paso.completado
                      ? 'bg-green-500 text-white'
                      : index + 1 === pasoActual
                      ? 'bg-primary text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {paso.completado ? '✓' : paso.paso}
                </div>
                <div className="flex-1">
                  <div className="font-medium">{paso.titulo}</div>
                  <div className="text-sm text-muted-foreground">
                    {paso.descripcion}
                  </div>
                </div>
                {paso.completado && (
                  <span className="text-green-600 text-sm">✓ Completado</span>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Paso actual detallado */}
      {pasoActualData && (
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">
              Paso {pasoActualData.paso}: {pasoActualData.titulo}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-muted-foreground mb-4">
                {pasoActualData.descripcion}
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="font-semibold mb-2">Acción requerida:</div>
              <div className="text-sm">{pasoActualData.accion}</div>
              {pasoActualData.url && (
                <Button
                  variant="outline"
                  className="mt-3"
                  onClick={() => window.open(pasoActualData.url, '_blank')}
                >
                  Abrir en AFIP
                </Button>
              )}
            </div>

            {!pasoActualData.completado && (
              <div className="flex gap-2">
                <Button
                  onClick={() => marcarCompletado(pasoActual)}
                  variant="outline"
                >
                  Marcar como Completado
                </Button>
              </div>
            )}

            {/* Navegación */}
            <div className="flex justify-between pt-4 border-t">
              <Button
                variant="outline"
                onClick={pasoAnterior}
                disabled={pasoActual === 1}
              >
                ← Anterior
              </Button>
              <Button onClick={siguientePaso}>
                {pasoActual === totalPasos ? 'Finalizar' : 'Siguiente →'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Información adicional */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-lg">Normativas Aplicables</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm">
            <li>
              <strong>RG 4290:</strong> Validación de CUIT y condición IVA
            </li>
            <li>
              <strong>RG 4291:</strong> Facturación electrónica obligatoria
            </li>
            <li>
              <strong>RG 4292:</strong> Actualización de domicilio fiscal
            </li>
            <li>
              <strong>RG 4280:</strong> Domicilio Fiscal Electrónico (DFE)
            </li>
          </ul>
          <p className="text-xs text-muted-foreground mt-4">
            Este asistente te guía paso a paso para cumplir con todas las
            normativas de AFIP/ARCA. Completa cada paso en orden para asegurar
            el cumplimiento total.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

