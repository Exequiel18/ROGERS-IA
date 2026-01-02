import { NextRequest, NextResponse } from 'next/server'
import { getN8NOrchestrator } from '@/lib/integrations/n8n/orchestrator'
import { getOrchestrator } from '@/lib/agents/orchestrator'
import { getComplianceActions } from '@/lib/agents/actions/compliance-actions'
import { getTreasurerActions } from '@/lib/agents/actions/treasurer-actions'

/**
 * Webhook para recibir triggers desde n8n
 * n8n actúa como el capataz que dispara acciones
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { triggerType, data } = body

    if (!triggerType || !data) {
      return NextResponse.json(
        { success: false, error: 'triggerType y data son requeridos' },
        { status: 400 }
      )
    }

    const n8nOrchestrator = getN8NOrchestrator()

    // Procesar trigger según tipo
    switch (triggerType) {
      case 'whatsapp':
        // Ya procesado en webhook/whatsapp
        return NextResponse.json({ success: true, message: 'Processed' })

      case 'cron':
        // Trigger cron - ejecutar tarea programada
        if (data.workflowId === 'weekly-roi-report') {
          // Generar reporte semanal
          const { getROITracker } = await import('@/lib/services/roi-tracker')
          const roiTracker = getROITracker()
          
          const userId = data.userId || 'default'
          const report = await roiTracker.generateWeeklyReport(userId)
          
          return NextResponse.json({ 
            success: true, 
            message: 'Weekly report generated',
            report 
          })
        }

        if (data.workflowId === 'kill-criteria-daily') {
          // Validar Kill Criteria (ejecución completa)
          const { getKillCriteriaService } = await import('@/lib/services/kill-criteria-service')
          const killService = getKillCriteriaService()
          
          // Obtener userId de autenticación o de data
          const { createClient } = await import('@/lib/supabase/server')
          const supabase = await createClient()
          const { data: { user } } = await supabase.auth.getUser()
          const userId = data.userId || user?.id || 'default'
          const result = await killService.executeFullValidation(userId)
          
          return NextResponse.json({
            success: true,
            message: 'Kill criteria validation completed',
            result,
          })
        }

        if (data.workflowId === 'dfe-weekly-check') {
          // Verificar DFE
          const compliance = getComplianceActions()
          if (data.userId) {
            await compliance.checkAndAlertDFE(data.userId)
          }
          return NextResponse.json({ success: true, message: 'DFE check triggered' })
        }

        break

      case 'payment':
        // Trigger de pago - generar link automáticamente
        if (data.intent === 'compra' && data.confidence > 0.7) {
          const treasurer = getTreasurerActions()
          const result = await treasurer.generateAndSendPayment({
            userId: data.userId,
            clientId: data.clientId,
            monto: data.monto || 10000,
            descripcion: data.descripcion || 'Pago ROGERS IA',
            tipo: data.tipo || 'seña',
            clientWhatsApp: data.clientWhatsApp,
          })

          return NextResponse.json({
            success: result.success,
            paymentLink: result.paymentLink,
          })
        }
        break

      default:
        return NextResponse.json(
          { success: false, error: `Trigger type ${triggerType} not supported` },
          { status: 400 }
        )
    }

    // Procesar trigger genérico
    const tasks = await n8nOrchestrator.processTrigger(triggerType as any, data)

    if (tasks.length > 0) {
      const orchestrator = getOrchestrator()
      orchestrator.addTasks(tasks)
      await orchestrator.executeAll()
    }

    return NextResponse.json({
      success: true,
      tasksExecuted: tasks.length,
    })
  } catch (error: any) {
    console.error('Error procesando webhook n8n:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Error procesando webhook',
      },
      { status: 500 }
    )
  }
}


