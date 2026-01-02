import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { iniciarFocusSprint } from '@/lib/services/focus-sprints'

/**
 * API para iniciar un Focus Sprint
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
    const { tareasPlaneadas = [] } = body

    const sprint = await iniciarFocusSprint(user.id, tareasPlaneadas)

    return NextResponse.json({
      success: true,
      sprint,
    })
  } catch (error: any) {
    console.error('Error iniciando sprint:', error)
    return NextResponse.json(
      { error: error.message || 'Error iniciando sprint' },
      { status: 500 }
    )
  }
}








