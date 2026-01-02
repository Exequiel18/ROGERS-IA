/**
 * ToolLoopAgent - Motor Agéntico Autónomo
 * AI SDK 6 de Vercel con ToolLoopAgent
 * Opera hasta 20 pasos automáticos antes de detenerse
 * El usuario solo da el OK final en el celular
 */

import { generateText, tool } from 'ai'
import { openai } from '@ai-sdk/openai'
import { getContextEngine } from '@/lib/ai/context-engine'
import { createClient } from '@/lib/supabase/server'
import { getTreasurerActions } from './actions/treasurer-actions'
import { getComplianceActions } from './actions/compliance-actions'
import { calculateDeterministicScore } from '@/lib/services/scoring'
import { getProactiveHandoffService } from '@/lib/services/proactive-handoff'
import { getValueAuditorAgent } from './aitp/value-auditor'
import { z } from 'zod'

/**
 * ToolLoopAgent - Agente autónomo que razona y actúa
 * Hasta 20 pasos automáticos antes de detenerse
 */
export class ToolLoopAgent {
  private contextEngine = getContextEngine()
  private maxSteps = 20

  /**
   * Ejecuta el bucle de herramientas automáticamente
   */
  async execute(
    userId: string,
    initialPrompt: string,
    conversationHistory?: Array<{ role: 'user' | 'assistant'; content: string }>
  ): Promise<{
    result: string
    steps: number
    toolsUsed: string[]
    needsApproval: boolean
    approvalRequest?: {
      tool: string
      params: Record<string, unknown>
      message: string
    }
  }> {
    // 1. Obtener contexto RAG
    const context = await this.contextEngine.buildFullContext(
      initialPrompt,
      userId,
      conversationHistory
    )

    // 2. Definir herramientas disponibles
    const tools = this.defineTools(userId)

    // 3. Ejecutar bucle de herramientas (hasta 20 pasos)
    const result = await generateText({
      model: openai('gpt-4o-mini'),
      system: context.systemPrompt + '\n\nEres ROGERS IA, un operador agéntico proactivo. Razona y actúa automáticamente. Solo pide aprobación para acciones sensibles (pagos, borrados, deploys).',
      prompt: context.userPrompt,
      tools,
      maxSteps: this.maxSteps,
      onStepFinish: async (step) => {
        // Log de cada paso
        console.log(`Paso ${step.stepType}: ${step.toolCalls?.length || 0} herramientas llamadas`)
      },
    })

    // 4. Extraer herramientas usadas
    const toolsUsed = result.steps
      .flatMap((step) => step.toolCalls?.map((call) => call.toolName) || [])
      .filter((tool, index, self) => self.indexOf(tool) === index)

    // 5. Verificar si necesita aprobación
    const needsApproval = result.steps.some((step) =>
      step.toolCalls?.some((call) => call.needsApproval)
    )

    let approvalRequest
    if (needsApproval) {
      const lastStep = result.steps[result.steps.length - 1]
      const lastToolCall = lastStep.toolCalls?.find((call) => call.needsApproval)
      if (lastToolCall) {
        approvalRequest = {
          tool: lastToolCall.toolName,
          params: lastToolCall.args as Record<string, unknown>,
          message: `¿Autorizás esta acción?`,
        }
      }
    }

    return {
      result: result.text,
      steps: result.steps.length,
      toolsUsed,
      needsApproval,
      approvalRequest,
    }
  }

  /**
   * Define todas las herramientas disponibles
   */
  private defineTools(userId: string) {
    return {
      // Herramienta: Calificar Lead
      qualify_lead: tool({
        description: 'Califica un lead usando Scoring Determinista. Analiza dolor, capacidad de pago, facilidad y riesgo.',
        parameters: z.object({
          clientId: z.string().describe('ID del cliente a calificar'),
          conversationText: z.string().describe('Texto de la conversación para analizar'),
        }),
        execute: async ({ clientId, conversationText }) => {
          const supabase = await createClient()
          const { data: client } = await supabase
            .from('clients')
            .select('*')
            .eq('id', clientId)
            .single()

          if (!client) {
            return { error: 'Cliente no encontrado' }
          }

          // Calcular scoring determinista
          const scoring = calculateDeterministicScore({
            dolor: this.detectPainLevel(conversationText),
            pago: client.score_calificacion || 50,
            facilidad: 80,
            riesgo: 20,
          })

          // Actualizar score del cliente
          await supabase
            .from('clients')
            .update({ score_calificacion: scoring.scoreTotal })
            .eq('id', clientId)

          return {
            score: scoring.scoreTotal,
            breakdown: scoring.scoreBreakdown,
            recommendation: scoring.scoreTotal > 70 ? 'Priorizar contacto inmediato' : scoring.scoreTotal > 50 ? 'Incluir en nurturing' : 'Mantener en base',
          }
        },
      }),

      // Herramienta: Generar Link de Pago (SENSIBLE - necesita aprobación)
      generate_payment_link: tool({
        description: 'Genera un link de pago de Mercado Pago en ARS. REQUIERE APROBACIÓN.',
        parameters: z.object({
          clientId: z.string().describe('ID del cliente'),
          amount: z.number().describe('Monto en ARS'),
          description: z.string().describe('Descripción del pago'),
          valueUnitType: z.enum(['seña_cobrada', 'turno_confirmado', 'lead_calificado']).describe('Tipo de Unidad de Valor'),
        }),
        needsApproval: true, // ⚠️ REQUIERE APROBACIÓN
        execute: async ({ clientId, amount, description, valueUnitType }) => {
          const treasurer = getTreasurerActions()
          const supabase = await createClient()

          const { data: client } = await supabase
            .from('clients')
            .select('whatsapp, user_id')
            .eq('id', clientId)
            .single()

          if (!client) {
            return { error: 'Cliente no encontrado' }
          }

          const result = await treasurer.generateAndSendPayment({
            userId: client.user_id,
            clientId,
            monto: amount,
            descripcion: description,
            tipo: valueUnitType === 'seña_cobrada' ? 'seña' : 'venta_completa',
            clientWhatsApp: client.whatsapp,
          })

          return {
            success: result.success,
            paymentLink: result.paymentLink,
            preferenceId: result.preferenceId,
          }
        },
      }),

      // Herramienta: Verificar DFE
      check_dfe_status: tool({
        description: 'Verifica el estado del Domicilio Fiscal Electrónico (RG 4280) y envía alertas si es necesario.',
        parameters: z.object({
          userId: z.string().describe('ID del usuario'),
        }),
        execute: async ({ userId }) => {
          const compliance = getComplianceActions()
          const result = await compliance.checkAndAlertDFE(userId)

          return {
            status: result.dfeStatus,
            message: result.message,
            alertSent: result.alertSent,
          }
        },
      }),

      // Herramienta: Enviar Mensaje WhatsApp
      send_whatsapp_message: tool({
        description: 'Envía un mensaje por WhatsApp Business API.',
        parameters: z.object({
          to: z.string().describe('Número de WhatsApp (formato: +5491112345678)'),
          message: z.string().describe('Mensaje a enviar'),
        }),
        execute: async ({ to, message }) => {
          const { getWhatsAppOperator } = await import('./actions/whatsapp-operator')
          const operator = getWhatsAppOperator()
          const sent = await operator.sendWhatsAppMessage(to, message)

          return {
            sent,
            messageId: sent ? `msg-${Date.now()}` : undefined,
          }
        },
      }),

      // Herramienta: Analizar SaaS Sprawl
      analyze_saas_sprawl: tool({
        description: 'Analiza el SaaS Sprawl del cliente y calcula ahorro potencial con ROGERS IA.',
        parameters: z.object({
          userId: z.string().describe('ID del usuario'),
          currentTools: z.array(z.object({
            name: z.string(),
            monthlyCost: z.number(),
            purpose: z.string(),
          })).optional().describe('Lista de herramientas actuales'),
        }),
        execute: async ({ userId, currentTools }) => {
          const auditor = getValueAuditorAgent()
          const report = await auditor.performValueAudit(userId, {
            currentTools: currentTools || [],
          })

          return {
            totalAnnualCost: report.saasSprawl.totalAnnualCost,
            potentialSavings: report.saasSprawl.potentialSavings,
            roi: report.saasSprawl.roi,
            explorationMilestone: report.explorationMilestone,
            financialQualification: report.financialQualification,
          }
        },
      }),

      // Herramienta: Crear Unidad de Valor
      create_value_unit: tool({
        description: 'Crea una Unidad de Valor (seña, turno, lead calificado) sin generar pago.',
        parameters: z.object({
          clientId: z.string().describe('ID del cliente'),
          valueUnitType: z.enum(['seña_cobrada', 'turno_confirmado', 'lead_calificado']).describe('Tipo de Unidad de Valor'),
          amount: z.number().optional().describe('Monto en ARS (opcional)'),
        }),
        execute: async ({ clientId, valueUnitType, amount }) => {
          const supabase = await createClient()
          const { data: client } = await supabase
            .from('clients')
            .select('user_id')
            .eq('id', clientId)
            .single()

          if (!client) {
            return { error: 'Cliente no encontrado' }
          }

          const { data: valueUnit } = await supabase
            .from('valor_tracking')
            .insert({
              user_id: client.user_id,
              client_id: clientId,
              tipo: valueUnitType === 'seña_cobrada' ? 'seña' : valueUnitType === 'turno_confirmado' ? 'turno_confirmado' : 'venta_completa',
              monto: amount || 0,
              estado: 'pendiente',
            })
            .select()
            .single()

          return {
            valueUnitId: valueUnit?.id,
            type: valueUnitType,
            status: 'created',
          }
        },
      }),

      // Herramienta: Handoff Humano (si scoring > 70%)
      trigger_handoff: tool({
        description: 'Ejecuta handoff humano proactivo si el scoring es > 70%. Optimizado para <1 segundo.',
        parameters: z.object({
          userId: z.string().describe('ID del usuario'),
          clientId: z.string().describe('ID del cliente'),
          clientScore: z.number().describe('Score del cliente'),
          lastMessage: z.string().describe('Último mensaje del cliente'),
        }),
        execute: async ({ userId, clientId, clientScore, lastMessage }) => {
          if (clientScore < 70) {
            return { executed: false, reason: 'Score insuficiente para handoff' }
          }

          const handoffService = getProactiveHandoffService()
          const result = await handoffService.detectAndExecuteHandoff({
            userId,
            clientId,
            clientScore,
            conversationContext: {
              lastMessage,
              messageHistory: [],
            },
            detectedAt: new Date(),
          })

          return {
            executed: result.executed,
            handoffTime: result.handoffTime,
            alertSent: result.alertSent,
            iaPaused: result.iaPaused,
          }
        },
      }),
    }
  }

  /**
   * Detecta nivel de dolor en mensaje
   */
  private detectPainLevel(message: string): number {
    const lowerMessage = message.toLowerCase()
    let painLevel = 50

    if (
      lowerMessage.includes('no tengo tiempo') ||
      lowerMessage.includes('estoy saturado') ||
      lowerMessage.includes('urgente')
    ) {
      painLevel = 85
    } else if (
      lowerMessage.includes('difícil') ||
      lowerMessage.includes('complicado') ||
      lowerMessage.includes('lento')
    ) {
      painLevel = 65
    }

    return painLevel
  }
}

/**
 * Instancia singleton del ToolLoopAgent
 */
let toolLoopAgentInstance: ToolLoopAgent | null = null

export function getToolLoopAgent(): ToolLoopAgent {
  if (!toolLoopAgentInstance) {
    toolLoopAgentInstance = new ToolLoopAgent()
  }
  return toolLoopAgentInstance
}

