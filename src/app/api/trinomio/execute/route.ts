/**
 * API del Trinomio Digital
 * POST /api/trinomio/execute
 * Ejecuta flujo completo: Instagram → WhatsApp → Mercado Pago
 */

import { NextRequest, NextResponse } from 'next/server'
import { getTrinomioDigital } from '@/lib/services/trinomio-digital'

/**
 * Ejecuta flujo del Trinomio Digital
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { source, leadId, userId, clientId, amount, currency } = body

    if (!source || !leadId || !userId) {
      return NextResponse.json(
        {
          success: false,
          error: 'source, leadId y userId son requeridos',
        },
        { status: 400 }
      )
    }

    const trinomio = getTrinomioDigital()
    const result = await trinomio.executeTrinomioFlow({
      source,
      leadId,
      userId,
      clientId,
      amount,
      currency,
    })

    return NextResponse.json({
      success: result.success,
      steps: result.steps,
      paymentLink: result.paymentLink,
      whatsappSent: result.whatsappSent,
    })
  } catch (error: any) {
    console.error('Error ejecutando flujo Trinomio Digital:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    )
  }
}












