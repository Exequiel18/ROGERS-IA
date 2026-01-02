import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generatePaymentLink } from '@/lib/mercadopago/payment-link-generator'

/**
 * API para crear link de pago de Mercado Pago
 * Primera victoria: Genera confetti cuando es el primer pago del usuario
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    const body = await request.json()
    const { userId, amount, description } = body

    // Usar userId del body si existe, sino usar el del usuario autenticado
    const finalUserId = userId || user.id

    // Verificar si es el primer pago del usuario (primera victoria)
    const { data: pagosPrevios } = await supabase
      .from('valor_tracking')
      .select('id')
      .eq('user_id', finalUserId)
      .limit(1)

    const esPrimeraVictoria = !pagosPrevios || pagosPrevios.length === 0

    // Generar link de pago
    const paymentResult = await generatePaymentLink({
      userId: finalUserId,
      monto: amount || 1000,
      descripcion: description || 'Pago ROGERS IA',
      tipo: 'seña',
      metadata: {
        primera_victoria: esPrimeraVictoria,
        timestamp: new Date().toISOString(),
      },
    })

    // Si es primera victoria, marcar en metadata
    if (esPrimeraVictoria && paymentResult.tracking?.id) {
      await supabase
        .from('valor_tracking')
        .update({
          metadata: {
            primera_victoria: true,
            timestamp: new Date().toISOString(),
          },
        })
        .eq('id', paymentResult.tracking.id)
    }

    return NextResponse.json({
      success: true,
      paymentLink: paymentResult.paymentLink.link_pago,
      paymentId: paymentResult.tracking?.id,
      preferenceId: paymentResult.paymentLink.preference_id,
      esPrimeraVictoria,
      message: esPrimeraVictoria
        ? '🎉 ¡Primera victoria! Confetti activado'
        : 'Link de pago generado',
    })
  } catch (error: any) {
    console.error('Error creando link de pago:', error)
    return NextResponse.json(
      { error: error.message || 'Error creando link de pago' },
      { status: 500 }
    )
  }
}

