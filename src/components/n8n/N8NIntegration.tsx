'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface DiscoveredInstance {
  found: boolean
  url?: string
  workflows?: number
}

export function N8NIntegration() {
  const [discovering, setDiscovering] = useState(false)
  const [instances, setInstances] = useState<DiscoveredInstance[]>([])
  const [selectedInstance, setSelectedInstance] = useState<string>('')
  const [connecting, setConnecting] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState<{
    success: boolean
    message: string
  } | null>(null)

  const discoverInstances = async () => {
    setDiscovering(true)
    setInstances([])

    try {
      const response = await fetch('/api/n8n/discover', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      if (data.success && data.instances) {
        setInstances(data.instances)
      } else {
        setInstances([])
      }
    } catch (error) {
      console.error('Error descubriendo instancias:', error)
      setInstances([])
    } finally {
      setDiscovering(false)
    }
  }

  const connectInstance = async (url: string) => {
    setConnecting(true)
    setConnectionStatus(null)

    try {
      const response = await fetch('/api/n8n/integrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      })

      const data = await response.json()
      setConnectionStatus({
        success: data.success,
        message: data.message,
      })

      if (data.success) {
        // Guardar configuración automáticamente
        await fetch('/api/n8n/config', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ apiUrl: url }),
        })
      }
    } catch (error) {
      setConnectionStatus({
        success: false,
        message: 'Error al conectar',
      })
    } finally {
      setConnecting(false)
    }
  }

  useEffect(() => {
    // Auto-descubrir al cargar (solo una vez)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Integración Automática con n8n</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm text-muted-foreground mb-4">
              El sistema puede descubrir automáticamente instancias de n8n en
              tu red local y configurar la integración sin necesidad de ingresar
              URLs manualmente.
            </p>

            <Button onClick={discoverInstances} disabled={discovering}>
              {discovering ? '🔍 Descubriendo...' : '🔍 Descubrir Instancias'}
            </Button>
          </div>

          {instances.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-semibold">Instancias Encontradas:</h3>
              {instances.map((instance, index) => (
                <div
                  key={index}
                  className="p-4 border rounded-lg flex items-center justify-between"
                >
                  <div>
                    <div className="font-medium">{instance.url}</div>
                    {instance.workflows !== undefined && (
                      <div className="text-sm text-muted-foreground">
                        {instance.workflows} workflows encontrados
                      </div>
                    )}
                  </div>
                  <Button
                    onClick={() => connectInstance(instance.url!)}
                    disabled={connecting}
                    variant="outline"
                  >
                    {connecting ? 'Conectando...' : 'Conectar'}
                  </Button>
                </div>
              ))}
            </div>
          )}

          {instances.length === 0 && !discovering && (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">
                No se encontraron instancias de n8n. Asegúrate de que n8n esté
                corriendo y accesible en tu red local.
              </p>
            </div>
          )}

          {connectionStatus && (
            <div
              className={`p-4 rounded-lg border ${
                connectionStatus.success
                  ? 'bg-green-50 border-green-200'
                  : 'bg-red-50 border-red-200'
              }`}
            >
              <div className="flex items-center gap-2">
                {connectionStatus.success ? (
                  <span className="text-green-600">✅</span>
                ) : (
                  <span className="text-red-600">❌</span>
                )}
                <span className="font-semibold">
                  {connectionStatus.success ? 'Conectado' : 'Error'}
                </span>
              </div>
              <p className="text-sm mt-2">{connectionStatus.message}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Configuración Manual</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Si prefieres configurar manualmente o tu instancia de n8n no está
            en la red local, puedes usar la{' '}
            <a
              href="/dashboard/configuracion/n8n"
              className="text-blue-600 hover:underline"
            >
              configuración manual
            </a>
            .
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

