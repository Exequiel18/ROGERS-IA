/**
 * Asistente Operativo de Facturación
 * Guía al usuario en su facturación electrónica
 */

import { getComplianceEngine } from './compliance-engine'
import type { ComplianceCheckResult } from './compliance-engine'

export interface FacturacionGuide {
  paso: number
  titulo: string
  descripcion: string
  accion: string
  url?: string
  completado: boolean
}

/**
 * Genera una guía paso a paso para configurar facturación electrónica
 */
export async function generateFacturacionGuide(
  userId: string
): Promise<FacturacionGuide[]> {
  const complianceEngine = getComplianceEngine()
  const results = await complianceEngine.runFullComplianceCheck(userId)

  const guide: FacturacionGuide[] = []

  // Paso 1: Validar CUIT (RG 4290)
  const rg4290 = results.find(r => r.tipo === 'RG_4290')
  guide.push({
    paso: 1,
    titulo: 'Validar CUIT y Condición IVA',
    descripcion: 'Verifica que tu CUIT esté correcto y tu condición IVA sea la adecuada',
    accion: rg4290?.requiereAccion
      ? 'Verificar CUIT en AFIP'
      : 'CUIT validado correctamente',
    url: 'https://www.afip.gob.ar/landing/default.asp',
    completado: !rg4290?.requiereAccion,
  })

  // Paso 2: Habilitar Facturación Electrónica (RG 4291)
  const rg4291 = results.find(r => r.tipo === 'RG_4291')
  guide.push({
    paso: 2,
    titulo: 'Habilitar Facturación Electrónica',
    descripcion: 'Activa la facturación electrónica en tu cuenta de AFIP',
    accion: rg4291?.requiereAccion
      ? 'Habilitar facturación electrónica'
      : 'Facturación electrónica habilitada',
    url: 'https://www.afip.gob.ar/fe/',
    completado: !rg4291?.requiereAccion,
  })

  // Paso 3: Actualizar Domicilio Fiscal (RG 4292)
  const rg4292 = results.find(r => r.tipo === 'RG_4292')
  guide.push({
    paso: 3,
    titulo: 'Actualizar Domicilio Fiscal',
    descripcion: 'Asegúrate de que tu domicilio fiscal esté actualizado',
    accion: rg4292?.requiereAccion
      ? 'Actualizar domicilio fiscal'
      : 'Domicilio fiscal actualizado',
    url: 'https://www.afip.gob.ar/landing/default.asp',
    completado: !rg4292?.requiereAccion,
  })

  // Paso 4: Configurar Domicilio Fiscal Electrónico (RG 4280)
  const rg4280 = results.find(r => r.tipo === 'RG_4280')
  guide.push({
    paso: 4,
    titulo: 'Configurar Domicilio Fiscal Electrónico (DFE)',
    descripcion: 'Configura tu email para recibir comprobantes electrónicos',
    accion: rg4280?.requiereAccion
      ? 'Configurar DFE'
      : 'DFE configurado correctamente',
    url: 'https://www.afip.gob.ar/fe/',
    completado: !rg4280?.requiereAccion,
  })

  return guide
}

/**
 * Obtiene resumen de cumplimiento en lenguaje simple
 */
export function getComplianceSummary(results: ComplianceCheckResult[]): string {
  const total = results.length
  const validados = results.filter(r => r.estado === 'validado').length
  const requiereAccion = results.filter(r => r.requiereAccion).length

  if (requiereAccion === 0) {
    return `✅ Todo en orden. ${validados}/${total} validaciones cumplidas.`
  }

  return `⚠️ Requiere atención: ${requiereAccion} validación(es) necesitan acción. ${validados}/${total} cumplidas.`
}














