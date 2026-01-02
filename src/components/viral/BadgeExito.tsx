'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import type { BadgeExito } from '@/lib/viral/referral-system'
import { generarMensajeWhatsApp } from '@/lib/viral/referral-system'
import { useState } from 'react'

interface BadgeExitoProps {
  badge: BadgeExito
}

export function BadgeExitoComponent({ badge }: BadgeExitoProps) {
  const [copiado, setCopiado] = useState(false)

  const copiarLink = async () => {
    try {
      await navigator.clipboard.writeText(badge.badgeUrl)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    } catch (error) {
      console.error('Error copiando link:', error)
    }
  }

  const compartirWhatsApp = () => {
    const mensaje = generarMensajeWhatsApp(badge)
    const url = `https://wa.me/?text=${encodeURIComponent(mensaje)}`
    window.open(url, '_blank')
  }

  return (
    <Card className="bg-[#121212] border-gray-800">
      <CardContent className="p-6">
        <div className="text-center space-y-4">
          {/* Badge Visual */}
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 mb-4">
            <span className="text-4xl">🎉</span>
          </div>

          <h3 className="text-2xl font-bold text-white">
            ¡Primera Victoria!
          </h3>

          <div className="space-y-2">
            <p className="text-gray-300">
              {badge.nombreEmpresa}
            </p>
            <Badge variant="secondary" className="bg-green-500/20 text-green-400">
              {badge.tiempoActivacion}s para activar
            </Badge>
            <p className="text-lg font-semibold text-green-400">
              ${badge.montoCobrado.toLocaleString('es-AR')} ARS cobrados
            </p>
          </div>

          {/* Código de Referido */}
          <div className="pt-4 border-t border-gray-800">
            <p className="text-sm text-gray-400 mb-2">Tu código de referido:</p>
            <div className="bg-[#1a1a1a] rounded-lg p-3 mb-4">
              <code className="text-green-400 font-mono text-lg">
                {badge.codigoReferido}
              </code>
            </div>
          </div>

          {/* Botones de Acción (56dp mínimo según regla #11) */}
          <div className="space-y-3 pt-4">
            <Button
              onClick={compartirWhatsApp}
              className="w-full bg-green-600 hover:bg-green-700 text-white h-14 text-base font-semibold"
              size="lg"
            >
              Compartir en WhatsApp
            </Button>

            <Button
              onClick={copiarLink}
              variant="outline"
              className="w-full border-gray-700 text-gray-300 hover:bg-[#1a1a1a] h-14 text-base"
              size="lg"
            >
              {copiado ? '✓ Link copiado' : 'Copiar link del badge'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}








