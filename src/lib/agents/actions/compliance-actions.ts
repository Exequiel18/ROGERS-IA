/**
 * Acciones del Agente Fiscal
 * Verifica Domicilio Fiscal Electrónico y envía alertas proactivas
 */

import { getComplianceEngine } from '@/lib/afip/compliance-engine'
import { getWhatsAppOperator } from './whatsapp-operator'
import { createClient } from '@/lib/supabase/server'

export interface ComplianceCheckResult {
  userId: string
  dfeStatus: 'ok' | 'warning' | 'error'
  message?: string
  alertSent?: boolean
}

/**
 * Agente Fiscal - Monitorea y alerta sobre cumplimiento
 */
export class ComplianceActions {
  private complianceEngine = getComplianceEngine()
  private whatsappOperator = getWhatsAppOperator()

  /**
   * Verifica Domicilio Fiscal Electrónico y envía alerta si es necesario
   */
  async checkAndAlertDFE(userId: string): Promise<ComplianceCheckResult> {
    try {
      // 1. Verificar estado de DFE
      const complianceStatus = await this.complianceEngine.getComplianceStatus(
        userId
      )

      const dfeRecord = complianceStatus.find(
        (r) => r.tipo_validacion === 'RG_4280'
      )

      // 2. Determinar estado
      let dfeStatus: 'ok' | 'warning' | 'error' = 'ok'
      let message = ''

      if (!dfeRecord) {
        dfeStatus = 'error'
        message =
          'DFE no configurado. Debes configurar tu Domicilio Fiscal Electrónico.'
      } else if (dfeRecord.estado === 'requiere_accion') {
        dfeStatus = 'warning'
        message =
          'DFE requiere atención. Hay notificaciones pendientes o configuración incompleta.'
      } else if (dfeRecord.estado === 'error') {
        dfeStatus = 'error'
        message = 'Error en configuración de DFE. Revisa tu configuración.'
      } else {
        message = 'DFE configurado correctamente.'
      }

      // 3. Enviar alerta si es necesario
      let alertSent = false
      if (dfeStatus !== 'ok') {
        alertSent = await this.sendDFEAlert(userId, message, dfeStatus)
      }

      // 4. Registrar verificación
      const supabase = await createClient()
      await supabase.from('agent_logs').insert({
        user_id: userId,
        tipo_evento: 'compliance_check',
        metadata: {
          tipo_validacion: 'RG_4280',
          estado: dfeStatus,
          message,
          alertSent,
        },
      })

      return {
        userId,
        dfeStatus,
        message,
        alertSent,
      }
    } catch (error: any) {
      console.error('Error verificando DFE:', error)
      return {
        userId,
        dfeStatus: 'error',
        message: `Error: ${error.message}`,
        alertSent: false,
      }
    }
  }

  /**
   * Envía alerta de DFE por WhatsApp
   */
  private async sendDFEAlert(
    userId: string,
    message: string,
    status: 'warning' | 'error'
  ): Promise<boolean> {
    try {
      const supabase = await createClient()

      // Obtener WhatsApp del dueño
      const { data: owner } = await supabase
        .from('users')
        .select('whatsapp, nombre')
        .eq('id', userId)
        .single()

      if (!owner?.whatsapp) {
        console.warn('Dueño sin WhatsApp configurado')
        return false
      }

      // Construir mensaje de alerta
      const alertMessage = this.buildDFEAlertMessage(message, status)

      // Enviar por WhatsApp
      const sent = await this.whatsappOperator.sendWhatsAppMessage(
        owner.whatsapp,
        alertMessage
      )

      return sent
    } catch (error) {
      console.error('Error enviando alerta DFE:', error)
      return false
    }
  }

  /**
   * Construye mensaje de alerta DFE
   * MEJORADO: Vende tranquilidad legal, no solo alerta
   */
  private buildDFEAlertMessage(
    message: string,
    status: 'warning' | 'error'
  ): string {
    const emoji = status === 'error' ? '🚨' : '⚠️'
    const urgency = status === 'error' ? 'URGENTE' : 'IMPORTANTE'

    return `${emoji} ALERTA FISCAL - ${urgency}

${message}

🛡️ NO TE PREOCUPES - ROGERS IA TE PROTEGE

Acción requerida:
1. Ingresa a tu dashboard
2. Ve a Configuración Fiscal
3. Completa el Wizard de Cumplimiento

ROGERS IA no solo te alerta. Te guía paso a paso para que nunca tengas problemas con AFIP/ARCA.

Tu operador proactivo - Protegiendo tu patrimonio 24/7`
  }

  /**
   * Ejecuta verificación completa de cumplimiento
   */
  async runFullComplianceCheck(userId: string): Promise<{
    results: any[]
    alertsSent: number
  }> {
    const results = await this.complianceEngine.runFullComplianceCheck(userId)
    let alertsSent = 0

    // Verificar DFE específicamente
    const dfeCheck = await this.checkAndAlertDFE(userId)
    if (dfeCheck.alertSent) {
      alertsSent++
    }

    return {
      results,
      alertsSent,
    }
  }
}

/**
 * Instancia singleton
 */
let complianceActionsInstance: ComplianceActions | null = null

export function getComplianceActions(): ComplianceActions {
  if (!complianceActionsInstance) {
    complianceActionsInstance = new ComplianceActions()
  }
  return complianceActionsInstance
}


