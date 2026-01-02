'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

interface ToolApprovalRequest {
  id: string
  tool: string
  params: Record<string, unknown>
  message: string
  requestedAt: string
}

interface ToolApprovalDialogProps {
  userId: string
  onApprovalResponse?: (approved: boolean, requestId: string) => void
}

/**
 * Componente de Aprobación de Herramientas
 * Muestra solicitudes pendientes y permite aprobar/denegar
 */
export function ToolApprovalDialog({ userId, onApprovalResponse }: ToolApprovalDialogProps) {
  const [requests, setRequests] = useState<ToolApprovalRequest[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    // Cargar solicitudes pendientes
    loadPendingRequests()
    
    // Polling cada 5 segundos para nuevas solicitudes
    const interval = setInterval(loadPendingRequests, 5000)
    return () => clearInterval(interval)
  }, [userId])

  const loadPendingRequests = async () => {
    try {
      const response = await fetch(`/api/agents/approval?userId=${userId}`)
      const data = await response.json()
      
      if (data.success) {
        const pending = data.requests
          .filter((r: any) => !r.metadata?.responded_at)
          .map((r: any) => ({
            id: r.id,
            tool: r.metadata?.tool || '',
            params: r.metadata?.params || {},
            message: r.metadata?.message || '¿Autorizás esta acción?',
            requestedAt: r.created_at,
          }))
        
        setRequests(pending)
      }
    } catch (error) {
      console.error('Error cargando solicitudes:', error)
    }
  }

  const handleApproval = async (requestId: string, approved: boolean) => {
    setLoading(true)
    try {
      const request = requests.find((r) => r.id === requestId)
      if (!request) return

      const response = await fetch('/api/agents/approval', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          approvalId: requestId,
          approved,
          tool: request.tool,
          params: request.params,
        }),
      })

      const data = await response.json()
      
      if (data.success) {
        // Remover solicitud de la lista
        setRequests((prev) => prev.filter((r) => r.id !== requestId))
        
        if (onApprovalResponse) {
          onApprovalResponse(approved, requestId)
        }
      }
    } catch (error) {
      console.error('Error procesando aprobación:', error)
    } finally {
      setLoading(false)
    }
  }

  if (requests.length === 0) {
    return null
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 space-y-2">
      {requests.map((request) => (
        <Card key={request.id} className="p-4 w-96 shadow-lg">
          <div className="space-y-3">
            <div>
              <h3 className="font-semibold text-sm">⚠️ Solicitud de Aprobación</h3>
              <p className="text-sm text-gray-600 mt-1">{request.message}</p>
            </div>
            
            <div className="text-xs text-gray-500">
              <p><strong>Herramienta:</strong> {request.tool}</p>
              {Object.keys(request.params).length > 0 && (
                <div className="mt-1">
                  <strong>Parámetros:</strong>
                  <pre className="mt-1 text-xs bg-gray-100 p-2 rounded overflow-auto">
                    {JSON.stringify(request.params, null, 2)}
                  </pre>
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <Button
                onClick={() => handleApproval(request.id, true)}
                disabled={loading}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                ✅ Aprobar
              </Button>
              <Button
                onClick={() => handleApproval(request.id, false)}
                disabled={loading}
                variant="destructive"
                className="flex-1"
              >
                ❌ Denegar
              </Button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  )
}













