/**
 * API Route para generar guía de facturación
 * Separa lógica de servidor del componente cliente
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateFacturacionGuide } from '@/lib/afip/facturacion-assistant'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    // Verificar autenticación
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json(
        { error: 'No autenticado' },
        { status: 401 }
      )
    }

    // Obtener userId del body o usar el del usuario autenticado
    const body = await request.json()
    const userId = body.userId || user.id

    // Generar guía de facturación
    const guide = await generateFacturacionGuide(userId)

    return NextResponse.json({
      success: true,
      guide,
    })
  } catch (error: any) {
    console.error('Error generando guía de facturación:', error)
    return NextResponse.json(
      { error: error.message || 'Error generando guía de facturación' },
      { status: 500 }
    )
  }
}

