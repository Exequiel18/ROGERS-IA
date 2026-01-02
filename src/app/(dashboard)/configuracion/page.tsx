'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface ConfigStatus {
  supabase: boolean
  mercadopago: boolean
  n8n: boolean
  whatsapp: boolean
  openai: boolean
  afip: boolean
  allConfigured: boolean
  configuredCount: number
  totalCount: number
  percentage: number
  missing: string[]
}

export default function ConfiguracionPage() {
  const [config, setConfig] = useState<ConfigStatus | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const response = await fetch('/api/system/config-status')
        if (response.ok) {
          const data = await response.json()
          setConfig(data)
        }
      } catch (error) {
        console.error('Error obteniendo configuración:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchConfig()
  }, [])

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">Cargando configuración...</div>
      </div>
    )
  }

  if (!config) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center text-red-600">
          Error al obtener configuración
        </div>
      </div>
    )
  }

  const configItems = [
    {
      key: 'supabase',
      name: 'Supabase',
      description: 'Base de datos, autenticación y almacenamiento vectorial',
      required: true,
      envVars: [
        'NEXT_PUBLIC_SUPABASE_URL',
        'NEXT_PUBLIC_SUPABASE_ANON_KEY',
      ],
    },
    {
      key: 'mercadopago',
      name: 'Mercado Pago',
      description: 'Generación de links de pago y procesamiento de pagos',
      required: false,
      envVars: ['MERCADOPAGO_ACCESS_TOKEN', 'MERCADOPAGO_PUBLIC_KEY'],
    },
    {
      key: 'n8n',
      name: 'n8n',
      description: 'Orquestación de workflows y automatizaciones',
      required: false,
      envVars: ['N8N_API_URL', 'N8N_API_KEY'],
    },
    {
      key: 'whatsapp',
      name: 'WhatsApp Business',
      description: 'Comunicación con clientes y handoff humano',
      required: false,
      envVars: [
        'WHATSAPP_ACCESS_TOKEN',
        'WHATSAPP_PHONE_NUMBER_ID',
        'WHATSAPP_BUSINESS_ACCOUNT_ID',
      ],
    },
    {
      key: 'openai',
      name: 'OpenAI',
      description: 'IA avanzada, embeddings y contexto inteligente',
      required: false,
      envVars: ['OPENAI_API_KEY'],
    },
    {
      key: 'afip',
      name: 'AFIP/ARCA',
      description: 'Cumplimiento fiscal argentino (RG 4290/91)',
      required: false,
      envVars: ['AFIP_CUIT', 'AFIP_CERT_PATH', 'AFIP_KEY_PATH'],
    },
  ]

  return (
    <div className="container mx-auto px-4 py-8 bg-[#121212] min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Configuración del Sistema</h1>
        <p className="text-gray-400 mt-2">
          Estado de las integraciones y variables de entorno
        </p>
      </div>

      {/* Resumen General */}
      <Card className="mb-6 bg-[#1a1a1a] border-gray-800">
        <CardHeader>
          <CardTitle className="text-white">
            Estado General: {config.percentage}% Configurado
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-gray-300">Configuraciones completas:</span>
              <span className="font-semibold text-white">
                {config.configuredCount}/{config.totalCount}
              </span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div
                className={`h-2 rounded-full ${
                  config.percentage === 100
                    ? 'bg-green-600'
                    : config.percentage >= 50
                      ? 'bg-yellow-600'
                      : 'bg-red-600'
                }`}
                style={{ width: `${config.percentage}%` }}
              />
            </div>
            {config.allConfigured ? (
              <p className="text-green-400 text-sm mt-2">
                ✅ Todas las integraciones están configuradas
              </p>
            ) : (
              <p className="text-yellow-400 text-sm mt-2">
                ⚠️ Modo limitado activo - {config.missing.length} integración(es)
                faltante(s)
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Lista de Integraciones */}
      <div className="space-y-4">
        {configItems.map((item) => {
          const isConfigured = config[item.key as keyof ConfigStatus] as boolean
          return (
            <Card
              key={item.key}
              className={`bg-[#1a1a1a] border-gray-800 ${
                isConfigured ? 'border-green-500/30' : 'border-red-500/30'
              }`}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-white flex items-center gap-2">
                    {isConfigured ? (
                      <span className="text-green-500">✅</span>
                    ) : (
                      <span className="text-red-500">❌</span>
                    )}
                    <span>{item.name}</span>
                    {item.required && (
                      <span className="text-xs bg-red-500/20 text-red-400 px-2 py-1 rounded">
                        Requerido
                      </span>
                    )}
                  </CardTitle>
                  <span
                    className={`text-sm font-semibold ${
                      isConfigured ? 'text-green-400' : 'text-red-400'
                    }`}
                  >
                    {isConfigured ? 'Configurado' : 'No configurado'}
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-400 text-sm mb-4">{item.description}</p>
                <div className="space-y-2">
                  <div className="text-sm font-semibold text-gray-300">
                    Variables de entorno necesarias:
                  </div>
                  <div className="grid gap-2 md:grid-cols-2">
                    {item.envVars.map((envVar) => (
                      <div
                        key={envVar}
                        className="flex items-center gap-2 text-sm"
                      >
                        <code className="bg-gray-800 px-2 py-1 rounded text-gray-300">
                          {envVar}
                        </code>
                      </div>
                    ))}
                  </div>
                </div>
                {!isConfigured && (
                  <div className="mt-4 p-3 bg-yellow-900/20 border border-yellow-800 rounded-lg">
                    <p className="text-yellow-400 text-sm">
                      ⚠️ Esta integración no está disponible en modo limitado.
                      Configura las variables de entorno en{' '}
                      <code className="bg-gray-800 px-1 rounded">.env.local</code>
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Instrucciones */}
      <Card className="mt-6 bg-[#1a1a1a] border-gray-800">
        <CardHeader>
          <CardTitle className="text-white">Cómo Configurar</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm text-gray-300">
            <p>
              1. Copia el archivo <code className="bg-gray-800 px-1 rounded">env.example</code> a{' '}
              <code className="bg-gray-800 px-1 rounded">.env.local</code>
            </p>
            <p>
              2. Completa las variables de entorno necesarias según las
              integraciones que quieras usar
            </p>
            <p>
              3. Reinicia el servidor de desarrollo (
              <code className="bg-gray-800 px-1 rounded">npm run dev</code>)
            </p>
            <p>
              4. Verifica el estado en esta página o en{' '}
              <code className="bg-gray-800 px-1 rounded">/dashboard/status</code>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}


