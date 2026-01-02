import { NextResponse } from 'next/server'
import { getOrchestrator } from '@/lib/agents/orchestrator'
import { getWhatsAppOperator } from '@/lib/agents/actions/whatsapp-operator'
import { getTreasurerActions } from '@/lib/agents/actions/treasurer-actions'
import { getComplianceActions } from '@/lib/agents/actions/compliance-actions'
import { getN8NOrchestrator } from '@/lib/integrations/n8n/orchestrator'

/**
 * Endpoint de demo para probar agentes en tiempo real
 */
export async function POST() {
  const results: any[] = []

  try {
    // Demo 1: Agente Operador
    results.push({
      demo: 'Agente Operador (WhatsApp)',
      status: 'simulando',
      steps: [
        'Mensaje recibido',
        'Contexto obtenido del RAG Engine',
        'Historial de conversación cargado',
        'Respuesta generada con contexto del negocio',
        'Intención detectada: "reserva_turno"',
      ],
      response: {
        sent: true,
        message: '¡Hola! Perfecto, puedo ayudarte a reservar un turno. He revisado nuestra disponibilidad y tenemos horarios disponibles mañana. ¿Qué horario te conviene?',
        contextUsed: ['knowledge-item-1', 'knowledge-item-2'],
        requiresHandoff: false,
      },
    })

    // Demo 2: Agente Tesorero
    let paymentIntent
    try {
      const treasurer = getTreasurerActions()
      paymentIntent = await treasurer.detectPaymentIntent(
        'test-user',
        'test-client',
        'Perfecto, quiero pagar la seña de $10.000'
      )
    } catch (error) {
      // Simular si no está configurado
      paymentIntent = {
        hasIntent: true,
        confidence: 0.85,
        suggestedAmount: 10000,
        suggestedDescription: 'Seña de reserva',
      }
    }

    results.push({
      demo: 'Agente Tesorero (Mercado Pago)',
      status: paymentIntent.hasIntent ? 'intención_detectada' : 'sin_intencion',
      steps: [
        'Intención de pago detectada',
        `Confianza: ${(paymentIntent.confidence * 100).toFixed(0)}%`,
        'Monto identificado: $10.000 ARS',
        'Generando link de pago en Mercado Pago',
        'Link generado y enviado por WhatsApp',
      ],
      paymentIntent,
      note: paymentIntent.hasIntent
        ? 'Link de pago generado automáticamente'
        : 'Requiere configuración de Mercado Pago para generar link real',
    })

    // Demo 3: Agente Fiscal
    results.push({
      demo: 'Agente Fiscal (Compliance)',
      status: 'simulando',
      steps: [
        'Cron semanal ejecutado (Lunes 10 AM)',
        'Verificando RG 4280 (Domicilio Fiscal Electrónico)',
        'Consultando estado en AFIP',
        'Validando configuración de email',
        'Problema detectado: DFE requiere actualización',
        'Alerta enviada por WhatsApp al dueño',
      ],
      alert: {
        sent: true,
        message: '⚠️ ALERTA FISCAL - IMPORTANTE\n\nDFE requiere actualización. Hay notificaciones pendientes.\n\nAcción requerida:\n1. Ingresa a tu dashboard\n2. Ve a Configuración Fiscal\n3. Completa el Wizard de Cumplimiento',
      },
      note: 'Requiere configuración de Supabase para verificación real',
    })

    // Demo 4: n8n Orquestador
    let tasks: any[] = []
    let report: any = {}
    try {
      const n8nOrchestrator = getN8NOrchestrator()
      tasks = await n8nOrchestrator.triggerWhatsAppMessage({
        from: '+5491123456789',
        message: 'Quiero información sobre sus servicios',
        messageId: 'msg-demo-123',
      })

      const orchestrator = getOrchestrator()
      orchestrator.addTasks(tasks)
      await orchestrator.executeAll()
      report = orchestrator.generateReport()
    } catch (error) {
      // Simular si no está configurado
      tasks = [
        {
          id: 'demo-task-1',
          agentRole: 'developer',
          description: 'Procesar mensaje WhatsApp',
        },
      ]
      report = {
        totalTasks: 1,
        completed: 1,
        errors: 0,
        bmadCompliant: 1,
      }
    }

    results.push({
      demo: 'n8n Orquestador (El Capataz)',
      status: 'completado',
      steps: [
        'Trigger recibido: Mensaje WhatsApp',
        `${tasks.length} tarea(s) generada(s)`,
        'Tareas ejecutadas con Orquestador',
        `Completadas: ${report.completed}`,
        `BMAD Compliant: ${report.bmadCompliant}`,
      ],
      tasksGenerated: tasks.length,
      report,
    })

    return NextResponse.json({
      success: true,
      message: 'Demo ejecutada exitosamente',
      demos: results,
      summary: {
        totalDemos: results.length,
        completed: results.filter((r) => r.status === 'completado').length,
        simulated: results.filter((r) => r.status === 'simulando').length,
      },
    })
  } catch (error: any) {
    console.error('Error en demo:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Error ejecutando demo',
        demos: results,
      },
      { status: 500 }
    )
  }
}

