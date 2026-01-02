'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface N8NConfig {
  apiUrl: string
  apiKey: string
}

interface ConnectionStatus {
  connected: boolean
  message: string
  workflows?: number
}

export function N8NConfig() {
  const [config, setConfig] = useState<N8NConfig>({
    apiUrl: '',
    apiKey: '',
  })
  const [status, setStatus] = useState<ConnectionStatus | null>(null)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  const testConnection = async () => {
    setLoading(true)
    setStatus(null)

    try {
      const response = await fetch('/api/n8n/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      })

      const data = await response.json()
      setStatus({
        connected: data.success,
        message: data.message,
        workflows: data.workflows,
      })
    } catch (error) {
      setStatus({
        connected: false,
        message: 'Error al conectar con n8n',
      })
    } finally {
      setLoading(false)
    }
  }

  const saveConfig = async () => {
    setSaving(true)

    try {
      const response = await fetch('/api/n8n/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      })

      const data = await response.json()
      if (data.success) {
        alert('Configuración guardada correctamente')
      } else {
        alert('Error al guardar configuración')
      }
    } catch (error) {
      alert('Error al guardar configuración')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Configuración de n8n</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              URL de API de n8n
            </label>
            <input
              type="text"
              value={config.apiUrl}
              onChange={(e) => setConfig({ ...config, apiUrl: e.target.value })}
              placeholder="http://localhost:5678 o https://tu-n8n.com"
              className="w-full px-3 py-2 border rounded-md"
            />
            <p className="text-xs text-muted-foreground mt-1">
              URL base de tu instancia de n8n
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              API Key de n8n
            </label>
            <input
              type="password"
              value={config.apiKey}
              onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
              placeholder="Tu API Key de n8n"
              className="w-full px-3 py-2 border rounded-md"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Opcional: API Key para autenticación (si está configurada)
            </p>
          </div>

          <div className="flex gap-2">
            <Button onClick={testConnection} disabled={loading || !config.apiUrl}>
              {loading ? 'Probando...' : '🔍 Probar Conexión'}
            </Button>
            <Button onClick={saveConfig} disabled={saving} variant="outline">
              {saving ? 'Guardando...' : '💾 Guardar Configuración'}
            </Button>
          </div>

          {status && (
            <div
              className={`p-4 rounded-lg border ${
                status.connected
                  ? 'bg-green-50 border-green-200'
                  : 'bg-red-50 border-red-200'
              }`}
            >
              <div className="flex items-center gap-2">
                {status.connected ? (
                  <span className="text-green-600">✅</span>
                ) : (
                  <span className="text-red-600">❌</span>
                )}
                <span className="font-semibold">
                  {status.connected ? 'Conectado' : 'Error de Conexión'}
                </span>
              </div>
              <p className="text-sm mt-2">{status.message}</p>
              {status.workflows !== undefined && (
                <p className="text-xs mt-1">
                  Workflows encontrados: {status.workflows}
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Información de Conexión</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <div>
              <strong>Endpoint de Webhook:</strong>
              <code className="ml-2 px-2 py-1 bg-gray-100 rounded">
                {typeof window !== 'undefined'
                  ? `${window.location.origin}/api/webhooks/n8n`
                  : '/api/webhooks/n8n'}
              </code>
            </div>
            <div>
              <strong>Método:</strong> <code>POST</code>
            </div>
            <div>
              <strong>Formato esperado:</strong>
              <pre className="mt-2 p-2 bg-gray-100 rounded text-xs overflow-x-auto">
                {JSON.stringify(
                  {
                    triggerType: 'whatsapp | cron | payment | compliance',
                    data: {
                      // Datos específicos del trigger
                    },
                  },
                  null,
                  2
                )}
              </pre>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Workflows Predefinidos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <div>
              <strong>whatsapp-message-received</strong>
              <p className="text-muted-foreground">
                Procesa mensajes de WhatsApp y responde usando RAG
              </p>
            </div>
            <div>
              <strong>weekly-roi-report</strong>
              <p className="text-muted-foreground">
                Genera reporte de ROI semanal (Lunes 9 AM)
              </p>
            </div>
            <div>
              <strong>kill-criteria-daily</strong>
              <p className="text-muted-foreground">
                Valida Kill Criteria y descarta leads muertos (Diario)
              </p>
            </div>
            <div>
              <strong>dfe-weekly-check</strong>
              <p className="text-muted-foreground">
                Verifica DFE y envía alertas (Lunes 10 AM)
              </p>
            </div>
            <div>
              <strong>payment-intent-detected</strong>
              <p className="text-muted-foreground">
                Genera link de pago cuando se detecta intención
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}














