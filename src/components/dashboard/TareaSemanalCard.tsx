'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface TareaSemanal {
  tarea_critica: string
  estado: string
  fecha_limite?: string
}

export function TareaSemanalCard() {
  const [tarea, setTarea] = useState<TareaSemanal | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/dashboard/tarea-semanal')
      .then(res => res.json())
      .then(data => {
        setTarea(data.tarea || null)
        setLoading(false)
      })
      .catch(() => {
        setTarea(null)
        setLoading(false)
      })
  }, [])

  return (
    <Card className="mobile-first:min-h-[120px]">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Tarea Semanal Crítica
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-sm">Cargando...</div>
        ) : tarea ? (
          <>
            <div className="text-sm font-semibold line-clamp-2">
              {tarea.tarea_critica}
            </div>
            <div className="mt-2 flex items-center gap-2">
              <span
                className={`text-xs px-2 py-1 rounded ${
                  tarea.estado === 'completada'
                    ? 'bg-green-100 text-green-800'
                    : tarea.estado === 'en_progreso'
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-yellow-100 text-yellow-800'
                }`}
              >
                {tarea.estado}
              </span>
            </div>
          </>
        ) : (
          <div className="text-sm text-muted-foreground">
            No hay tarea asignada
          </div>
        )}
      </CardContent>
    </Card>
  )
}







