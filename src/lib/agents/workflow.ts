/**
 * Vercel Workflow para Persistencia y Durabilidad
 * Procesos largos (auditorías) no se cortan por timeout
 * Reanudación automática si hay interrupción
 */

// Vercel Workflow - Para producción, usar @vercel/workflows
// Por ahora, implementamos estructura similar para persistencia
import { getToolLoopAgent } from './engine'
import { createClient } from '@/lib/supabase/server'

/**
 * Workflow para procesos largos (AI Audit, análisis de SaaS Sprawl)
 * Usa Vercel Workflow para persistencia
 * TODO: Instalar @vercel/workflows para producción
 */
// Por ahora, implementamos como función normal (Vercel Workflows no está instalado)
async function longRunningWorkflowInternal(
  { userId, taskType, params }: { userId: string; taskType: string; params: Record<string, unknown> }
) {
  const agent = getToolLoopAgent()
  const supabase = await createClient()

  // Guardar estado inicial
  await supabase.from('agent_logs').insert({
    user_id: userId,
    tipo_evento: 'workflow_started',
    metadata: {
      task_type: taskType,
      params,
      started_at: new Date().toISOString(),
    },
  })

  // Ejecutar tarea según tipo
  let result
  switch (taskType) {
    case 'ai_audit':
      {
        const { getValueAuditorAgent } = await import('./aitp/value-auditor')
        const auditor = getValueAuditorAgent()
        result = await auditor.performValueAudit(userId, params)
      }
      break

    case 'saas_sprawl_analysis':
      {
        const { getValueAuditorAgent } = await import('./aitp/value-auditor')
        const auditor = getValueAuditorAgent()
        result = await auditor.performValueAudit(userId, params)
      }
      break

    case 'qualify_lead':
      result = await agent.execute(
        userId,
        `Califica el lead con ID ${params.clientId}. Analiza la conversación y calcula el scoring determinista.`,
        params.conversationHistory as Array<{ role: 'user' | 'assistant'; content: string }>
      )
      break

    default:
      result = { error: 'Tipo de tarea no reconocido' }
  }

  // Guardar resultado final
  await supabase.from('agent_logs').insert({
    user_id: userId,
    tipo_evento: 'workflow_completed',
    metadata: {
      task_type: taskType,
      result,
      completed_at: new Date().toISOString(),
    },
  })

  return result
}

/**
 * Inicia un workflow de proceso largo
 * En producción, esto se ejecutaría en Vercel Workflow
 * Por ahora, ejecutamos directamente pero con estructura de workflow
 */
export async function startLongRunningWorkflow(
  userId: string,
  taskType: 'ai_audit' | 'saas_sprawl_analysis' | 'qualify_lead',
  params: Record<string, unknown>
) {
  return await longRunningWorkflowInternal({
    userId,
    taskType,
    params,
  })
}

