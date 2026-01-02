/**
 * DFE Tranquility - Característica de Tranquilidad
 * Monitoreo proactivo del Domicilio Fiscal Electrónico (RG 4280)
 * Muestra al cliente que está protegido fiscalmente
 */

import { monitorDFEStatus, generateProactiveAlert, hasCriticalNotifications } from '@/lib/afip/dfe-active-monitor'
import { createClient } from '@/lib/supabase/server'
import { getWhatsAppOperator } from '@/lib/agents/actions/whatsapp-operator'
import type { DFEMonitorStatus } from '@/lib/afip/dfe-active-monitor'

export interface DFETranquilityStatus {
  active: boolean
  lastCheck: Date
  notificationsCount: number
  criticalAlerts: number
  complianceScore: number // 0-100
  message: string
  status: 'protected' | 'warning' | 'critical'
}

/**
 * Obtiene el estado de tranquilidad del DFE para mostrar al cliente
 */
export async function getDFETranquilityStatus(userId: string): Promise<DFETranquilityStatus> {
  const supabase = await createClient()

  // Obtener CUIT del usuario
  const { data: user } = await supabase
    .from('users')
    .select('cuit, nombre')
    .eq('id', userId)
    .single()

  if (!user?.cuit) {
    return {
      active: false,
      lastCheck: new Date(),
      notificationsCount: 0,
      criticalAlerts: 0,
      complianceScore: 0,
      message: 'Configura tu CUIT para activar el monitoreo del DFE',
      status: 'warning',
    }
  }

  // Monitorear DFE
  const dfeStatus = await monitorDFEStatus(userId, user.cuit)

  // Determinar estado y mensaje
  let status: 'protected' | 'warning' | 'critical'
  let message: string

  if (hasCriticalNotifications(dfeStatus)) {
    status = 'critical'
    message = `⚠️ Tienes ${dfeStatus.notifications.length} notificación(es) pendiente(s) en tu DFE. Revisa ahora para evitar multas.`
  } else if (dfeStatus.notifications.length > 0) {
    status = 'warning'
    message = `📬 Tienes ${dfeStatus.notifications.length} notificación(es) en tu DFE. Todo bajo control, pero revisa cuando puedas.`
  } else {
    status = 'protected'
    message = `✅ Tu Domicilio Fiscal Electrónico está limpio. ROGERS IA te protege de multas.`
  }

  return {
    active: dfeStatus.dfeActive,
    lastCheck: dfeStatus.lastCheck,
    notificationsCount: dfeStatus.notifications.length,
    criticalAlerts: dfeStatus.notifications.filter((n) => n.type === 'critical' || n.type === 'deadline').length,
    complianceScore: dfeStatus.complianceScore,
    message,
    status,
  }
}

/**
 * Activa el monitoreo proactivo del DFE como característica de tranquilidad
 */
export async function activateDFETranquility(userId: string): Promise<{
  activated: boolean
  status: DFETranquilityStatus
}> {
  const supabase = await createClient()

  // Obtener CUIT
  const { data: user } = await supabase
    .from('users')
    .select('cuit, whatsapp')
    .eq('id', userId)
    .single()

  if (!user?.cuit) {
    throw new Error('CUIT no configurado. Completa el onboarding primero.')
  }

  // Monitorear DFE
  const dfeStatus = await monitorDFEStatus(userId, user.cuit)

  // Enviar alertas si hay notificaciones críticas
  let alertsSent = 0
  if (hasCriticalNotifications(dfeStatus) && user.whatsapp) {
    const operator = getWhatsAppOperator()
    
    for (const notification of dfeStatus.notifications) {
      if (notification.status === 'pending' && (notification.type === 'critical' || notification.type === 'deadline')) {
        const alert = generateProactiveAlert(notification)
        await operator.sendWhatsAppMessage(user.whatsapp, alert.message)
        alertsSent++
      }
    }
  }

  // Guardar estado de activación
  await supabase.from('agent_logs').insert({
    user_id: userId,
    tipo_evento: 'dfe_tranquility_activated',
    metadata: {
      dfe_active: dfeStatus.dfeActive,
      notifications_count: dfeStatus.notifications.length,
      compliance_score: dfeStatus.complianceScore,
      alerts_sent: alertsSent,
      activated_at: new Date().toISOString(),
    },
  })

  const status = await getDFETranquilityStatus(userId)

  return {
    activated: true,
    status,
  }
}

/**
 * Obtiene mensaje de tranquilidad para mostrar en UI
 */
export function getTranquilityMessage(status: DFETranquilityStatus): {
  title: string
  description: string
  icon: string
  color: string
} {
  switch (status.status) {
    case 'protected':
      return {
        title: 'Protegido Fiscalmente',
        description: status.message,
        icon: '✅',
        color: 'green',
      }
    case 'warning':
      return {
        title: 'Atención Requerida',
        description: status.message,
        icon: '⚠️',
        color: 'yellow',
      }
    case 'critical':
      return {
        title: 'Acción Inmediata',
        description: status.message,
        icon: '🚨',
        color: 'red',
      }
    default:
      return {
        title: 'Monitoreo Activo',
        description: 'ROGERS IA está monitoreando tu DFE',
        icon: '🔍',
        color: 'blue',
      }
  }
}













