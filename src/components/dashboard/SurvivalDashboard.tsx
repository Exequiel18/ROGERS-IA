'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useEffect, useState, useRef } from 'react'
import { useConfetti } from '@/lib/hooks/use-confetti'
import { FiscalComplianceCTA } from './FiscalComplianceCTA'

interface CapacidadCerebral {
  porcentajeRecuperado: number
  horasEnfoque: number
  sprintsCompletados: number
  productividadIncremento: number
}

interface ComplianceFiscal {
  score: number
  completas: number
  total: number
  requiereAccion: number
}

interface SurvivalMetrics {
  capacidadCerebral: CapacidadCerebral
  tiempoRecuperado: number
  diasConsecutivos: number
  metasSemanaCompletadas: number
  interrupcionesBloqueadas: number
  complianceFiscal: ComplianceFiscal | null
}

export function SurvivalDashboard() {
  const [metrics, setMetrics] = useState<SurvivalMetrics | null>(null)
  const [loading, setLoading] = useState(true)
  const [tieneBadgeMaestroFiscal, setTieneBadgeMaestroFiscal] = useState(false)
  const { triggerConfetti } = useConfetti()
  const scoreAnteriorRef = useRef<number | null>(null)

  useEffect(() => {
    const loadMetrics = async () => {
      try {
        // Obtener métricas de capacidad cerebral, interrupciones, cumplimiento fiscal y badges en paralelo
        const [brainResponse, interruptionsResponse, fiscalResponse, badgesResponse] = await Promise.all([
          fetch('/api/dashboard/brain-capacity'),
          fetch('/api/dashboard/interrupciones'),
          fetch('/api/fiscal/validate').catch(() => ({ json: async () => ({ success: false }) })),
          fetch('/api/dashboard/badges').catch(() => ({ json: async () => ({ success: false, badges: [] }) })),
        ])

        const brainData = await brainResponse.json()
        const interruptionsData = await interruptionsResponse.json()
        const fiscalData = await fiscalResponse.json()
        const badgesData = await badgesResponse.json()

        // Verificar si tiene badge "Maestro Fiscal"
        const tieneBadgeMF = badgesData.success && badgesData.badges
          ? badgesData.badges.some((b: any) => b.tipo_badge === 'maestro_fiscal')
          : false
        setTieneBadgeMaestroFiscal(tieneBadgeMF)

        if (brainData.success && brainData.metrics) {
          const complianceFiscal = fiscalData.success && fiscalData.summary
            ? {
                score: fiscalData.summary.score || 0,
                completas: fiscalData.summary.completas || 0,
                total: fiscalData.summary.total || 0,
                requiereAccion: fiscalData.summary.requiereAccion || 0,
              }
            : null

          // Disparar confetti solo si el score cambió de menos de 100 a 100
          if (
            complianceFiscal &&
            complianceFiscal.score === 100 &&
            scoreAnteriorRef.current !== null &&
            scoreAnteriorRef.current < 100
          ) {
            triggerConfetti()
            console.log('🎉 ¡Score fiscal alcanzó 100%! Confetti activado')
          }
          
          // Actualizar score anterior
          if (complianceFiscal) {
            scoreAnteriorRef.current = complianceFiscal.score
          }

          setMetrics({
            capacidadCerebral: {
              porcentajeRecuperado: brainData.metrics.capacidad_cerebral_recuperada || 0,
              horasEnfoque: brainData.metrics.horas_enfoque || 0,
              sprintsCompletados: brainData.metrics.sprints_completados || 0,
              productividadIncremento: brainData.metrics.productividad_incremento || 0,
            },
            tiempoRecuperado: brainData.metrics.tiempo_recuperado_horas || 0,
            diasConsecutivos: brainData.metrics.dias_consecutivos || 0,
            metasSemanaCompletadas: brainData.metrics.metas_semana_completadas || 0,
            interrupcionesBloqueadas: interruptionsData.success ? interruptionsData.total_bloqueadas || 0 : 0,
            complianceFiscal,
          })
        } else {
          // Fallback a métricas vacías si no hay datos
          setMetrics({
            capacidadCerebral: {
              porcentajeRecuperado: 0,
              horasEnfoque: 0,
              sprintsCompletados: 0,
              productividadIncremento: 0,
            },
            tiempoRecuperado: 0,
            diasConsecutivos: 0,
            metasSemanaCompletadas: 0,
            interrupcionesBloqueadas: 0,
            complianceFiscal: null,
          })
        }
      } catch (error) {
        console.error('Error cargando métricas:', error)
        // Fallback a métricas vacías en caso de error
        setMetrics({
          capacidadCerebral: {
            porcentajeRecuperado: 0,
            horasEnfoque: 0,
            sprintsCompletados: 0,
            productividadIncremento: 0,
          },
          tiempoRecuperado: 0,
          diasConsecutivos: 0,
          metasSemanaCompletadas: 0,
          interrupcionesBloqueadas: 0,
          complianceFiscal: null,
        })
      } finally {
        setLoading(false)
      }
    }

    loadMetrics()

    // Actualizar cada 30 segundos
    const interval = setInterval(loadMetrics, 30000)
    return () => clearInterval(interval)
  }, [])

  if (loading) {
    return (
      <Card className="bg-[#121212] border-gray-800">
        <CardContent className="p-6">
          <div className="text-center text-gray-400">Cargando métricas...</div>
        </CardContent>
      </Card>
    )
  }

  if (!metrics) {
    return null
  }

  return (
    <div className="space-y-6">
      <Card className="bg-[#121212] border-gray-800">
        <CardHeader>
          <CardTitle className="text-white text-xl">
            🧠 Capacidad Cerebral Recuperada
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Métrica Principal */}
          <div className="text-center">
            <div className="text-6xl font-bold text-green-400 mb-2">
              {metrics.capacidadCerebral.porcentajeRecuperado}%
            </div>
            <p className="text-gray-400 text-sm">
              Productividad recuperada (UC Berkeley Research)
            </p>
          </div>

          {/* Gráfico de Progreso */}
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-300">Progreso semanal</span>
                <span className="text-gray-400">
                  {metrics.capacidadCerebral.sprintsCompletados} sprints
                </span>
              </div>
              <div className="w-full bg-gray-800 rounded-full h-4">
                <div
                  className="bg-gradient-to-r from-green-500 to-emerald-600 h-4 rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(
                      (metrics.capacidadCerebral.sprintsCompletados / 20) * 100,
                      100
                    )}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Métricas Secundarias */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-800">
            <div className="text-center">
              <div className="text-2xl font-bold text-white">
                {metrics.capacidadCerebral.horasEnfoque.toFixed(1)}h
              </div>
              <div className="text-xs text-gray-400 mt-1">Enfoque total</div>
            </div>

            <div className="text-center">
              <div className="text-2xl font-bold text-white">
                {metrics.capacidadCerebral.sprintsCompletados}
              </div>
              <div className="text-xs text-gray-400 mt-1">Sprints 50/10</div>
            </div>

            <div className="text-center">
              <div className="text-2xl font-bold text-green-400">
                +{metrics.capacidadCerebral.productividadIncremento}%
              </div>
              <div className="text-xs text-gray-400 mt-1">Incremento</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Call to Action: Validación Fiscal - Invitar a Eric a completar perfil */}
      <FiscalComplianceCTA
        score={metrics.complianceFiscal?.score ?? null}
        totalValidaciones={metrics.complianceFiscal?.total ?? 0}
        completas={metrics.complianceFiscal?.completas ?? 0}
      />

      {/* Card de Salud del Negocio - Cumplimiento Fiscal */}
      {metrics.complianceFiscal !== null && (
        <Card className="bg-[#121212] border-gray-800">
          <CardHeader>
            <CardTitle className="text-white text-xl">
              💼 Salud del Negocio - Cumplimiento Fiscal AFIP/ARCA
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Score Principal */}
            <div className="text-center">
              <div
                className={`text-6xl font-bold mb-2 ${
                  metrics.complianceFiscal.score >= 80
                    ? 'text-green-400'
                    : metrics.complianceFiscal.score >= 50
                    ? 'text-yellow-400'
                    : 'text-red-400'
                }`}
              >
                {metrics.complianceFiscal.score}%
              </div>
              <p className="text-gray-400 text-sm">
                Score de Cumplimiento Fiscal (RG 4290, 4291, 4292, 4280)
              </p>
            </div>

            {/* Barra de Progreso */}
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-300">Validaciones completadas</span>
                  <span className="text-gray-400">
                    {metrics.complianceFiscal.completas}/{metrics.complianceFiscal.total}
                  </span>
                </div>
                <div className="w-full bg-gray-800 rounded-full h-4">
                  <div
                    className={`h-4 rounded-full transition-all duration-500 ${
                      metrics.complianceFiscal.score >= 80
                        ? 'bg-gradient-to-r from-green-500 to-emerald-600'
                        : metrics.complianceFiscal.score >= 50
                        ? 'bg-gradient-to-r from-yellow-500 to-orange-500'
                        : 'bg-gradient-to-r from-red-500 to-red-600'
                    }`}
                    style={{
                      width: `${metrics.complianceFiscal.score}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Métricas Secundarias */}
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-800">
              <div className="text-center">
                <div className="text-2xl font-bold text-white">
                  {metrics.complianceFiscal.completas}
                </div>
                <div className="text-xs text-gray-400 mt-1">Validadas</div>
              </div>

              <div className="text-center">
                <div className="text-2xl font-bold text-white">
                  {metrics.complianceFiscal.total}
                </div>
                <div className="text-xs text-gray-400 mt-1">Total normativas</div>
              </div>

              <div className="text-center">
                <div
                  className={`text-2xl font-bold ${
                    metrics.complianceFiscal.requiereAccion > 0
                      ? 'text-red-400'
                      : 'text-green-400'
                  }`}
                >
                  {metrics.complianceFiscal.requiereAccion > 0 ? '⚠️' : '✅'}{' '}
                  {metrics.complianceFiscal.requiereAccion}
                </div>
                <div className="text-xs text-gray-400 mt-1">Requieren acción</div>
              </div>
            </div>

            {/* Mensaje de Estado */}
            {metrics.complianceFiscal.score === 100 ? (
              <div className="mt-4 p-6 bg-gradient-to-r from-green-900/50 to-emerald-900/50 rounded-lg border-2 border-green-500/50">
                <div className="text-center space-y-3">
                  <div className="text-4xl">🎉</div>
                  <h3 className="text-xl font-bold text-green-400">
                    ¡Cumplimiento Fiscal Perfecto!
                  </h3>
                  <p className="text-sm text-gray-200">
                    ¡Felicitaciones! Tenés el 100% de cumplimiento con AFIP/ARCA.
                  </p>
                  {tieneBadgeMaestroFiscal && (
                    <div className="mt-3 pt-3 border-t border-green-600/30">
                      <div className="flex items-center justify-center space-x-2">
                        <span className="text-2xl">📋</span>
                        <p className="text-sm font-medium text-green-300">
                          Badge "Maestro Fiscal" obtenido
                        </p>
                      </div>
                    </div>
                  )}
                  <p className="text-xs text-gray-400 mt-2">
                    Mantené este nivel para seguir cumpliendo todas las normativas
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-4 p-4 bg-gray-800 rounded-lg border border-gray-700">
                <p className="text-sm text-gray-300 text-center">
                  {metrics.complianceFiscal.score >= 80
                    ? '¡Excelente cumplimiento! Mantené este nivel para evitar inconvenientes.'
                    : metrics.complianceFiscal.score >= 50
                    ? 'Cumplimiento parcial. Revisá las validaciones pendientes para mejorar tu score.'
                    : 'Cumplimiento bajo. Es importante resolver las validaciones pendientes para evitar multas.'}
                </p>
                {metrics.complianceFiscal.score >= 80 && metrics.complianceFiscal.score < 100 && (
                  <p className="text-xs text-gray-400 text-center mt-2">
                    {100 - metrics.complianceFiscal.score}% más para alcanzar el badge "Maestro Fiscal"
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Métricas de Supervivencia */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-[#121212] border-gray-800">
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold text-blue-400">
              {metrics.tiempoRecuperado.toFixed(1)}h
            </div>
            <div className="text-sm text-gray-400 mt-2">Tiempo recuperado</div>
          </CardContent>
        </Card>

        <Card className="bg-[#121212] border-gray-800">
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold text-purple-400">
              {metrics.diasConsecutivos}
            </div>
            <div className="text-sm text-gray-400 mt-2">Días consecutivos</div>
          </CardContent>
        </Card>

        <Card className="bg-[#121212] border-gray-800">
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold text-orange-400">
              {metrics.metasSemanaCompletadas}/7
            </div>
            <div className="text-sm text-gray-400 mt-2">Metas esta semana</div>
          </CardContent>
        </Card>

        <Card className="bg-[#121212] border-gray-800">
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold text-red-400">
              🛡️ {metrics.interrupcionesBloqueadas}
            </div>
            <div className="text-sm text-gray-400 mt-2">Interrupciones bloqueadas hoy</div>
            <div className="text-xs text-gray-500 mt-1">Muro de Hierro activo</div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

