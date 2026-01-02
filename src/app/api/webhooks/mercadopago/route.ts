import { NextRequest, NextResponse } from 'next/server'
import { processMercadoPagoWebhook } from '@/lib/mercadopago/webhook-handler'
import { confirmValueUnitOnPayment } from '@/lib/services/payments'
import { getWhatsAppOperator } from '@/lib/agents/actions/whatsapp-operator'
import { createClient } from '@/lib/supabase/server'

/**
 * Webhook de Mercado Pago
 * Procesa pagos y envía confirmación automática por WhatsApp
 */
export async function POST(request: NextRequest) {
  try {
    // Leer body como texto para validar firma
    const rawBody = await request.text()
    const body = JSON.parse(rawBody)
    
    const xSignature = request.headers.get('x-signature')
    
    // Validar firma de Mercado Pago
    const mercadopagoSecret = process.env.MERCADOPAGO_WEBHOOK_SECRET
    if (mercadopagoSecret && xSignature) {
      const { validateMercadoPagoSignature } = await import('@/lib/utils/webhook-validator')
      
      if (!validateMercadoPagoSignature(rawBody, xSignature, mercadopagoSecret)) {
        return NextResponse.json(
          { success: false, error: 'Invalid signature' },
          { status: 401 }
        )
      }
    }

    // Procesar webhook
    const result = await processMercadoPagoWebhook(body)

    // Si el pago fue aprobado, ejecutar flujo completo automático
    if (result.processed && result.newEstado === 'completado' && result.trackingId) {
      const supabase = await createClient()

      // Obtener información del tracking
      const { data: tracking } = await supabase
        .from('valor_tracking')
        .select('*, clients(whatsapp, nombre, id), users(nombre, id)')
        .eq('id', result.trackingId)
        .single()

      if (tracking) {
        const trackingData = tracking as any // Type assertion temporal hasta migración
        
        if (!trackingData.user_id) {
          return NextResponse.json({ error: 'Tracking sin user_id' }, { status: 400 })
        }
        // 1. Confirmar Unidad de Valor
        const { data: payment } = await supabase
          .from('valor_tracking')
          .select('mercado_pago_payment_id')
          .eq('id', result.trackingId)
          .single()

        const paymentData = payment as any // Type assertion temporal
        if (paymentData?.mercado_pago_payment_id) {
          await confirmValueUnitOnPayment(result.trackingId, paymentData.mercado_pago_payment_id)
        }

        // 2. Procesar pago confirmado (actualiza ROI automáticamente)
        const { getBillingAutomation } = await import('@/lib/services/billing-automation')
        const billing = getBillingAutomation()
        
        await billing.processConfirmedPayment(
          paymentData?.mercado_pago_payment_id || result.trackingId,
          trackingData.monto,
          trackingData.user_id,
          trackingData.client_id
        )

        // 3. Enviar confirmación por WhatsApp (ya se hace en processConfirmedPayment)
        // Pero también enviamos aquí por compatibilidad
        const clients = trackingData.clients as any
        if (clients?.whatsapp) {
          const operator = getWhatsAppOperator()
          const confirmationMessage = buildPaymentConfirmationMessage(
            trackingData.monto,
            trackingData.tipo,
            clients.nombre || 'Cliente'
          )

          await operator.sendWhatsAppMessage(
            clients.whatsapp,
            confirmationMessage
          )
        }

        // 4. Verificar si es Primera Victoria y generar Badge
        const { data: pagosPrevios } = await supabase
          .from('valor_tracking')
          .select('id')
          .eq('user_id', trackingData.user_id)
          .eq('estado', 'completado')
          .limit(1)

        const esPrimeraVictoria = !pagosPrevios || pagosPrevios.length <= 1

        if (esPrimeraVictoria) {
          // Obtener datos del usuario para el badge
          const { data: userData } = await supabase
            .from('users')
            .select('empresa_nombre, created_at')
            .eq('id', trackingData.user_id)
            .single()

          const userDataTyped = userData as any // Type assertion temporal

          // Calcular tiempo de activación (desde registro hasta primera victoria)
          const tiempoActivacion = userDataTyped?.created_at
            ? Math.floor((new Date().getTime() - new Date(userDataTyped.created_at).getTime()) / 1000)
            : 0

          // Generar Badge de Éxito
          try {
            const { generarBadgeExito } = await import('@/lib/viral/referral-system')
            const badge = generarBadgeExito(
              trackingData.user_id,
              userDataTyped?.empresa_nombre || 'Mi Negocio',
              trackingData.monto,
              tiempoActivacion
            )

            // Guardar badge en base de datos (type assertion temporal hasta migración)
            const { error: badgeError } = await (supabase.from('referral_badges') as any).insert({
              user_id: trackingData.user_id,
              badge_id: badge.id,
              codigo_referido: badge.codigoReferido,
              tipo_badge: 'primera_victoria',
              monto_cobrado: badge.montoCobrado,
              tiempo_activacion: badge.tiempoActivacion,
              badge_url: badge.badgeUrl,
              metadata: {
                nombre_empresa: badge.nombreEmpresa,
                fecha_victoria: badge.fechaVictoria.toISOString(),
                tracking_id: result.trackingId,
              },
            })

            if (badgeError) {
              console.error('Error guardando badge:', badgeError)
            }
          } catch (error) {
            console.error('Error generando badge:', error)
            // No bloquear el flujo si falla el badge
          }
        }

        // 5. Registrar en logs y métricas
        await (supabase.from('agent_logs') as any).insert({
          user_id: trackingData.user_id,
          client_id: trackingData.client_id,
          tipo_evento: 'pago_confirmado',
          metadata: {
            tracking_id: result.trackingId,
            monto: trackingData.monto,
            tipo: trackingData.tipo,
            confirmation_sent: true,
            roi_updated: true,
            automated: true,
            primera_victoria: esPrimeraVictoria,
          },
        })

        // 6. Registrar en ai_closed_sales (para tracking de ROI)
        // Esto activará el trigger que actualiza real_time_metrics automáticamente
        await (supabase.from('ai_closed_sales') as any).insert({
          user_id: trackingData.user_id,
          client_id: trackingData.client_id,
          payment_id: paymentData?.mercado_pago_payment_id,
          amount: trackingData.monto,
          currency: 'ARS',
          status: 'approved',
          closed_by_ai: true,
          metadata: {
            tracking_id: result.trackingId,
            tipo: trackingData.tipo,
          },
        })

        // 7. Actualizar real_time_metrics manualmente también (por si el trigger falla)
        await (supabase.from('real_time_metrics') as any).insert({
          user_id: trackingData.user_id,
          metric_type: 'ventas',
          value: trackingData.monto,
          metadata: {
            payment_id: paymentData?.mercado_pago_payment_id,
            client_id: trackingData.client_id,
            tipo: trackingData.tipo,
            source: 'webhook_mercadopago',
          },
        })

        // 8. Si es del Trinomio Digital, procesar también ahí
        const { getTrinomioDigital } = await import('@/lib/services/trinomio-digital')
        const trinomio = getTrinomioDigital()
        
        // Verificar si el pago viene del Trinomio Digital (metadata)
        if (paymentData?.mercado_pago_payment_id) {
          const { getMercadoPagoMCPServer } = await import('@/lib/mercadopago/mcp-server')
          const mcpServer = getMercadoPagoMCPServer()
          const paymentInfo = await mcpServer.executeTool({
            tool: 'get_payment_info',
            parameters: { payment_id: paymentData.mercado_pago_payment_id },
          })

          if (paymentInfo.success && paymentInfo.result) {
            const trinomioPaymentData = paymentInfo.result as any
            if (trinomioPaymentData.payer?.metadata?.flow_type === 'trinomio_digital') {
              await trinomio.processTrinomioPayment(
                paymentData.mercado_pago_payment_id,
                trackingData.user_id,
                trackingData.client_id
              )
            }
          }
        }
      }
    }

    return NextResponse.json({
      success: result.processed,
      trackingId: result.trackingId,
      newEstado: result.newEstado,
    })
  } catch (error: any) {
    console.error('Error procesando webhook Mercado Pago:', error)
    return NextResponse.json(
      { error: error.message || 'Error procesando webhook' },
      { status: 500 }
    )
  }
}

/**
 * Construye mensaje de confirmación de pago
 */
function buildPaymentConfirmationMessage(
  monto: number,
  tipo: string,
  clienteNombre: string
): string {
  const tipoTexto = tipo === 'seña' ? 'seña' : tipo === 'venta_completa' ? 'venta' : 'pago'
  
  return `✅ ¡Pago Confirmado!\n\n` +
    `Hola ${clienteNombre},\n\n` +
    `Tu ${tipoTexto} de $${monto.toLocaleString('es-AR')} ARS ha sido confirmada exitosamente.\n\n` +
    `Gracias por confiar en nosotros. Si tenés alguna consulta, estamos acá para ayudarte.\n\n` +
    `ROGERS IA`
}


