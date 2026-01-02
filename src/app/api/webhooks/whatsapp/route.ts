import { NextRequest, NextResponse } from 'next/server'
import { getN8NOrchestrator } from '@/lib/integrations/n8n/orchestrator'
import { getOrchestrator } from '@/lib/agents/orchestrator'
import { getWhatsAppOperator } from '@/lib/agents/actions/whatsapp-operator'
import { getTreasurerActions } from '@/lib/agents/actions/treasurer-actions'
import { createClient } from '@/lib/supabase/server'

/**
 * Webhook para recibir mensajes de WhatsApp Business API
 * Conecta con n8n y dispara acciones de agentes
 */
export async function POST(request: NextRequest) {
  try {
    // Leer body como texto para validar firma
    const rawBody = await request.text()
    const body = JSON.parse(rawBody)

    // Validar firma del webhook (Meta Tech Provider)
    const signature = request.headers.get('x-hub-signature-256')
    const whatsappSecret = process.env.WHATSAPP_WEBHOOK_SECRET
    
    if (whatsappSecret && signature) {
      const { validateWhatsAppSignature } = await import('@/lib/utils/webhook-validator')
      
      if (!validateWhatsAppSignature(rawBody, signature, whatsappSecret)) {
        return NextResponse.json(
          { success: false, error: 'Invalid signature' },
          { status: 401 }
        )
      }
    }

    // Procesar mensaje recibido
    const messageData = extractMessageData(body)

    if (!messageData) {
      return NextResponse.json({ success: false, error: 'Invalid message data' })
    }

    // 1. Obtener userId y clientId desde número de WhatsApp
    const { userId, clientId } = await getUserIdFromWhatsApp(messageData.from)

    // Si no se encuentra, crear cliente temporal o usar usuario por defecto
    let finalUserId = userId
    let finalClientId = clientId

    if (!finalUserId || !finalClientId) {
      const supabase = await createClient()
      
      // Intentar obtener primer usuario activo (para desarrollo)
      const { data: firstUser } = await supabase
        .from('users')
        .select('id')
        .limit(1)
        .single()

      if (firstUser) {
        finalUserId = firstUser.id

        // Crear cliente temporal si no existe
        if (!finalClientId) {
          const { data: newClient } = await supabase
            .from('clients')
            .insert({
              user_id: finalUserId,
              nombre: `Cliente WhatsApp ${messageData.from.slice(-4)}`,
              whatsapp: messageData.from,
              estado: 'activo',
              score_calificacion: 50, // Score inicial
            })
            .select()
            .single()

          if (newClient) {
            finalClientId = newClient.id
          }
        }
      }

      if (!finalUserId || !finalClientId) {
        return NextResponse.json({
          success: false,
          error: 'No se pudo identificar usuario o cliente. Configura al menos un usuario en la base de datos.',
        })
      }
    }

    // 2. Iniciar ToolLoopAgent automáticamente (OPERACIÓN AUTÓNOMA)
    const { getToolLoopAgent } = await import('@/lib/agents/engine')
    const toolLoopAgent = getToolLoopAgent()
    
    // Ejecutar agente en background (no bloquear respuesta)
    toolLoopAgent.execute(
      finalUserId,
      `Cliente envía mensaje: "${messageData.message}". Procesa el mensaje, califica el lead si es necesario, y genera link de pago si el scoring es > 70%.`,
      []
    ).catch((error) => {
      console.error('Error ejecutando ToolLoopAgent:', error)
    })

    // 3. Procesar mensaje con Agente Operador (usa Context Engine)
    const operator = getWhatsAppOperator()
    const response = await operator.processMessage(finalUserId, finalClientId, {
      from: messageData.from,
      message: messageData.message,
      messageId: messageData.messageId,
      timestamp: new Date().toISOString(),
    })

    // 4. Detectar intención de pago y actuar (si scoring > 70%)
    if (response.requiresHandoff === false) {
      // Verificar scoring del cliente
      const supabase = await createClient()
      const { data: client } = await supabase
        .from('clients')
        .select('score_calificacion')
        .eq('id', finalClientId)
        .single()

      // Si scoring > 70%, generar link de pago automáticamente
      if (client?.score_calificacion && client.score_calificacion > 70) {
        const treasurer = getTreasurerActions()
        const paymentIntent = await treasurer.detectPaymentIntent(
          finalUserId,
          finalClientId,
          messageData.message
        )

        if (paymentIntent.hasIntent && paymentIntent.confidence > 0.7) {
          // Generar y enviar link de pago automáticamente
          await treasurer.processPaymentIntent(
            finalUserId,
            finalClientId,
            messageData.message
          )
        }
      }
    }

    // 5. Disparar trigger en n8n (con userId y clientId)
    const n8nOrchestrator = getN8NOrchestrator()
    const tasks = await n8nOrchestrator.triggerWhatsAppMessage({
      from: messageData.from,
      message: messageData.message,
      messageId: messageData.messageId,
      userId: finalUserId,
      clientId: finalClientId,
    })

    // 6. Ejecutar tareas del orquestador
    if (tasks.length > 0) {
      const orchestrator = getOrchestrator()
      orchestrator.addTasks(tasks)
      await orchestrator.executeAll()
    }

    return NextResponse.json({
      success: true,
      messageProcessed: true,
      responseSent: response.sent,
      requiresHandoff: response.requiresHandoff,
    })
  } catch (error: any) {
    console.error('Error procesando webhook WhatsApp:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Error procesando webhook',
      },
      { status: 500 }
    )
  }
}

/**
 * Extrae datos del mensaje del webhook de WhatsApp
 */
function extractMessageData(body: any): {
  from: string
  message: string
  messageId: string
} | null {
  // Formato de WhatsApp Business API
  if (body.entry?.[0]?.changes?.[0]?.value?.messages?.[0]) {
    const message = body.entry[0].changes[0].value.messages[0]
    return {
      from: message.from,
      message: message.text?.body || '',
      messageId: message.id,
    }
  }

  return null
}

/**
 * Obtiene userId y clientId desde número de WhatsApp
 * MEJORADO: Búsqueda real en base de datos
 */
async function getUserIdFromWhatsApp(
  whatsappNumber: string
): Promise<{ userId: string | null; clientId: string | null }> {
  const supabase = await createClient()

  // Normalizar número (remover espacios, guiones, etc.)
  const normalizedNumber = whatsappNumber.replace(/[\s\-\(\)]/g, '')

  // Buscar cliente por WhatsApp
  const { data: client } = await supabase
    .from('clients')
    .select('id, user_id, whatsapp')
    .or(`whatsapp.eq.${normalizedNumber},whatsapp.eq.${whatsappNumber},telefono.eq.${normalizedNumber},telefono.eq.${whatsappNumber}`)
    .single()

  if (client) {
    return {
      userId: client.user_id,
      clientId: client.id,
    }
  }

  // Si no se encuentra, buscar en conversaciones activas
  const { data: conversation } = await supabase
    .from('conversaciones')
    .select('user_id, client_id')
    .eq('canal', 'whatsapp')
    .ilike('metadata->>from', `%${normalizedNumber}%`)
    .eq('estado', 'activa')
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  if (conversation) {
    return {
      userId: conversation.user_id,
      clientId: conversation.client_id,
    }
  }

  // Si no se encuentra, retornar null (se creará nuevo cliente)
  return { userId: null, clientId: null }
}
