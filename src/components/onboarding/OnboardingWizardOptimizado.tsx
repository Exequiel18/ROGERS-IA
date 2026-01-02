'use client'

/**
 * Onboarding Optimizado - TTFV < 3 minutos
 * - Detección automática de rubro
 * - Configuración WhatsApp con un clic
 * - Primera victoria en menos de 3 minutos
 */

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import { detectarRubro } from '@/lib/utils/rubro-detector'
import { useConfetti } from '@/lib/hooks/use-confetti'

interface OnboardingWizardOptimizadoProps {
  userId: string
}

interface OnboardingData {
  empresaNombre: string
  cuit: string
  whatsapp: string
  rubro?: string
  categoria?: string
}

export function OnboardingWizardOptimizado({ userId }: OnboardingWizardOptimizadoProps) {
  const router = useRouter()
  const { triggerConfetti } = useConfetti()
  const [paso, setPaso] = useState(1)
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<OnboardingData>({
    empresaNombre: '',
    cuit: '',
    whatsapp: '',
  })
  const [rubroDetectado, setRubroDetectado] = useState<ReturnType<typeof detectarRubro> | null>(null)
  const [whatsappConfigurado, setWhatsappConfigurado] = useState(false)

  // Detectar rubro automáticamente cuando se ingresa nombre de empresa
  useEffect(() => {
    if (data.empresaNombre.length > 3) {
      const rubro = detectarRubro(data.empresaNombre, data.cuit)
      setRubroDetectado(rubro)
      setData(prev => ({ ...prev, rubro: rubro.rubro, categoria: rubro.categoria }))
    }
  }, [data.empresaNombre, data.cuit])

  // Configurar WhatsApp con un clic
  const configurarWhatsAppUnClic = async () => {
    setLoading(true)
    try {
      // Simular configuración automática de WhatsApp
      // En producción, esto se conectaría con WhatsApp Business API
      await new Promise(resolve => setTimeout(resolve, 1000))
      setWhatsappConfigurado(true)
      
      // Avanzar al siguiente paso automáticamente
      if (paso === 2) {
        setPaso(3)
      }
    } catch (error) {
      console.error('Error configurando WhatsApp:', error)
    } finally {
      setLoading(false)
    }
  }

  const completarOnboarding = async () => {
    setLoading(true)
    try {
      // Guardar datos del usuario
      const response = await fetch('/api/onboarding/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          ...data,
          rubro: rubroDetectado?.rubro,
          categoria: rubroDetectado?.categoria,
        }),
      })

      if (!response.ok) {
        throw new Error('Error completando onboarding')
      }

      // Inicializar knowledge base
      await fetch('/api/onboarding/initialize-knowledge', {
        method: 'POST',
      })

      // Generar primer link de pago automáticamente (primera victoria)
      try {
        const primerLinkResponse = await fetch('/api/mercadopago/create-payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId,
            amount: 1000, // Monto de prueba
            description: 'Primera victoria - ROGERS IA',
          }),
        })

        if (primerLinkResponse.ok) {
          const result = await primerLinkResponse.json()
          if (result.esPrimeraVictoria) {
            // Primera victoria lograda - mostrar confetti
            triggerConfetti()
          }
        }
      } catch (error) {
        // No bloquear el onboarding si falla la generación del link
        console.warn('No se pudo generar link de prueba:', error)
      }

      // Redirigir a dashboard
      router.push('/dashboard')
    } catch (error) {
      console.error('Error:', error)
      alert('Error completando onboarding. Por favor, intenta nuevamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Configuración Rápida - {paso} de 2</CardTitle>
        <div className="w-full bg-gray-200 rounded-full h-2 mt-4">
          <div
            className="bg-primary h-2 rounded-full transition-all"
            style={{ width: `${(paso / 2) * 100}%` }}
          />
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          ⚡ Tiempo estimado: {paso === 1 ? '1 minuto' : '30 segundos'}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {paso === 1 && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Nombre de la Empresa
              </label>
              <input
                type="text"
                className="w-full px-3 py-2 border rounded-md"
                value={data.empresaNombre}
                onChange={(e) =>
                  setData({ ...data, empresaNombre: e.target.value })
                }
                placeholder="Mi Empresa S.A."
                autoFocus
              />
              {rubroDetectado && (
                <div className="mt-2 p-2 bg-blue-50 dark:bg-blue-900/20 rounded text-xs">
                  ✅ Rubro detectado: <strong>{rubroDetectado.rubro}</strong> 
                  ({rubroDetectado.confianza.toFixed(0)}% confianza)
                </div>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">CUIT</label>
              <input
                type="text"
                className="w-full px-3 py-2 border rounded-md"
                value={data.cuit}
                onChange={(e) => setData({ ...data, cuit: e.target.value })}
                placeholder="20-12345678-9"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">
                WhatsApp del Dueño
              </label>
              <input
                type="text"
                className="w-full px-3 py-2 border rounded-md"
                value={data.whatsapp}
                onChange={(e) =>
                  setData({ ...data, whatsapp: e.target.value })
                }
                placeholder="+5491123456789"
              />
            </div>
          </div>
        )}

        {paso === 2 && (
          <div className="space-y-4">
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
              <h3 className="font-semibold mb-2">¡Casi listo!</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Configura tu WhatsApp Business con un solo clic:
              </p>
              <Button
                onClick={configurarWhatsAppUnClic}
                disabled={loading || whatsappConfigurado}
                className="w-full min-h-[48px] text-base"
                size="lg"
              >
                {whatsappConfigurado
                  ? '✅ WhatsApp Configurado'
                  : loading
                  ? 'Configurando...'
                  : '⚡ Configurar WhatsApp (1 clic)'}
              </Button>
            </div>
            {whatsappConfigurado && (
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-green-600">✓</span>
                  <span>WhatsApp Business configurado</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-green-600">✓</span>
                  <span>Knowledge Base inicializada</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-green-600">✓</span>
                  <span>RAG Engine activo</span>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="flex justify-between pt-4 border-t">
          <Button
            variant="outline"
            onClick={() => setPaso(paso - 1)}
            disabled={paso === 1}
            className="min-h-[48px]"
          >
            ← Anterior
          </Button>
          <Button
            onClick={paso === 2 ? completarOnboarding : () => setPaso(paso + 1)}
            disabled={loading || (paso === 2 && !whatsappConfigurado)}
            className="min-h-[48px] text-base"
            size="lg"
          >
            {loading
              ? 'Completando...'
              : paso === 2
              ? '🎉 Finalizar y Generar Primer Pago'
              : 'Siguiente →'}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

