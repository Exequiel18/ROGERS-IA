/**
 * Componente de Badges - Modelo Hook
 * Muestra badges de éxito para aumentar retención (Investment Loop)
 */

'use client'

import { useEffect, useState, useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useConfetti } from '@/lib/hooks/use-confetti'
import type { TipoBadge, Badge } from '@/types/badges'
import { getBadgeNombre, getBadgeEmoji, BADGES_COMPARTIBLES } from '@/types/badges'

export function BadgesCard() {
  const [badges, setBadges] = useState<Badge[]>([])
  const [loading, setLoading] = useState(true)
  const [totalBadges, setTotalBadges] = useState(0)
  const [referralSuggestion, setReferralSuggestion] = useState<{
    shouldSuggest: boolean
    referralCode?: string
    benefit?: string
  } | null>(null)
  const { triggerConfetti } = useConfetti()
  const prevBadgeCountRef = useRef(0)

  useEffect(() => {
    const fetchBadges = async () => {
      try {
        const [badgesResponse, referralResponse] = await Promise.all([
          fetch('/api/dashboard/badges'),
          fetch('/api/dashboard/referral-suggestion'),
        ])

        const badgesData = await badgesResponse.json()
        const referralData = await referralResponse.json()

        if (badgesData.success) {
          const newBadges = badgesData.badges || []
          const newTotal = badgesData.total_badges || 0
          
          // Detectar si se agregó un nuevo badge "Cerebro de Hierro" o "Maestro Fiscal"
          const newCerebroHierroBadges = newBadges.filter(
            (b: Badge) => b.tipo_badge === 'cerebro_hierro'
          )
          const prevCerebroHierroCount = badges.filter(
            (b: Badge) => b.tipo_badge === 'cerebro_hierro'
          ).length
          
          const newMaestroFiscalBadges = newBadges.filter(
            (b: Badge) => b.tipo_badge === 'maestro_fiscal'
          )
          const prevMaestroFiscalCount = badges.filter(
            (b: Badge) => b.tipo_badge === 'maestro_fiscal'
          ).length
          
          // Si hay más badges "Cerebro de Hierro" que antes, disparar confetti
          if (newCerebroHierroBadges.length > prevCerebroHierroCount && prevCerebroHierroCount > 0) {
            triggerConfetti()
            console.log('🎉 ¡Nuevo badge "Cerebro de Hierro" obtenido! Confetti activado')
          }
          
          // Si hay más badges "Maestro Fiscal" que antes, disparar confetti
          if (newMaestroFiscalBadges.length > prevMaestroFiscalCount && prevMaestroFiscalCount > 0) {
            triggerConfetti()
            console.log('🎉 ¡Nuevo badge "Maestro Fiscal" obtenido! Confetti activado')
          }
          
          // Si es el primer badge y es "Cerebro de Hierro" o "Maestro Fiscal", también disparar confetti
          if (prevBadgeCountRef.current === 0 && newTotal > 0) {
            const firstBadge = newBadges[0]
            if (firstBadge && (firstBadge.tipo_badge === 'cerebro_hierro' || firstBadge.tipo_badge === 'maestro_fiscal')) {
              triggerConfetti()
              console.log(`🎉 ¡Primer badge "${getBadgeNombre(firstBadge.tipo_badge)}" obtenido! Confetti activado`)
            }
          }
          
          setBadges(newBadges)
          setTotalBadges(newTotal)
          prevBadgeCountRef.current = newTotal
        }

        if (referralData.success && referralData.suggestion) {
          setReferralSuggestion(referralData.suggestion)
        }
      } catch (error) {
        console.error('Error obteniendo badges:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchBadges()

    // Actualizar cada 60 segundos
    const interval = setInterval(fetchBadges, 60000)
    return () => clearInterval(interval)
  }, [])

  // Verificar si tiene badge compartible (maestro_fiscal, cerebro_hierro, primera_victoria)
  const tieneBadgeCompartible = badges.some((badge) =>
    BADGES_COMPARTIBLES.includes(badge.tipo_badge as TipoBadge)
  )

  const badgeCompartible = badges.find((badge) =>
    BADGES_COMPARTIBLES.includes(badge.tipo_badge as TipoBadge)
  )

  return (
    <Card className="bg-[#121212] border-gray-800">
      <CardHeader>
        <CardTitle className="text-white text-xl">
          🏆 Badges de Éxito
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-center text-gray-400 py-4">Cargando badges...</div>
        ) : totalBadges === 0 ? (
          <div className="text-center text-gray-400 py-4">
            <p className="text-sm">Aún no tenés badges</p>
            <p className="text-xs mt-2 text-gray-500">
              Completa tu primera venta o termina 5 Focus Sprints para ganar badges
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-center mb-4">
              <div className="text-4xl font-bold text-yellow-400">
                {totalBadges}
              </div>
              <p className="text-sm text-gray-400 mt-1">Badges obtenidos</p>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {badges.slice(0, 3).map((badge) => {
                const tipoBadge = badge.tipo_badge as TipoBadge
                return (
                  <div
                    key={badge.id}
                    className="bg-gray-800 rounded-lg p-4 flex items-center space-x-3"
                  >
                    <div className="text-3xl">
                      {getBadgeEmoji(tipoBadge)}
                    </div>
                    <div className="flex-1">
                      <div className="text-white font-medium">
                        {getBadgeNombre(tipoBadge)}
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        {badge.monto_cobrado
                          ? `$${badge.monto_cobrado.toLocaleString('es-AR')}`
                          : badge.tiempo_activacion
                          ? `En ${Math.floor(badge.tiempo_activacion / 60)} min`
                          : tipoBadge === 'maestro_fiscal'
                          ? '100% Cumplimiento Fiscal'
                          : 'Ganado'}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            {badges.length > 3 && (
              <div className="text-center text-sm text-gray-400">
                +{badges.length - 3} badges más
              </div>
            )}
          </div>
        )}

        {/* Sugerencia de Referral - Badge "Maestro Fiscal" o otros compartibles */}
        {(referralSuggestion?.shouldSuggest || tieneBadgeCompartible) && (
          <div className="mt-6 p-4 bg-gradient-to-r from-yellow-900/50 to-orange-900/50 border border-yellow-700/50 rounded-lg">
            <div className="flex items-start space-x-3">
              <div className="text-2xl">
                {badgeCompartible ? getBadgeEmoji(badgeCompartible.tipo_badge as TipoBadge) : '🎁'}
              </div>
              <div className="flex-1">
                <h3 className="text-white font-medium mb-1">
                  {badgeCompartible?.tipo_badge === 'maestro_fiscal'
                    ? '¡Compartí tu logro de Maestro Fiscal!'
                    : '¡Compartí tu código y ganá!'}
                </h3>
                <p className="text-sm text-gray-300 mb-3">
                  {badgeCompartible?.tipo_badge === 'maestro_fiscal'
                    ? 'Mostrále a otros comerciantes cómo alcanzaste el 100% de cumplimiento fiscal con FOCO+'
                    : referralSuggestion?.benefit || 'Ganá 1 mes de suscripción Pro por cada referido activo'}
                </p>
                <div className="flex items-center space-x-2">
                  <code className="px-3 py-2 bg-gray-800 text-yellow-400 rounded text-sm font-mono">
                    {badgeCompartible?.codigo_referido || referralSuggestion?.referralCode || ''}
                  </code>
                  <Button
                    size="lg"
                    className="h-14 min-h-[56px] px-6 bg-yellow-600 hover:bg-yellow-700 text-white text-base font-medium"
                    onClick={() => {
                      const codigo = badgeCompartible?.codigo_referido || referralSuggestion?.referralCode || ''
                      // Copiar código al portapapeles
                      if (navigator.clipboard) {
                        navigator.clipboard.writeText(codigo)
                      }
                      // Mensaje personalizado según tipo de badge
                      let mensaje = ''
                      if (badgeCompartible?.tipo_badge === 'maestro_fiscal') {
                        mensaje = `🎉 ¡Alcanzé el 100% de cumplimiento fiscal con ROGERS IA FOCO+! 🎉

${badgeCompartible.badge_url || ''}

¿Querés estar tranquilo con AFIP/ARCA como yo? 
Usá mi código: ${codigo}`
                      } else {
                        mensaje = `¡Sumate a FOCO+ con mi código ${codigo}!`
                      }
                      const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(mensaje)}`
                      window.open(whatsappUrl, '_blank')
                    }}
                  >
                    Compartir por WhatsApp
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

