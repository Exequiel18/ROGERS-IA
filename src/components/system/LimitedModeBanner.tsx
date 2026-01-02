'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface ConfigStatus {
  supabase: boolean
  mercadopago: boolean
  n8n: boolean
  whatsapp: boolean
  openai: boolean
  afip: boolean
}

export function LimitedModeBanner() {
  const [configStatus, setConfigStatus] = useState<ConfigStatus | null>(null)
  const [isLimited, setIsLimited] = useState(false)

  useEffect(() => {
    // Verificar qué está configurado
    const checkConfig = async () => {
      try {
        const response = await fetch('/api/system/config-status')
        if (response.ok) {
          const data = await response.json()
          setConfigStatus(data.config)
          setIsLimited(!data.config.allConfigured)
        }
      } catch (error) {
        console.error('Error verificando configuración:', error)
        // Si falla, asumir modo limitado
        setIsLimited(true)
      }
    }

    checkConfig()
  }, [])

  if (!isLimited || !configStatus) {
    return null
  }

  const configuredCount = Object.values(configStatus).filter(Boolean).length
  const totalCount = Object.keys(configStatus).length

  return (
    <Card className="border-yellow-200 bg-yellow-50 dark:bg-yellow-900/20 dark:border-yellow-800 mb-6">
      <CardHeader>
        <CardTitle className="text-yellow-900 dark:text-yellow-200 flex items-center gap-2">
          <span>⚠️</span>
          <span>Modo Limitado Activo</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-yellow-800 dark:text-yellow-300 mb-4">
          ROGERS IA está funcionando en modo limitado. Algunas funcionalidades no están
          disponibles porque faltan configuraciones.
        </p>

        <div className="space-y-2 mb-4">
          <div className="text-sm font-semibold text-yellow-900 dark:text-yellow-200">
            Estado de Configuración ({configuredCount}/{totalCount}):
          </div>
          <div className="grid gap-2 md:grid-cols-2 text-sm">
            <div className="flex items-center gap-2">
              {configStatus.supabase ? (
                <span className="text-green-600">✅</span>
              ) : (
                <span className="text-red-600">❌</span>
              )}
              <span>Supabase (Base de datos)</span>
            </div>
            <div className="flex items-center gap-2">
              {configStatus.mercadopago ? (
                <span className="text-green-600">✅</span>
              ) : (
                <span className="text-red-600">❌</span>
              )}
              <span>Mercado Pago (Pagos)</span>
            </div>
            <div className="flex items-center gap-2">
              {configStatus.n8n ? (
                <span className="text-green-600">✅</span>
              ) : (
                <span className="text-red-600">❌</span>
              )}
              <span>n8n (Automatización)</span>
            </div>
            <div className="flex items-center gap-2">
              {configStatus.whatsapp ? (
                <span className="text-green-600">✅</span>
              ) : (
                <span className="text-red-600">❌</span>
              )}
              <span>WhatsApp Business</span>
            </div>
            <div className="flex items-center gap-2">
              {configStatus.openai ? (
                <span className="text-green-600">✅</span>
              ) : (
                <span className="text-red-600">❌</span>
              )}
              <span>OpenAI (IA)</span>
            </div>
            <div className="flex items-center gap-2">
              {configStatus.afip ? (
                <span className="text-green-600">✅</span>
              ) : (
                <span className="text-red-600">❌</span>
              )}
              <span>AFIP (Fiscal)</span>
            </div>
          </div>
        </div>

        <div className="bg-yellow-100 dark:bg-yellow-900/30 p-3 rounded-lg mb-4">
          <div className="text-sm font-semibold text-yellow-900 dark:text-yellow-200 mb-2">
            Funcionalidades Disponibles:
          </div>
          <ul className="text-sm text-yellow-800 dark:text-yellow-300 space-y-1 list-disc list-inside">
            <li>Navegación y UI básica</li>
            <li>Dashboard con datos de ejemplo</li>
            {configStatus.supabase && <li>Autenticación y base de datos</li>}
            {!configStatus.supabase && (
              <li className="line-through opacity-50">
                Autenticación (requiere Supabase)
              </li>
            )}
            {configStatus.mercadopago && <li>Generación de links de pago</li>}
            {!configStatus.mercadopago && (
              <li className="line-through opacity-50">
                Pagos (requiere Mercado Pago)
              </li>
            )}
            {configStatus.openai && <li>IA y contexto inteligente</li>}
            {!configStatus.openai && (
              <li className="line-through opacity-50">
                IA avanzada (requiere OpenAI)
              </li>
            )}
          </ul>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.open('/dashboard/configuracion', '_blank')}
          >
            Ver Configuración
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.open('/dashboard/status', '_blank')}
          >
            Ver Estado del Sistema
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}


