import { NextResponse } from 'next/server'
import { getValorMetrics } from '@/lib/valor/tracking'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = await createClient()

    // Obtener usuario actual (simplificado, debería venir de auth)
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    const metrics = await getValorMetrics(user.id)

    // Filtrar por este mes
    const ahora = new Date()
    const inicioMes = new Date(ahora.getFullYear(), ahora.getMonth(), 1)

    const { data: ventasMes } = await supabase
      .from('valor_tracking')
      .select('monto')
      .eq('user_id', user.id)
      .gte('created_at', inicioMes.toISOString())
      .in('estado', ['completado', 'confirmado'])

    const montoTotal = ventasMes?.reduce((sum, v) => sum + parseFloat(v.monto), 0) || 0

    return NextResponse.json({
      montoTotal,
      metrics,
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Error obteniendo ventas' },
      { status: 500 }
    )
  }
}














