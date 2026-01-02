/**
 * Componente para mostrar resumen de interrupciones bloqueadas
 * Reduce ansiedad por desconexión mostrando lo que no se perdió
 */

'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useEffect, useState } from 'react'

interface InterrupcionDetalle {
  id: string
  tipo: string
  contenido: string
  prioridad: string
  recibido_at: string
}

interface InterrupcionesData {
  total_bloqueadas: number
  por_tipo: Record<string, number>
  resumen_detallado: InterrupcionDetalle[]
  ultima_interrupcion: {
    tipo: string
    recibido_at: string
  } | null
}

export function InterrupcionesResumen() {
  const [data, setData] = useState<InterrupcionesData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/api/dashboard/interrupciones')
        const result = await response.json()

        if (result.success) {
          setData({
            total_bloqueadas: result.total_bloqueadas || 0,
            por_tipo: result.por_tipo || {},
            resumen_detallado: result.resumen_detallado || [],
            ultima_interrupcion: result.ultima_interrupcion || null,
          })
        }
      } catch (error) {
        console.error('Error obteniendo interrupciones:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
    const interval = setInterval(fetchData, 30000) // Actualizar cada 30 segundos
    return () => clearInterval(interval)
  }, [])

  if (loading || !data) {
    return null
  }

  if (data.total_bloqueadas === 0) {
    return (
      <Card className="bg-[#121212] border-gray-800">
        <CardHeader>
          <CardTitle className="text-white text-lg">
            🛡️ Muro de Hierro Activo
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-400 text-sm">
            No hay interrupciones bloqueadas. Estás enfocado al 100%.
          </p>
        </CardContent>
      </Card>
    )
  }

  const getTipoIcon = (tipo: string) => {
    switch (tipo) {
      case 'whatsapp':
        return '💬'
      case 'email':
        return '📧'
      case 'notificacion':
        return '🔔'
      case 'recordatorio':
        return '⏰'
      default:
        return '📱'
    }
  }

  const getPrioridadColor = (prioridad: string) => {
    switch (prioridad) {
      case 'critica':
        return 'text-red-400'
      case 'alta':
        return 'text-orange-400'
      case 'normal':
        return 'text-yellow-400'
      case 'baja':
        return 'text-gray-400'
      default:
        return 'text-gray-400'
    }
  }

  return (
    <Card className="bg-[#121212] border-gray-800">
      <CardHeader>
        <CardTitle className="text-white text-lg">
          🛡️ Interrupciones Bloqueadas ({data.total_bloqueadas})
        </CardTitle>
        <p className="text-sm text-gray-400 mt-1">
          Estas notificaciones esperaron para no interrumpir tu foco
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Resumen por tipo */}
        {Object.keys(data.por_tipo).length > 0 && (
          <div className="flex flex-wrap gap-2">
            {Object.entries(data.por_tipo).map(([tipo, cantidad]) => (
              <div
                key={tipo}
                className="px-3 py-2 bg-gray-800 rounded-lg flex items-center space-x-2"
              >
                <span>{getTipoIcon(tipo)}</span>
                <span className="text-white text-sm capitalize">{tipo}</span>
                <span className="text-gray-400 text-sm">({cantidad})</span>
              </div>
            ))}
          </div>
        )}

        {/* Últimas interrupciones (resumen) */}
        {data.resumen_detallado.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-gray-300">
              Últimas interrupciones bloqueadas:
            </h4>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {data.resumen_detallado.slice(0, 5).map((interrupcion) => (
                <div
                  key={interrupcion.id}
                  className="p-3 bg-gray-800 rounded-lg border border-gray-700"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-2 flex-1">
                      <span className="text-lg">
                        {getTipoIcon(interrupcion.tipo)}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm truncate">
                          {interrupcion.contenido}
                        </p>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className={`text-xs ${getPrioridadColor(interrupcion.prioridad)}`}>
                            {interrupcion.prioridad}
                          </span>
                          <span className="text-xs text-gray-500">
                            {new Date(interrupcion.recibido_at).toLocaleTimeString('es-AR', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="pt-2 border-t border-gray-800">
          <p className="text-xs text-gray-500">
            💡 Estas interrupciones están guardadas y las podrás revisar al finalizar tu Focus Sprint.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}








