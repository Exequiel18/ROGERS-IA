import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generarBadgeExito } from '@/lib/viral/referral-system'

/**
 * API para generar Badge de Éxito cuando se logra Primera Victoria
 * Integrado con sistema de referidos viral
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
    const { montoCobrado, tiempoActivacion, nombreEmpresa } = body

    // Generar badge de éxito
    const badge = generarBadgeExito(
      user.id,
      nombreEmpresa || 'Mi Negocio',
      montoCobrado || 0,
      tiempoActivacion || 0
    )

    // Guardar badge en base de datos (si existe tabla)
    try {
      const { error: insertError } = await supabase
        .from('referral_badges')
        .insert({
          user_id: user.id,
          badge_id: badge.id,
          codigo_referido: badge.codigoReferido,
          monto_cobrado: badge.montoCobrado,
          tiempo_activacion: badge.tiempoActivacion,
          badge_url: badge.badgeUrl,
          metadata: {
            nombre_empresa: badge.nombreEmpresa,
            fecha_victoria: badge.fechaVictoria.toISOString(),
          },
        })

      // Si la tabla no existe, solo continuamos (no crítico)
      if (insertError && !insertError.message.includes('does not exist')) {
        console.warn('Error guardando badge:', insertError)
      }
    } catch (error) {
      // Tabla no existe aún, continuamos sin error
      console.warn('Tabla referral_badges no existe aún')
    }

    return NextResponse.json({
      success: true,
      badge,
    })
  } catch (error: any) {
    console.error('Error generando badge:', error)
    return NextResponse.json(
      { error: error.message || 'Error generando badge' },
      { status: 500 }
    )
  }
}

/**
 * GET - Obtener badge por código de referido
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const codigoReferido = searchParams.get('codigo')

    if (!codigoReferido) {
      return NextResponse.json({ error: 'Código requerido' }, { status: 400 })
    }

    const supabase = await createClient()

    // Buscar badge
    const { data: badge, error } = await supabase
      .from('referral_badges')
      .select('*')
      .eq('codigo_referido', codigoReferido)
      .single()

    if (error || !badge) {
      return NextResponse.json({ error: 'Badge no encontrado' }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      badge,
    })
  } catch (error: any) {
    console.error('Error obteniendo badge:', error)
    return NextResponse.json(
      { error: error.message || 'Error obteniendo badge' },
      { status: 500 }
    )
  }
}








