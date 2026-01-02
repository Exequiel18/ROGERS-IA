/**
 * API Route para generar guía de facturación
 * Encapsula la lógica del servidor para componentes cliente
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateFacturacionGuide } from '@/lib/afip/facturacion-assistant'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    // Verificar autenticación
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { error: 'No autenticado' },
        { status: 401 }
      )
    }

    // Generar guía de facturación
    const guide = await generateFacturacionGuide(user.id)

    return NextResponse.json({
      success: true,
      guide,
    })
  } catch (error: any) {
    console.error('Error generando guía de facturación:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Error generando guía de facturación',
      },
      { status: 500 }
    )
  }
}








