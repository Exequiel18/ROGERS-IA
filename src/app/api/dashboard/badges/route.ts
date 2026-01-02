/**
 * API para obtener badges de éxito del usuario
 * Modelo Hook: Investment Loop - mostrar progreso acumulado
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    // Obtener todos los badges del usuario
    const { data: badges, error } = await supabase
      .from('referral_badges')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error obteniendo badges:', error)
      return NextResponse.json({
        success: true,
        badges: [],
        total_badges: 0,
        badges_por_tipo: {},
      })
    }

    // Contar por tipo
    const porTipo: Record<string, number> = {}
    badges?.forEach((badge) => {
      const tipo = badge.tipo_badge || 'otro'
      porTipo[tipo] = (porTipo[tipo] || 0) + 1
    })

    return NextResponse.json({
      success: true,
      badges: badges || [],
      total_badges: badges?.length || 0,
      badges_por_tipo: porTipo,
    })
  } catch (error: any) {
    console.error('Error obteniendo badges:', error)
    return NextResponse.json(
      { error: error.message || 'Error obteniendo badges' },
      { status: 500 }
    )
  }
}








