/**
 * Activador Agéntico - Modo Always-On
 * Conecta todos los agentes y los pone en modo proactivo
 * Resuelve el "Problema del Contexto" dando acceso total a knowledge_base
 */

import { getN8NOrchestrator } from './orchestrator'
import { getOrchestrator } from '@/lib/agents/orchestrator'
import { getWhatsAppOperator } from '@/lib/agents/actions/whatsapp-operator'
import { getComplianceActions } from '@/lib/agents/actions/compliance-actions'
import { getMarketingAuthorityAgent } from '@/lib/agents/config/marketing-authority'
import { getTreasurerActions } from '@/lib/agents/actions/treasurer-actions'
import { getContextEngine } from '@/lib/ai/context-engine'
import { createClient } from '@/lib/supabase/server'
import { createClient as createDirectClient } from '@supabase/supabase-js'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/lib/supabase/types'
import { runProactiveDFEMonitoring } from '@/lib/compliance/afip-wizard'
import { generateHologramScript } from '@/lib/agents/marketing-hologram'

export interface AgenticSystemStatus {
  orchestrator: 'active' | 'inactive'
  whatsappOperator: 'active' | 'inactive'
  complianceAgent: 'active' | 'inactive'
  marketingAgent: 'active' | 'inactive'
  treasurerAgent: 'active' | 'inactive'
  contextEngine: 'active' | 'inactive'
  n8nConnection: 'connected' | 'disconnected'
  knowledgeBase: {
    totalItems: number
    lastUpdate: Date | null
  }
}

/**
 * Activador del Sistema Agéntico
 * Pone todos los agentes en modo Always-On
 */
export class AgenticActivator {
  private status: AgenticSystemStatus = {
    orchestrator: 'inactive',
    whatsappOperator: 'inactive',
    complianceAgent: 'inactive',
    marketingAgent: 'inactive',
    treasurerAgent: 'inactive',
    contextEngine: 'inactive',
    n8nConnection: 'disconnected',
    knowledgeBase: {
      totalItems: 0,
      lastUpdate: null,
    },
  }

  /**
   * Crea cliente de Supabase (intenta con cookies, si falla usa cliente directo)
   */
  private async getSupabaseClient(): Promise<SupabaseClient<Database>> {
    try {
      // Intentar usar cliente con cookies (para API routes)
      return await createClient()
    } catch {
      // Si falla (scripts sin cookies), crear cliente directo
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

      if (!supabaseUrl || !supabaseKey) {
        throw new Error(
          'Variables de entorno de Supabase faltantes. ' +
          'Verificar NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY (o NEXT_PUBLIC_SUPABASE_ANON_KEY)'
        )
      }

      return createDirectClient<Database>(supabaseUrl, supabaseKey)
    }
  }

  /**
   * Activa el sistema agéntico completo
   */
  async activate(): Promise<{
    success: boolean
    status: AgenticSystemStatus
    errors?: string[]
  }> {
    const errors: string[] = []

    try {
      // 1. Verificar Context Engine (CRÍTICO - Resuelve Problema del Contexto)
      const contextEngine = getContextEngine()
      this.status.contextEngine = 'active'

      // 2. Verificar Knowledge Base
      const supabase = await this.getSupabaseClient()
      const { data: knowledgeItems, error: kbError } = await supabase
        .from('knowledge_base')
        .select('id, updated_at')
        .order('updated_at', { ascending: false })
        .limit(1)

      if (kbError) {
        errors.push(`Error accediendo knowledge_base: ${kbError.message}`)
      } else {
        this.status.knowledgeBase = {
          totalItems: knowledgeItems?.length || 0,
          lastUpdate: knowledgeItems?.[0]?.updated_at
            ? new Date(knowledgeItems[0].updated_at)
            : null,
        }
      }

      // 3. Activar Orquestador n8n
      try {
        const n8nOrchestrator = getN8NOrchestrator()
        const triggers = n8nOrchestrator.getRegisteredTriggers()
        if (triggers.length > 0) {
          this.status.orchestrator = 'active'
          this.status.n8nConnection = 'connected'
        } else {
          errors.push('No hay triggers registrados en n8n')
        }
      } catch (error: any) {
        errors.push(`Error activando orquestador n8n: ${error.message}`)
      }

      // 4. Activar Agente Operador WhatsApp
      try {
        const whatsappOperator = getWhatsAppOperator()
        this.status.whatsappOperator = 'active'
      } catch (error: any) {
        errors.push(`Error activando WhatsApp Operator: ${error.message}`)
      }

      // 5. Activar Agente Fiscal
      try {
        const complianceActions = getComplianceActions()
        this.status.complianceAgent = 'active'
      } catch (error: any) {
        errors.push(`Error activando Compliance Agent: ${error.message}`)
      }

      // 6. Activar Agente Marketing
      try {
        const marketingAgent = getMarketingAuthorityAgent()
        this.status.marketingAgent = 'active'
      } catch (error: any) {
        errors.push(`Error activando Marketing Agent: ${error.message}`)
      }

      // 7. Activar Agente Tesorero
      try {
        const treasurerActions = getTreasurerActions()
        this.status.treasurerAgent = 'active'
      } catch (error: any) {
        errors.push(`Error activando Treasurer Agent: ${error.message}`)
      }

      // 8. Activar Orquestador Central
      try {
        const orchestrator = getOrchestrator()
        this.status.orchestrator = 'active'
      } catch (error: any) {
        errors.push(`Error activando Orchestrator: ${error.message}`)
      }

      // 9. Registrar activación en logs (opcional - solo si hay user_id disponible)
      try {
        // Intentar obtener user_id del contexto si está disponible
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          await supabase.from('agent_logs').insert({
            user_id: user.id,
            tipo_evento: 'compliance_check', // Usar tipo válido según schema
            metadata: {
              event_type: 'agentic_activation',
              status: this.status,
              activated_at: new Date().toISOString(),
              errors: errors.length > 0 ? errors : undefined,
            },
          })
        }
      } catch (logError: any) {
        // No fallar la activación si el log falla
        console.warn('No se pudo registrar log de activación:', logError.message)
      }

      return {
        success: errors.length === 0,
        status: this.status,
        errors: errors.length > 0 ? errors : undefined,
      }
    } catch (error: any) {
      errors.push(`Error crítico en activación: ${error.message}`)
      return {
        success: false,
        status: this.status,
        errors,
      }
    }
  }

  /**
   * Ejecuta tareas proactivas programadas
   */
  async executeScheduledTasks(): Promise<{
    dfeChecks: number
    contentGenerated: number
    errors: string[]
  }> {
    const errors: string[] = []
    let dfeChecks = 0
    let contentGenerated = 0

    try {
      const supabase = await createClient()

      // 1. Monitoreo DFE proactivo (todos los usuarios activos)
      const { data: activeUsers } = await supabase
        .from('users')
        .select('id')
        .not('cuit', 'is', null)

      if (activeUsers) {
        for (const user of activeUsers) {
          try {
            const result = await runProactiveDFEMonitoring(user.id)
            dfeChecks++
            if (result.criticalAlerts > 0) {
              // Alertas enviadas automáticamente
            }
          } catch (error: any) {
            errors.push(`Error monitoreando DFE para usuario ${user.id}: ${error.message}`)
          }
        }
      }

      // 2. Generación de contenido marketing (basado en dolores detectados)
      try {
        const marketingAgent = getMarketingAuthorityAgent()
        // Obtener usuarios activos
        const supabase = await this.getSupabaseClient()
        const { data: users } = await supabase.from('users').select('id').limit(5)

        if (users) {
          for (const user of users) {
            try {
              await generateHologramScript(user.id, 'youtube')
              contentGenerated++
            } catch (error: any) {
              errors.push(`Error generando contenido para usuario ${user.id}: ${error.message}`)
            }
          }
        }
      } catch (error: any) {
        errors.push(`Error en generación de contenido: ${error.message}`)
      }

      return {
        dfeChecks,
        contentGenerated,
        errors,
      }
    } catch (error: any) {
      errors.push(`Error ejecutando tareas programadas: ${error.message}`)
      return {
        dfeChecks,
        contentGenerated,
        errors,
      }
    }
  }

  /**
   * Obtiene estado actual del sistema
   */
  getStatus(): AgenticSystemStatus {
    return { ...this.status }
  }

  /**
   * Verifica que todas las conexiones estén activas
   */
  async verifyConnections(): Promise<{
    supabase: boolean
    mercadopago: boolean
    whatsapp: boolean
    n8n: boolean
    openai: boolean
  }> {
    const results = {
      supabase: false,
      mercadopago: false,
      whatsapp: false,
      n8n: false,
      openai: false,
    }

    // Verificar Supabase
    try {
      const supabase = await this.getSupabaseClient()
      const { error } = await supabase.from('users').select('id').limit(1)
      results.supabase = !error
    } catch {
      results.supabase = false
    }

    // Verificar Mercado Pago (verificar que existe access token)
    results.mercadopago = !!process.env.MERCADOPAGO_ACCESS_TOKEN

    // Verificar WhatsApp (verificar que existe access token)
    results.whatsapp = !!process.env.WHATSAPP_ACCESS_TOKEN

    // Verificar n8n (intentar conectar)
    try {
      const n8nOrchestrator = getN8NOrchestrator()
      const triggers = n8nOrchestrator.getRegisteredTriggers()
      results.n8n = triggers.length > 0
    } catch {
      results.n8n = false
    }

    // Verificar OpenAI (verificar que existe API key)
    results.openai = !!process.env.OPENAI_API_KEY

    return results
  }
}

/**
 * Instancia singleton del activador
 */
let activatorInstance: AgenticActivator | null = null

export function getAgenticActivator(): AgenticActivator {
  if (!activatorInstance) {
    activatorInstance = new AgenticActivator()
  }
  return activatorInstance
}









