import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = await createClient()

    // Obtener usuario actual
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    // Obtener semana actual (formato: 2024-W15)
    const ahora = new Date()
    const año = ahora.getFullYear()
    const semana = getWeekNumber(ahora)
    const semanaKey = `${año}-W${semana.toString().padStart(2, '0')}`

    const { data, error } = await supabase
      .from('tareas_semanales')
      .select('*')
      .eq('user_id', user.id)
      .eq('semana', semanaKey)
      .single()

    if (error && error.code !== 'PGRST116') {
      throw error
    }

    return NextResponse.json({
      tarea: data || null,
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Error obteniendo tarea semanal' },
      { status: 500 }
    )
  }
}

function getWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const dayNum = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7)
}














