/**
 * API Route para validación de cumplimiento fiscal AFIP/ARCA
 * Expone las funcionalidades del compliance-engine sin acoplar lógica de servidor al cliente
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getComplianceEngine } from '@/lib/afip/compliance-engine'
import type { TipoValidacionAFIP } from '@/types/afip'

/**
 * GET: Obtiene el estado actual de cumplimiento del usuario autenticado
 */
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

    const complianceEngine = getComplianceEngine()

    // Obtener estado de cumplimiento
    const complianceStatus = await complianceEngine.getComplianceStatus(user.id)

    // Calcular resumen
    const totalValidaciones = complianceStatus.length
    const validacionesCompletas = complianceStatus.filter(
      (s) => s.estado === 'validado'
    ).length
    const requiereAccion = complianceStatus.filter(
      (s) => s.estado === 'requiere_accion'
    ).length

    return NextResponse.json({
      success: true,
      userId: user.id,
      status: complianceStatus,
      summary: {
        total: totalValidaciones,
        completas: validacionesCompletas,
        requiereAccion,
        score: totalValidaciones > 0 
          ? Math.round((validacionesCompletas / totalValidaciones) * 100)
          : 0,
      },
    })
  } catch (error: any) {
    console.error('Error obteniendo estado de cumplimiento:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Error obteniendo estado de cumplimiento',
      },
      { status: 500 }
    )
  }
}

/**
 * POST: Ejecuta validaciones de cumplimiento fiscal
 * 
 * Body opcional:
 * - tipoValidacion?: TipoValidacionAFIP - Si se especifica, valida solo esa normativa
 * - fullCheck?: boolean - Si es true, ejecuta todas las validaciones (default: true)
 */
export async function POST(request: NextRequest) {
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

    const body = await request.json().catch(() => ({}))
    const { tipoValidacion, fullCheck = true } = body

    const complianceEngine = getComplianceEngine()

    // Ejecutar validaciones según parámetros
    let results

    if (tipoValidacion && !fullCheck) {
      // Validar solo una normativa específica
      let result
      switch (tipoValidacion) {
        case 'RG_4290':
          result = await complianceEngine.checkRG4290(user.id)
          break
        case 'RG_4291':
          result = await complianceEngine.checkRG4291(user.id)
          break
        case 'RG_4292':
          result = await complianceEngine.checkRG4292(user.id)
          break
        case 'RG_4280':
          result = await complianceEngine.checkRG4280(user.id)
          break
        default:
          return NextResponse.json(
            {
              success: false,
              error: `Tipo de validación inválido: ${tipoValidacion}`,
            },
            { status: 400 }
          )
      }

      results = [result]

      // Guardar resultado individual en base de datos
      await supabase.from('afip_compliance').upsert({
        user_id: user.id,
        tipo_validacion: result.tipo,
        estado: result.estado,
        resultado: result.resultado,
        fecha_validacion: new Date().toISOString(),
        proxima_revision: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 días
        notas: result.mensaje,
      })
    } else {
      // Ejecutar todas las validaciones (ya guarda automáticamente)
      results = await complianceEngine.runFullComplianceCheck(user.id)
    }

    // Calcular resumen
    const todasValidadas = results.every((r) => r.estado === 'validado')
    const requiereAccion = results.some((r) => r.requiereAccion)
    const totalValidaciones = results.length
    const validacionesCompletas = results.filter(
      (r) => r.estado === 'validado'
    ).length
    const score = totalValidaciones > 0
      ? Math.round((validacionesCompletas / totalValidaciones) * 100)
      : 0

    // Verificar y otorgar badge "Maestro Fiscal" si el score es 100
    // (El trigger SQL también lo hace, pero esto asegura que se otorgue)
    if (score === 100) {
      try {
        await supabase.rpc('verificar_badge_maestro_fiscal', {
          p_user_id: user.id,
        })
      } catch (error) {
        // No crítico si falla, el trigger SQL lo manejará
        console.log('Nota: Verificación de badge Maestro Fiscal (no crítico):', error)
      }
    }

    return NextResponse.json({
      success: true,
      userId: user.id,
      results,
      summary: {
        todasValidadas,
        requiereAccion,
        total: totalValidaciones,
        completas: validacionesCompletas,
        score,
      },
    })
  } catch (error: any) {
    console.error('Error validando cumplimiento fiscal:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Error validando cumplimiento fiscal',
      },
      { status: 500 }
    )
  }
}

