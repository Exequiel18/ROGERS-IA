/**
 * Agente Supervisor Fiscal
 * Valida lógica de cobros: margen de Mercado Pago (3.5%), compliance AFIP/ARCA
 * Se comunica con Wizard Fiscal de Antigravity para combinar fuerzas
 */

import type { ValidationResult } from './architecture-supervisor'
import { getAgentBridge } from '@/lib/antigravity/agent-bridge'

export class FiscalSupervisor {
  private active = true
  private bridge = getAgentBridge()

  /**
   * Valida código según reglas fiscales y de cobros
   */
  async validate(
    code: string,
    filePath?: string,
    rules: any[] = []
  ): Promise<ValidationResult> {
    const issues: string[] = []
    const suggestions: string[] = []
    let score = 100

    // 1. Validar que se reste comisión de Mercado Pago (3.5%)
    const hasMercadoPago = code.includes('mercadopago') || code.includes('MercadoPago')
    const hasPayment = code.includes('payment') || code.includes('pago') || code.includes('ingreso')
    
    if (hasMercadoPago || hasPayment) {
      // Buscar cálculos de ingreso neto
      const netIncomePatterns = [
        /ingreso.*neto/i,
        /net.*income/i,
        /monto.*neto/i,
        /amount.*net/i,
      ]
      
      const hasNetCalculation = netIncomePatterns.some(pattern => pattern.test(code))
      
      // Verificar que se reste 3.5%
      const commissionPatterns = [
        /\*?\s*0?\.?035/,
        /\*?\s*3\.5\s*\/\s*100/,
        /comision.*3\.5/i,
        /commission.*3\.5/i,
        /monto.*-\s*\(.*\*?\s*0?\.?035/,
      ]
      
      const hasCommission = commissionPatterns.some(pattern => pattern.test(code))
      
      if (hasNetCalculation && !hasCommission) {
        issues.push(`❌ CRÍTICO: Cálculo de ingreso neto sin restar comisión de Mercado Pago (3.5%). Esto rompe el margen de ROI.`)
        score -= 50
      } else if (hasMercadoPago && !hasCommission) {
        suggestions.push(`💡 Verifica que se reste la comisión de Mercado Pago (3.5%) antes de guardar ingreso neto.`)
        score -= 10
      }
    }

    // 2. Validar compliance AFIP/ARCA (RG 4290/91)
    const hasAFIP = code.includes('afip') || code.includes('AFIP')
    const hasARCA = code.includes('arca') || code.includes('ARCA')
    const hasCUIT = code.includes('cuit') || code.includes('CUIT')
    
    if (hasCUIT && !hasAFIP && !hasARCA) {
      suggestions.push(`💡 Considera validar CUIT con AFIP/ARCA según RG 4290/91.`)
      score -= 5
    }

    // 3. Validar protección de datos (Ley 25.326)
    const hasPersonalData = code.match(/\b(dni|email|telefono|direccion|nombre|apellido)\b/gi)
    if (hasPersonalData && hasPersonalData.length > 0) {
      const hasEncryption = code.includes('encrypt') || code.includes('hash') || code.includes('bcrypt')
      if (!hasEncryption) {
        suggestions.push(`💡 Datos personales detectados. Considera encriptación según Ley 25.326.`)
        score -= 5
      }
    }

    // 4. Validar que no se use negro puro (#000000) - REGLA #10
    if (code.includes('#000000') || code.includes('rgb(0,0,0)') || code.includes('black')) {
      issues.push(`❌ Uso de negro puro (#000000) detectado. Usar grises profundos (#121212) para evitar fatiga visual.`)
      score -= 15
    }

    const result: ValidationResult = {
      approved: issues.length === 0,
      score: Math.max(0, score),
      issues,
      suggestions,
    }

    // Sincronizar con Wizard Fiscal de Antigravity (en background, no bloquea)
    this.bridge.syncWithAntigravity({
      agentId: 'wizard_fiscal',
      validationResult: result,
      code,
      filePath,
      context: {
        hasMercadoPago,
        hasPayment,
        hasCommission,
        hasAFIP,
        hasARCA,
      },
    }).catch(error => {
      console.warn('[FiscalSupervisor] Error sincronizando con Antigravity:', error)
    })

    return result
  }

  isActive(): boolean {
    return this.active
  }
}



