/**
 * Agentes Mejorados - Conectados con Acciones Reales
 * Estos agentes usan las acciones que se conectan con APIs externas
 */

import { getWhatsAppOperator } from './actions/whatsapp-operator'
import { getTreasurerActions } from './actions/treasurer-actions'
import { getComplianceActions } from './actions/compliance-actions'
import { getContextEngine } from '@/lib/ai/context-engine'
import type { AgentTask, AgentResult } from './types'

/**
 * Agente Operador Mejorado - Conectado con WhatsApp real
 */
export async function executeWhatsAppOperatorTask(
  task: AgentTask
): Promise<AgentResult> {
  const operator = getWhatsAppOperator()
  const { userId, clientId, message } = task.metadata as any

  try {
    const response = await operator.processMessage(userId, clientId, {
      from: message.from,
      message: message.text,
      messageId: message.id,
      timestamp: new Date().toISOString(),
    })

    return {
      taskId: task.id,
      agentRole: 'developer',
      status: response.sent ? 'completed' : 'error',
      output: {
        messageSent: response.sent,
        requiresHandoff: response.requiresHandoff,
        contextUsed: response.contextUsed,
      },
      bmadCompliant: true,
    }
  } catch (error: any) {
    return {
      taskId: task.id,
      agentRole: 'developer',
      status: 'error',
      error: error.message,
      bmadCompliant: false,
    }
  }
}

/**
 * Agente Tesorero Mejorado - Genera pagos reales
 */
export async function executeTreasurerTask(
  task: AgentTask
): Promise<AgentResult> {
  const treasurer = getTreasurerActions()
  const { userId, clientId, monto, descripcion, tipo, clientWhatsApp } =
    task.metadata as any

  try {
    const result = await treasurer.generateAndSendPayment({
      userId,
      clientId,
      monto,
      descripcion,
      tipo: tipo || 'seña',
      clientWhatsApp,
    })

    return {
      taskId: task.id,
      agentRole: 'treasurer',
      status: result.success ? 'completed' : 'error',
      output: {
        paymentLink: result.paymentLink,
        preferenceId: result.preferenceId,
        messageSent: result.messageSent,
      },
      error: result.error,
      bmadCompliant: true,
    }
  } catch (error: any) {
    return {
      taskId: task.id,
      agentRole: 'treasurer',
      status: 'error',
      error: error.message,
      bmadCompliant: false,
    }
  }
}

/**
 * Agente Fiscal Mejorado - Verifica y alerta
 */
export async function executeComplianceTask(
  task: AgentTask
): Promise<AgentResult> {
  const compliance = getComplianceActions()
  const { userId } = task.metadata as any

  try {
    const result = await compliance.checkAndAlertDFE(userId)

    return {
      taskId: task.id,
      agentRole: 'compliance',
      status: result.dfeStatus === 'ok' ? 'completed' : 'working',
      output: {
        dfeStatus: result.dfeStatus,
        message: result.message,
        alertSent: result.alertSent,
      },
      bmadCompliant: true,
    }
  } catch (error: any) {
    return {
      taskId: task.id,
      agentRole: 'compliance',
      status: 'error',
      error: error.message,
      bmadCompliant: false,
    }
  }
}

/**
 * Conecta agente con Context Engine
 */
export async function executeWithContext(
  task: AgentTask,
  userMessage: string,
  userId: string
): Promise<{
  context: any
  response: AgentResult
}> {
  const contextEngine = getContextEngine()

  // Obtener contexto usando RAG
  const context = await contextEngine.buildFullContext(userMessage, userId)

  // Ejecutar tarea con contexto
  let response: AgentResult

  switch (task.agentRole) {
    case 'developer':
      response = await executeWhatsAppOperatorTask(task)
      break
    case 'treasurer':
      response = await executeTreasurerTask(task)
      break
    case 'compliance':
      response = await executeComplianceTask(task)
      break
    default:
      response = {
        taskId: task.id,
        agentRole: task.agentRole,
        status: 'error',
        error: 'Agent role not supported',
        bmadCompliant: false,
      }
  }

  return {
    context,
    response,
  }
}














