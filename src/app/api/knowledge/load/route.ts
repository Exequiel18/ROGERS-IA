import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateEmbedding } from '@/lib/ai/embeddings'

/**
 * API para cargar datos reales en knowledge_base
 * Resuelve el "Problema del Contexto" cargando información del negocio
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, content, type, category, tags, metadata } = body

    if (!userId || !content) {
      return NextResponse.json(
        { error: 'userId y content requeridos' },
        { status: 400 }
      )
    }

    // Verificar autenticación
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user || user.id !== userId) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      )
    }

    // 1. Generar embedding del contenido
    const embedding = await generateEmbedding(content)

    // 2. Insertar en knowledge_base
    const { data: knowledgeItem, error } = await supabase
      .from('knowledge_base')
      .insert({
        user_id: userId,
        contenido: content,
        embedding: `[${embedding.join(',')}]`, // Formato para pgvector
        tipo: type || 'general',
        categoria: category || 'negocio',
        tags: tags || [],
        activo: true,
        metadata: metadata || {},
      })
      .select()
      .single()

    if (error) {
      throw error
    }

    return NextResponse.json({
      success: true,
      knowledgeItem,
      message: 'Datos cargados exitosamente en knowledge_base. El Context Engine ahora puede usar esta información.',
    })
  } catch (error: any) {
    console.error('Error cargando datos en knowledge_base:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Error cargando datos en knowledge_base',
      },
      { status: 500 }
    )
  }
}

/**
 * Carga múltiples items en batch
 */
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, items } = body

    if (!userId || !Array.isArray(items)) {
      return NextResponse.json(
        { error: 'userId y items (array) requeridos' },
        { status: 400 }
      )
    }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user || user.id !== userId) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      )
    }

    // Generar embeddings en batch
    const contents = items.map((item: any) => item.content)
    const embeddings = await Promise.all(
      contents.map((content: string) => generateEmbedding(content))
    )

    // Insertar en batch
    const knowledgeItems = items.map((item: any, index: number) => ({
      user_id: userId,
      contenido: item.content,
      embedding: `[${embeddings[index].join(',')}]`,
      tipo: item.type || 'general',
      categoria: item.category || 'negocio',
      tags: item.tags || [],
      activo: true,
      metadata: item.metadata || {},
    }))

    const { data, error } = await supabase
      .from('knowledge_base')
      .insert(knowledgeItems)
      .select()

    if (error) {
      throw error
    }

    return NextResponse.json({
      success: true,
      count: data?.length || 0,
      message: `${data?.length || 0} items cargados exitosamente en knowledge_base.`,
    })
  } catch (error: any) {
    console.error('Error cargando batch en knowledge_base:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Error cargando batch en knowledge_base',
      },
      { status: 500 }
    )
  }
}













