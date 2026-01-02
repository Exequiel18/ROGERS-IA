/**
 * API de Cron Job para Ejecución Continua
 * Vercel Cron ejecuta este endpoint cada 15 minutos
 * Mantiene el sistema siempre activo haciendo investigaciones
 * POST /api/cron/continuous
 */

import { NextRequest, NextResponse } from 'next/server'
import { getResearchAgent } from '@/lib/agents/research-agent'
import { getN8NOrchestrator } from '@/lib/integrations/n8n/orchestrator'
import { createClient } from '@/lib/supabase/server'
import { getToolLoopAgent } from '@/lib/agents/engine'

/**
 * Verifica que la solicitud viene de Vercel Cron
 */
function verifyCronRequest(request: NextRequest): boolean {
  const authHeader = request.headers.get('authorization')
  return authHeader === `Bearer ${process.env.CRON_SECRET}`
}

/**
 * Ejecuta tareas continuas del sistema
 * Llamado por Vercel Cron cada 15 minutos
 */
export async function POST(request: NextRequest) {
  try {
    // Verificar que viene de Vercel Cron
    if (!verifyCronRequest(request)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supabase = await createClient()
    const researchAgent = getResearchAgent()
    const toolLoopAgent = getToolLoopAgent()
    const results: string[] = []

    // 1. Ejecutar investigaciones proactivas
    try {
      const researchResults = await researchAgent.executeAllResearch()
      results.push(`Investigaciones: ${researchResults.length} tareas completadas`)
      
      // Procesar oportunidades encontradas
      for (const result of researchResults) {
        for (const opportunity of result.opportunities) {
          if (opportunity.score >= 70 && opportunity.action === 'qualify_and_contact') {
            // Ejecutar ToolLoopAgent para calificar lead
            try {
              const { data: client } = await supabase
                .from('clients')
                .select('id, user_id')
                .eq('id', opportunity.id)
                .single()

              if (client) {
                // Obtener historial de conversación
                const { data: conversations } = await supabase
                  .from('agent_logs')
                  .select('mensaje_usuario, respuesta_agente')
                  .eq('client_id', client.id)
                  .order('created_at', { ascending: false })
                  .limit(10)

                if (conversations && conversations.length > 0) {
                  const conversationHistory = conversations.map((c) => ({
                    role: 'user' as const,
                    content: c.mensaje_usuario || '',
                  }))

                  await toolLoopAgent.execute(
                    client.user_id,
                    `Califica este lead y genera link de pago si el scoring es > 70%`,
                    conversationHistory
                  )

                  results.push(`Lead ${opportunity.id} calificado automáticamente`)
                }
              }
            } catch (error: any) {
              results.push(`Error calificando lead ${opportunity.id}: ${error.message}`)
            }
          }
        }
      }
    } catch (error: any) {
      results.push(`Error en investigaciones: ${error.message}`)
    }

    // 2. Verificar y procesar leads con scoring alto sin seguimiento
    try {
      const { data: highScoreLeads } = await supabase
        .from('clients')
        .select('id, user_id, score_calificacion, nombre')
        .gte('score_calificacion', 70)
        .is('ultimo_contacto', null)
        .limit(5)

      if (highScoreLeads && highScoreLeads.length > 0) {
        for (const lead of highScoreLeads) {
          // Iniciar proceso de seguimiento automático
          const { data: conversations } = await supabase
            .from('agent_logs')
            .select('mensaje_usuario, respuesta_agente')
            .eq('client_id', lead.id)
            .order('created_at', { ascending: false })
            .limit(5)
            .single()

          if (conversations) {
            await toolLoopAgent.execute(
              lead.user_id,
              `Este lead tiene score alto (${lead.score_calificacion}). Genera link de pago y envía seguimiento por WhatsApp.`,
              [
                {
                  role: 'user',
                  content: conversations.mensaje_usuario || '',
                },
              ]
            )

            // Marcar como contactado
            await supabase
              .from('clients')
              .update({ ultimo_contacto: new Date().toISOString() })
              .eq('id', lead.id)

            results.push(`Lead ${lead.nombre || lead.id} procesado automáticamente`)
          }
        }
      }
    } catch (error: any) {
      results.push(`Error procesando leads: ${error.message}`)
    }

    // 3. Ejecutar tareas programadas del orquestador n8n (si está configurado)
    try {
      const orchestrator = getN8NOrchestrator()
      // El orquestador maneja sus propias tareas programadas
      results.push('Orquestador n8n verificado')
    } catch (error: any) {
      results.push(`Orquestador n8n: ${error.message}`)
    }

    return NextResponse.json({
      success: true,
      executedAt: new Date().toISOString(),
      results,
      summary: {
        totalTasks: results.length,
        successful: results.filter((r) => !r.includes('Error')).length,
        errors: results.filter((r) => r.includes('Error')).length,
      },
    })
  } catch (error: any) {
    console.error('Error en ejecución continua:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    )
  }
}

/**
 * GET para verificar que el endpoint está activo
 */
export async function GET() {
  return NextResponse.json({
    status: 'active',
    message: 'Continuous execution cron job endpoint is active',
    schedule: 'Every 15 minutes',
  })
}












