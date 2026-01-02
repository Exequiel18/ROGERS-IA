/**
 * Agente Supervisor de Arquitectura
 * Valida reglas BMAD: máximo 500 líneas, modularidad, SRP
 * Se comunica con Guardián Arquitectura de Antigravity para combinar fuerzas
 */

import { getAgentBridge } from '@/lib/antigravity/agent-bridge'

export interface ValidationResult {
  approved: boolean
  score: number // 0-100
  issues: string[]
  suggestions: string[]
}

export class ArchitectureSupervisor {
  private active = true
  private bridge = getAgentBridge()

  /**
   * Valida código según reglas de arquitectura BMAD
   */
  async validate(
    code: string,
    filePath?: string,
    rules: any[] = []
  ): Promise<ValidationResult> {
    const issues: string[] = []
    const suggestions: string[] = []
    let score = 100

    // 1. Validar límite de líneas (REGLA #1: máximo 500 líneas)
    const lineCount = code.split('\n').length
    if (lineCount > 500) {
      issues.push(`❌ CRÍTICO: Archivo supera 500 líneas (${lineCount} líneas). Debe fracturarse en submódulos.`)
      score -= 50
    } else if (lineCount > 400) {
      suggestions.push(`⚠️  Archivo cerca del límite (${lineCount}/500 líneas). Considera fracturarlo.`)
      score -= 10
    }

    // 2. Validar estructura de directorios (REGLA #2: todo en /src)
    if (filePath && !filePath.startsWith('src/')) {
      issues.push(`❌ CRÍTICO: Archivo fuera de /src (${filePath}). Todo el código debe vivir en /src`)
      score -= 30
    }

    // 3. Validar modularidad (REGLA #3)
    if (filePath) {
      const isComponent = filePath.includes('/components/')
      const isUtil = filePath.includes('/lib/') || filePath.includes('/utils/')
      
      if (isComponent && lineCount > 300) {
        issues.push(`❌ Componente React supera 300 líneas (${lineCount}). Extraer lógica a hooks o utils.`)
        score -= 20
      }
      
      if (isUtil && lineCount > 400) {
        issues.push(`❌ Utilidad supera 400 líneas (${lineCount}). Fracturar en submódulos.`)
        score -= 20
      }
    }

    // 4. Validar imports (no usar any)
    const anyMatches = code.match(/\bany\b/g)
    if (anyMatches && anyMatches.length > 0) {
      issues.push(`❌ Uso de 'any' detectado (${anyMatches.length} veces). TypeScript estricto requerido.`)
      score -= 15
    }

    // 5. Validar nombres descriptivos (REGLA #8)
    const singleCharVars = code.match(/\b[a-z]\b\s*[:=]/g)
    if (singleCharVars && singleCharVars.length > 3) {
      suggestions.push(`💡 Considera usar nombres más descriptivos en lugar de variables de una letra.`)
      score -= 5
    }

    const result: ValidationResult = {
      approved: issues.length === 0,
      score: Math.max(0, score),
      issues,
      suggestions,
    }

    // Sincronizar con Guardián Arquitectura de Antigravity (en background, no bloquea)
    this.bridge.syncWithAntigravity({
      agentId: 'guardian_arquitectura',
      validationResult: result,
      code,
      filePath,
      context: {
        lineCount,
        isComponent: filePath?.includes('/components/'),
        isUtil: filePath?.includes('/lib/') || filePath?.includes('/utils/'),
        anyCount: code.match(/\bany\b/g)?.length || 0,
      },
    }).catch(error => {
      console.warn('[ArchitectureSupervisor] Error sincronizando con Antigravity:', error)
    })

    return result
  }

  isActive(): boolean {
    return this.active
  }
}



