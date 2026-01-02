import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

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

    const { userId, empresaNombre, cuit, whatsapp, domicilioFiscal } =
      await request.json()

    if (userId !== user.id) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
    }

    // Actualizar datos del usuario
    const { error } = await supabase.from('users').upsert({
      id: user.id,
      empresa_nombre: empresaNombre,
      cuit: cuit,
      whatsapp: whatsapp,
      domicilio_fiscal: domicilioFiscal,
      updated_at: new Date().toISOString(),
    })

    if (error) {
      throw new Error(`Error actualizando usuario: ${error.message}`)
    }

    return NextResponse.json({
      success: true,
      message: 'Onboarding completado',
    })
  } catch (error: any) {
    console.error('Error completando onboarding:', error)
    return NextResponse.json(
      { error: error.message || 'Error completando onboarding' },
      { status: 500 }
    )
  }
}














