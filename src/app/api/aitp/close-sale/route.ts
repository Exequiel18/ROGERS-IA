import { NextRequest, NextResponse } from 'next/server'
import { getProactiveOperatorAgent } from '@/lib/agents/aitp/proactive-operator'
import { createClient } from '@/lib/supabase/server'

/**
 * API para cerrar venta automáticamente (Service-as-a-Software)
 * Detecta intención >70% y genera link de pago
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, clientId, conversationContext } = body

    if (!userId || !clientId || !conversationContext) {
      return NextResponse.json(
        { error: 'userId, clientId y conversationContext requeridos' },
        { status: 400 }
      )
    }

    // Verificar autenticación
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user || user.id !== userId) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      )
    }

    // Cerrar venta automáticamente
    const operator = getProactiveOperatorAgent()
    const result = await operator.detectAndCloseSale(
      userId,
      clientId,
      conversationContext
    )

    return NextResponse.json({
      success: result.actionTaken !== null,
      actionTaken: result.actionTaken,
      paymentLinkGenerated: result.paymentLinkGenerated,
      valueUnitCreated: result.valueUnitCreated,
      message: result.actionTaken?.type === 'close_sale'
        ? 'Venta cerrada automáticamente. Link de pago generado y enviado.'
        : 'Lead en proceso de nurturing.',
    })
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Error cerrando venta',
      },
      { status: 500 }
    )
  }
}













