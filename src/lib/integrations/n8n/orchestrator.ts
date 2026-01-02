/**
 * Orquestador n8n - El Capataz
 * Dispara acciones basadas en triggers externos
 * Conecta triggers con agentes para ejecución proactiva
 */

import { createN8NClient } from '@/lib/n8n/client'
import type { AgentTask } from '@/lib/agents/types'

export interface N8NTrigger {
  type: 'whatsapp' | 'cron' | 'webhook' | 'payment' | 'compliance'
  config: Record<string, unknown>
}

export interface TriggerAction {
  trigger: N8NTrigger
  agentTask: AgentTask
  condition?: (data: unknown) => boolean
}

/**
 * Orquestador n8n que conecta triggers con agentes
 */
export class N8NOrchestrator {
  private n8nClient = createN8NClient()
  private triggerActions: TriggerAction[] = []

  constructor() {
    this.setupDefaultTriggers()
  }

  /**
   * Configura triggers por defecto
   */
  private setupDefaultTriggers(): void {
    // Trigger: WhatsApp - Mensaje recibido
    this.registerTrigger({
      trigger: {
        type: 'whatsapp',
        config: {
          workflowId: 'whatsapp-message-received',
          event: 'message_received',
        },
      },
      agentTask: {
        id: 'whatsapp-operator-action',
        agentRole: 'developer', // Se mapea al Agente Operador
        description: 'Procesar mensaje WhatsApp y responder usando RAG',
        priority: 'high',
        metadata: {
          action: 'whatsapp-process-message',
        },
      },
      condition: (data: any) => {
        // Solo procesar si es un mensaje nuevo
        return data?.type === 'text' && !data?.processed
      },
    })

    // Trigger: Cron - Lunes 9 AM (Reporte semanal)
    this.registerTrigger({
      trigger: {
        type: 'cron',
        config: {
          workflowId: 'weekly-roi-report',
          schedule: '0 9 * * 1', // Lunes 9 AM
        },
      },
      agentTask: {
        id: 'marketing-weekly-report',
        agentRole: 'marketing',
        description: 'Generar y enviar reporte de ROI semanal',
        priority: 'medium',
        metadata: {
          action: 'generate-weekly-report',
        },
      },
    })

    // Trigger: Intención de pago detectada (>70% scoring)
    this.registerTrigger({
      trigger: {
        type: 'payment',
        config: {
          workflowId: 'payment-intent-detected',
          event: 'intent_detected',
        },
      },
      agentTask: {
        id: 'treasurer-generate-payment',
        agentRole: 'treasurer',
        description: 'Generar link de pago cuando se detecta intención (>70% scoring)',
        priority: 'high',
        metadata: {
          action: 'generate-payment-link',
        },
      },
      condition: (data: any) => {
        // Solo si hay intención de compra alta (>70% scoring)
        return (data?.intent === 'compra' || data?.scoring > 70) && 
               (data?.confidence > 0.7 || data?.scoring > 70)
      },
    })

    // Trigger: Validación de Kill Criteria (diario)
    this.registerTrigger({
      trigger: {
        type: 'cron',
        config: {
          workflowId: 'kill-criteria-daily',
          schedule: '0 0 * * *', // Diario a medianoche
        },
      },
      agentTask: {
        id: 'architect-kill-criteria',
        agentRole: 'architect',
        description: 'Validar Kill Criteria y descartar leads muertos',
        priority: 'medium',
        metadata: {
          action: 'validate-kill-criteria',
        },
      },
    })

    // Trigger: Verificación DFE (semanal)
    this.registerTrigger({
      trigger: {
        type: 'compliance',
        config: {
          workflowId: 'dfe-weekly-check',
          schedule: '0 10 * * 1', // Lunes 10 AM
        },
      },
      agentTask: {
        id: 'compliance-dfe-check',
        agentRole: 'compliance',
        description: 'Verificar Domicilio Fiscal Electrónico y enviar alertas',
        priority: 'high',
        metadata: {
          action: 'monitor-dfe',
        },
      },
    })

    // Trigger: Supervisión de código desde Cursor
    this.registerTrigger({
      trigger: {
        type: 'webhook',
        config: {
          workflowId: 'cursor-supervisor',
          event: 'code_supervision',
        },
      },
      agentTask: {
        id: 'cursor-code-supervision',
        agentRole: 'architect',
        description: 'Supervisar código desde Cursor usando agentes MAS',
        priority: 'high',
        metadata: {
          action: 'supervise-code',
        },
      },
    })
  }

  /**
   * Registra un trigger con su acción asociada
   */
  registerTrigger(action: TriggerAction): void {
    this.triggerActions.push(action)
  }

  /**
   * Procesa un trigger recibido desde n8n
   */
  async processTrigger(
    triggerType: N8NTrigger['type'],
    data: unknown
  ): Promise<AgentTask[]> {
    const matchingActions = this.triggerActions.filter(
      (action) =>
        action.trigger.type === triggerType &&
        (!action.condition || action.condition(data))
    )

    const tasks: AgentTask[] = []

    for (const action of matchingActions) {
      // Enriquecer metadata con datos del trigger
      const enrichedTask: AgentTask = {
        ...action.agentTask,
        metadata: {
          ...action.agentTask.metadata,
          triggerData: data,
          triggerType,
        },
      }

      tasks.push(enrichedTask)
    }

    return tasks
  }

  /**
   * Ejecuta workflow de n8n
   */
  async executeWorkflow(
    workflowId: string,
    data?: Record<string, unknown>
  ): Promise<any> {
    return this.n8nClient.executeWorkflow(workflowId, data)
  }

  /**
   * Dispara trigger de WhatsApp
   * MEJORADO: Ejecuta inmediatamente el Agente Operador con Context Engine
   */
  async triggerWhatsAppMessage(messageData: {
    from: string
    message: string
    messageId: string
    userId?: string
    clientId?: string
  }): Promise<AgentTask[]> {
    const tasks = await this.processTrigger('whatsapp', {
      type: 'text',
      from: messageData.from,
      message: messageData.message,
      messageId: messageData.messageId,
      processed: false,
    })

    // Si hay userId y clientId, ejecutar inmediatamente
    if (messageData.userId && messageData.clientId) {
      const { getWhatsAppOperator } = await import('@/lib/agents/actions/whatsapp-operator')
      const operator = getWhatsAppOperator()
      
      // Ejecutar en background (no bloquear)
      operator.processMessage(
        messageData.userId,
        messageData.clientId,
        {
          from: messageData.from,
          message: messageData.message,
          messageId: messageData.messageId,
          timestamp: new Date().toISOString(),
        }
      ).catch((error) => {
        console.error('Error procesando mensaje WhatsApp:', error)
      })
    }

    return tasks
  }

  /**
   * Dispara trigger de pago
   */
  async triggerPaymentIntent(intentData: {
    userId: string
    clientId: string
    intent: string
    confidence: number
    monto?: number
  }): Promise<AgentTask[]> {
    return this.processTrigger('payment', intentData)
  }

  /**
   * Obtiene todos los triggers registrados
   */
  getRegisteredTriggers(): TriggerAction[] {
    return this.triggerActions
  }
}

/**
 * Instancia singleton del orquestador n8n
 */
let n8nOrchestratorInstance: N8NOrchestrator | null = null

export function getN8NOrchestrator(): N8NOrchestrator {
  if (!n8nOrchestratorInstance) {
    n8nOrchestratorInstance = new N8NOrchestrator()
  }
  return n8nOrchestratorInstance
}


