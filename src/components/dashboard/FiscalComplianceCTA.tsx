/**
 * Call to Action: Validación Fiscal
 * Invita a Eric a completar su perfil fiscal para activar el sistema
 * TTFV < 3 minutos - Primera Victoria
 */

'use client'

import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import { useConfetti } from '@/lib/hooks/use-confetti'

interface FiscalComplianceCTAProps {
  score?: number | null
  totalValidaciones?: number
  completas?: number
}

export function FiscalComplianceCTA({ 
  score = null, 
  totalValidaciones = 0,
  completas = 0 
}: FiscalComplianceCTAProps) {
  const router = useRouter()
  const { triggerConfetti } = useConfetti()
  const [ejecutando, setEjecutando] = useState(false)

  // Si no hay validaciones, mostrar invitación inicial
  const esPrimeraVez = totalValidaciones === 0
  // Si hay validaciones pero score < 100%, mostrar invitación a completar
  const necesitaCompletar = score !== null && score < 100 && totalValidaciones > 0

  const ejecutarValidacionCompleta = async () => {
    setEjecutando(true)
    try {
      const response = await fetch('/api/fiscal/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullCheck: true }),
      })

      const data = await response.json()

      if (data.success) {
        // Si el score alcanzó 100%, disparar confetti
        if (data.summary?.score === 100) {
          triggerConfetti()
        }
        
        // Recargar página para mostrar resultados
        window.location.reload()
      } else {
        console.error('Error ejecutando validación:', data.error)
        alert('Error al ejecutar validación. Por favor, intentá de nuevo.')
      }
    } catch (error) {
      console.error('Error ejecutando validación:', error)
      alert('Error al ejecutar validación. Por favor, intentá de nuevo.')
    } finally {
      setEjecutando(false)
    }
  }

  const irAConfiguracionFiscal = () => {
    router.push('/configuracion/fiscal')
  }

  if (esPrimeraVez) {
    return (
      <Card className="bg-gradient-to-r from-yellow-900/50 to-orange-900/50 border-2 border-yellow-600/50">
        <CardContent className="p-6">
          <div className="flex items-start space-x-4">
            <div className="text-4xl">📋</div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-white mb-2">
                ¡Completá tu Perfil Fiscal Ahora!
              </h3>
              <p className="text-gray-200 mb-4">
                Validá tu cumplimiento con AFIP/ARCA en menos de 3 minutos y obtené tu badge "Maestro Fiscal" cuando alcances el 100%.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  size="lg"
                  className="h-14 min-h-[56px] px-8 bg-yellow-600 hover:bg-yellow-700 text-white text-base font-medium"
                  onClick={ejecutarValidacionCompleta}
                  disabled={ejecutando}
                >
                  {ejecutando ? (
                    <>
                      <span className="animate-spin mr-2">⏳</span>
                      Validando...
                    </>
                  ) : (
                    <>
                      🚀 Validar Cumplimiento Fiscal
                    </>
                  )}
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="h-14 min-h-[56px] px-6 border-yellow-600 text-yellow-400 hover:bg-yellow-900/30"
                  onClick={irAConfiguracionFiscal}
                >
                  Ver Configuración Completa
                </Button>
              </div>
              <p className="text-xs text-gray-400 mt-3">
                ⚡ Validación automática de RG 4290, 4291, 4292 y 4280
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (necesitaCompletar) {
    const porcentajeFaltante = 100 - (score || 0)
    return (
      <Card className="bg-gradient-to-r from-orange-900/50 to-red-900/50 border-2 border-orange-600/50">
        <CardContent className="p-6">
          <div className="flex items-start space-x-4">
            <div className="text-4xl">⚠️</div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-white mb-2">
                Completá tus Validaciones Fiscales
              </h3>
              <p className="text-gray-200 mb-2">
                Tenés {completas} de {totalValidaciones} validaciones completas ({score}%).
              </p>
              <p className="text-orange-300 mb-4 font-medium">
                Te faltan {porcentajeFaltante}% para obtener el badge "Maestro Fiscal" 📋
              </p>
              <Button
                size="lg"
                className="h-14 min-h-[56px] px-8 bg-orange-600 hover:bg-orange-700 text-white text-base font-medium"
                onClick={ejecutarValidacionCompleta}
                disabled={ejecutando}
              >
                {ejecutando ? (
                  <>
                    <span className="animate-spin mr-2">⏳</span>
                    Validando...
                  </>
                ) : (
                  <>
                    🔄 Revalidar Cumplimiento Fiscal
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Si score = 100%, no mostrar CTA (ya se muestra el mensaje de éxito)
  return null
}






