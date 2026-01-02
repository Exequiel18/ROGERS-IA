import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { initializeKnowledgeBase } from '@/lib/services/knowledge-loader'

export async function POST() {
  try {
    const supabase = await createClient()

    // Verificar autenticación
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    // Inicializar knowledge base
    const resultado = await initializeKnowledgeBase(user.id)

    return NextResponse.json({
      success: true,
      ...resultado,
    })
  } catch (error: any) {
    console.error('Error inicializando knowledge base:', error)
    return NextResponse.json(
      { error: error.message || 'Error inicializando knowledge base' },
      { status: 500 }
    )
  }
}














