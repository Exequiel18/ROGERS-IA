/**
 * Módulo de Blindaje AFIP/ARCA
 * Wizard de cumplimiento fiscal con monitoreo proactivo
 * Basado en RG 4290, 4291, 4292 y RG 4280
 */

import { ComplianceEngine } from '@/lib/afip/compliance-engine'
import { monitorDFEStatus, generateProactiveAlert, hasCriticalNotifications } from '@/lib/afip/dfe-active-monitor'
import { createClient } from '@/lib/supabase/server'
import { getWhatsAppOperator } from '@/lib/agents/actions/whatsapp-operator'
import type { ComplianceCheckResult } from '@/lib/afip/compliance-engine'

export interface AFIPWizardStep {
  id: string
  title: string
  description: string
  regulation: 'RG_4290' | 'RG_4291' | 'RG_4292' | 'RG_4280'
  status: 'pending' | 'in_progress' | 'completed' | 'error'
  actionRequired: string
  url?: string
  completedAt?: Date
  error?: string
}

export interface AFIPWizardState {
  userId: string
  steps: AFIPWizardStep[]
  currentStep: number
  complianceScore: number // 0-100
  dfeActive: boolean
  lastCheck: Date
  criticalAlerts: number
}

/**
 * Crea el wizard de cumplimiento AFIP/ARCA
 */
export async function createAFIPWizard(userId: string): Promise<AFIPWizardState> {
  const complianceEngine = new ComplianceEngine()

  // Ejecutar todas las validaciones
  const results = await complianceEngine.runFullComplianceCheck(userId)

  // Obtener datos del usuario
  const supabase = await createClient()
  const { data: user } = await supabase
    .from('users')
    .select('cuit, metadata_fiscal')
    .eq('id', userId)
    .single()

  // Monitorear DFE
  const dfeStatus = user?.cuit
    ? await monitorDFEStatus(userId, user.cuit)
    : null

  // Construir pasos del wizard
  const steps: AFIPWizardStep[] = results.map((result, index) => ({
    id: `step-${index + 1}`,
    title: getStepTitle(result.tipo),
    description: result.mensaje,
    regulation: result.tipo,
    status: result.estado === 'validado' ? 'completed' : result.requiereAccion ? 'in_progress' : 'pending',
    actionRequired: result.accionesSugeridas[0] || 'Revisar cumplimiento',
    url: getRegulationURL(result.tipo),
    completedAt: result.estado === 'validado' ? new Date() : undefined,
  }))

  // Agregar paso de DFE si hay notificaciones
  if (dfeStatus && dfeStatus.notifications.length > 0) {
    steps.push({
      id: 'step-dfe',
      title: 'Revisar Domicilio Fiscal Electrónico',
      description: `Tienes ${dfeStatus.notifications.length} notificación(es) pendiente(s) en tu DFE`,
      regulation: 'RG_4280',
      status: hasCriticalNotifications(dfeStatus) ? 'error' : 'in_progress',
      actionRequired: 'Revisar notificaciones en AFIP',
      url: `https://www.afip.gob.ar/dfe/${user?.cuit}`,
    })
  }

  // Calcular score de cumplimiento
  const complianceScore = calculateComplianceScore(results, dfeStatus)

  // Determinar paso actual (primer paso pendiente)
  const currentStep = steps.findIndex((s) => s.status !== 'completed') + 1 || 1

  return {
    userId,
    steps,
    currentStep,
    complianceScore,
    dfeActive: dfeStatus?.dfeActive || false,
    lastCheck: new Date(),
    criticalAlerts: dfeStatus?.notifications.filter((n) => n.type === 'critical' || n.type === 'deadline').length || 0,
  }
}

/**
 * Ejecuta monitoreo proactivo del DFE y envía alertas
 */
export async function runProactiveDFEMonitoring(userId: string): Promise<{
  alertsSent: number
  criticalAlerts: number
}> {
  const supabase = await createClient()

  // Obtener CUIT del usuario
  const { data: user } = await supabase
    .from('users')
    .select('cuit, whatsapp')
    .eq('id', userId)
    .single()

  if (!user?.cuit) {
    return { alertsSent: 0, criticalAlerts: 0 }
  }

  // Monitorear DFE
  const dfeStatus = await monitorDFEStatus(userId, user.cuit)

  let alertsSent = 0
  let criticalAlerts = 0

  // Enviar alertas para notificaciones críticas
  for (const notification of dfeStatus.notifications) {
    if (notification.status === 'pending' && (notification.type === 'critical' || notification.type === 'deadline')) {
      const alert = generateProactiveAlert(notification)

      if (alert.actionRequired && user.whatsapp) {
        const operator = getWhatsAppOperator()
        await operator.sendWhatsAppMessage(user.whatsapp, alert.message)
        alertsSent++
        criticalAlerts++
      }
    }
  }

  // Guardar estado del monitoreo
  await supabase.from('agent_logs').insert({
    user_id: userId,
    tipo_evento: 'compliance_check',
    metadata: {
      dfe_active: dfeStatus.dfeActive,
      notifications_count: dfeStatus.notifications.length,
      compliance_score: dfeStatus.complianceScore,
      alerts_sent: alertsSent,
      last_check: dfeStatus.lastCheck.toISOString(),
    },
  })

  return { alertsSent, criticalAlerts }
}

/**
 * Obtiene título del paso según tipo de validación
 */
function getStepTitle(tipo: string): string {
  switch (tipo) {
    case 'RG_4290':
      return 'Validar CUIT y Condición IVA'
    case 'RG_4291':
      return 'Habilitar Facturación Electrónica'
    case 'RG_4292':
      return 'Actualizar Domicilio Fiscal'
    case 'RG_4280':
      return 'Configurar Domicilio Fiscal Electrónico'
    default:
      return 'Cumplimiento Fiscal'
  }
}

/**
 * Obtiene URL de la normativa
 */
function getRegulationURL(tipo: string): string {
  switch (tipo) {
    case 'RG_4290':
      return 'https://www.afip.gob.ar/fe/ayuda/regimen-general.asp'
    case 'RG_4291':
      return 'https://www.afip.gob.ar/fe/ayuda/'
    case 'RG_4292':
      return 'https://www.afip.gob.ar/autonomos/domicilio-fiscal/'
    case 'RG_4280':
      return 'https://www.afip.gob.ar/dfe/'
    default:
      return 'https://www.afip.gob.ar/'
  }
}

/**
 * Calcula score de cumplimiento (0-100)
 */
function calculateComplianceScore(
  results: ComplianceCheckResult[],
  dfeStatus: { complianceScore: number } | null
): number {
  let score = 0
  const totalSteps = results.length

  // Score basado en validaciones completadas
  const completedSteps = results.filter((r) => r.estado === 'validado').length
  score = (completedSteps / totalSteps) * 80 // 80% del score viene de validaciones

  // Score basado en DFE (20% del score)
  if (dfeStatus) {
    score += (dfeStatus.complianceScore / 100) * 20
  } else {
    score += 20 // Si no hay DFE configurado, asumimos que está bien
  }

  return Math.round(score)
}

/**
 * Marca un paso del wizard como completado
 */
export async function completeWizardStep(
  userId: string,
  stepId: string
): Promise<{ success: boolean; newState?: AFIPWizardState }> {
  const supabase = await createClient()

  // Actualizar estado en base de datos
  // Por ahora, recreamos el wizard para obtener el estado actualizado
  const newState = await createAFIPWizard(userId)

  // Marcar paso como completado
  const step = newState.steps.find((s) => s.id === stepId)
  if (step) {
    step.status = 'completed'
    step.completedAt = new Date()

    // Guardar en logs
    await supabase.from('agent_logs').insert({
      user_id: userId,
      tipo_evento: 'compliance_step_completed',
      metadata: {
        step_id: stepId,
        regulation: step.regulation,
        completed_at: step.completedAt.toISOString(),
      },
    })
  }

  return { success: true, newState }
}













