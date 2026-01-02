import { NextResponse } from 'next/server'
import { createClient, isSupabaseConfigured } from '@/lib/supabase/server'

export async function GET() {
  try {
    // Verificar si Supabase está configurado (modo limitado)
    if (!isSupabaseConfigured()) {
      // En modo limitado, retornar datos de ejemplo
      return NextResponse.json({
        count: 0,
        limited: true,
        message: 'Modo limitado: Supabase no configurado',
      })
    }

    const supabase = await createClient()

    if (!supabase) {
      return NextResponse.json({
        count: 0,
        limited: true,
        message: 'Modo limitado: Cliente Supabase no disponible',
      })
    }

    // Verificar autenticación
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    // Obtener conversaciones activas de la última semana
    const unaSemanaAtras = new Date()
    unaSemanaAtras.setDate(unaSemanaAtras.getDate() - 7)

    const { data, error } = await supabase
      .from('conversaciones')
      .select('id')
      .eq('estado', 'activa')
      .gte('created_at', unaSemanaAtras.toISOString())

    if (error) {
      throw error
    }

    return NextResponse.json({
      count: data?.length || 0,
    })
  } catch (error: any) {
    // En caso de error, retornar datos de ejemplo en lugar de fallar
    return NextResponse.json({
      count: 0,
      limited: true,
      error: error.message || 'Error obteniendo conversaciones',
    })
  }
}







