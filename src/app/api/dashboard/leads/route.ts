import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = await createClient()

    // Verificar autenticación
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    // Obtener leads calificados (score > 70) del usuario
    const { data, error } = await supabase
      .from('clients')
      .select('id')
      .eq('user_id', user.id)
      .eq('estado', 'activo')
      .gt('score_calificacion', 70)

    if (error) {
      throw error
    }

    return NextResponse.json({
      count: data?.length || 0,
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Error obteniendo leads' },
      { status: 500 }
    )
  }
}







