/**
 * Motor de Cumplimiento AFIP/ARCA
 * Asistente operativo basado en RG 4290, 4291, 4292 y RG 4280
 */

import { createClient } from '@/lib/supabase/server'
import { validateRG4290 } from './rg4290-validator'
import { validateRG4291 } from './rg4291-validator'
import { validateRG4292 } from './rg4292-validator'
import { monitorRG4280 } from './rg4280-monitor'
import type {
  TipoValidacionAFIP,
  EstadoCompliance,
  AFIPComplianceRecord,
} from '@/types/afip'

export interface ComplianceCheckResult {
  tipo: TipoValidacionAFIP
  estado: EstadoCompliance
  resultado: Record<string, unknown>
  requiereAccion: boolean
  mensaje: string
  accionesSugeridas: string[]
}

/**
 * Motor principal de cumplimiento AFIP
 */
export class ComplianceEngine {
  /**
   * Ejecuta todas las validaciones de cumplimiento para un usuario
   */
  async runFullComplianceCheck(userId: string): Promise<ComplianceCheckResult[]> {
    const results: ComplianceCheckResult[] = []

    // RG 4290: Validación de CUIT y condición IVA
    const rg4290Result = await this.checkRG4290(userId)
    results.push(rg4290Result)

    // RG 4291: Facturación electrónica
    const rg4291Result = await this.checkRG4291(userId)
    results.push(rg4291Result)

    // RG 4292: Domicilio fiscal
    const rg4292Result = await this.checkRG4292(userId)
    results.push(rg4292Result)

    // RG 4280: Domicilio fiscal electrónico
    const rg4280Result = await this.checkRG4280(userId)
    results.push(rg4280Result)

    // Guardar resultados en base de datos
    await this.saveComplianceResults(userId, results)

    return results
  }

  /**
   * Valida RG 4290 (CUIT y condición IVA)
   */
  async checkRG4290(userId: string): Promise<ComplianceCheckResult> {
    const validation = await validateRG4290(userId)

    return {
      tipo: 'RG_4290',
      estado: validation.cuit_valido ? 'validado' : 'requiere_accion',
      resultado: validation,
      requiereAccion: !validation.cuit_valido || validation.errores.length > 0,
      mensaje: validation.cuit_valido
        ? 'CUIT válido y condición IVA correcta'
        : `Errores encontrados: ${validation.errores.join(', ')}`,
      accionesSugeridas: validation.errores.length > 0
        ? ['Verificar CUIT en AFIP', 'Actualizar condición IVA si es necesario']
        : [],
    }
  }

  /**
   * Valida RG 4291 (Facturación electrónica)
   */
  async checkRG4291(userId: string): Promise<ComplianceCheckResult> {
    const validation = await validateRG4291(userId)

    return {
      tipo: 'RG_4291',
      estado: validation.facturacion_electronica_habilitada
        ? 'validado'
        : 'requiere_accion',
      resultado: validation,
      requiereAccion: !validation.facturacion_electronica_habilitada,
      mensaje: validation.facturacion_electronica_habilitada
        ? 'Facturación electrónica habilitada'
        : 'Facturación electrónica no habilitada o requiere configuración',
      accionesSugeridas: validation.errores.length > 0
        ? ['Habilitar facturación electrónica en AFIP', 'Configurar punto de venta']
        : [],
    }
  }

  /**
   * Valida RG 4292 (Domicilio fiscal)
   */
  async checkRG4292(userId: string): Promise<ComplianceCheckResult> {
    const validation = await validateRG4292(userId)

    return {
      tipo: 'RG_4292',
      estado: validation.domicilio_fiscal_actualizado ? 'validado' : 'requiere_accion',
      resultado: validation,
      requiereAccion: !validation.domicilio_fiscal_actualizado,
      mensaje: validation.domicilio_fiscal_actualizado
        ? 'Domicilio fiscal actualizado'
        : 'Domicilio fiscal requiere actualización',
      accionesSugeridas: validation.errores.length > 0
        ? ['Actualizar domicilio fiscal en AFIP', 'Verificar datos en ARCA']
        : [],
    }
  }

  /**
   * Valida RG 4280 (Domicilio fiscal electrónico)
   */
  async checkRG4280(userId: string): Promise<ComplianceCheckResult> {
    const validation = await monitorRG4280(userId)

    return {
      tipo: 'RG_4280',
      estado: validation.domicilio_fiscal_electronico_configurado
        ? 'validado'
        : 'requiere_accion',
      resultado: validation,
      requiereAccion: !validation.domicilio_fiscal_electronico_configurado,
      mensaje: validation.domicilio_fiscal_electronico_configurado
        ? 'Domicilio fiscal electrónico configurado'
        : 'Configurar domicilio fiscal electrónico (DFE)',
      accionesSugeridas: validation.errores.length > 0
        ? ['Configurar email para DFE en AFIP', 'Verificar recepción de comprobantes']
        : [],
    }
  }

  /**
   * Guarda resultados de cumplimiento en la base de datos
   */
  private async saveComplianceResults(
    userId: string,
    results: ComplianceCheckResult[]
  ): Promise<void> {
    const supabase = await createClient()

    for (const result of results) {
      await supabase.from('afip_compliance').upsert({
        user_id: userId,
        tipo_validacion: result.tipo,
        estado: result.estado,
        resultado: result.resultado,
        fecha_validacion: new Date().toISOString(),
        proxima_revision: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 días
        notas: result.mensaje,
      })
    }
  }

  /**
   * Obtiene el estado de cumplimiento de un usuario
   */
  async getComplianceStatus(userId: string): Promise<AFIPComplianceRecord[]> {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from('afip_compliance')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      throw new Error(`Error obteniendo compliance: ${error.message}`)
    }

    return (data || []).map((item: any) => ({
      id: item.id,
      user_id: item.user_id,
      tipo_validacion: item.tipo_validacion,
      estado: item.estado,
      resultado: item.resultado || {},
      fecha_validacion: item.fecha_validacion,
      proxima_revision: item.proxima_revision,
      notas: item.notas,
      created_at: item.created_at,
      updated_at: item.updated_at,
    }))
  }
}

/**
 * Instancia singleton del ComplianceEngine
 */
let complianceEngineInstance: ComplianceEngine | null = null

export function getComplianceEngine(): ComplianceEngine {
  if (!complianceEngineInstance) {
    complianceEngineInstance = new ComplianceEngine()
  }
  return complianceEngineInstance
}














