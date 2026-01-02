import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getRankedOpportunities } from '@/lib/services/scoring'

export async function GET(request: Request) {
  try {
    const supabase = await createClient()

    // Verificar autenticación
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '50')

    // Obtener oportunidades rankeadas
    const oportunidades = await getRankedOpportunities(user.id, limit)

    return NextResponse.json({
      success: true,
      oportunidades,
      total: oportunidades.length,
    })
  } catch (error: any) {
    console.error('Error obteniendo oportunidades:', error)
    return NextResponse.json(
      { error: error.message || 'Error obteniendo oportunidades' },
      { status: 500 }
    )
  }
}














