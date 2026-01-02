import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { calculateAndUpdateClientScore } from '@/lib/services/scoring'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    // Verificar autenticación
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    const { clientId } = await request.json()

    if (!clientId) {
      return NextResponse.json(
        { error: 'clientId es requerido' },
        { status: 400 }
      )
    }

    // Calcular y actualizar score
    const resultado = await calculateAndUpdateClientScore(clientId)

    return NextResponse.json({
      success: true,
      resultado,
    })
  } catch (error: any) {
    console.error('Error calculando score:', error)
    return NextResponse.json(
      { error: error.message || 'Error calculando score' },
      { status: 500 }
    )
  }
}














