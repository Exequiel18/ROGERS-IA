/**
 * Validador BMAD Automático
 * Inspector de calidad que valida cumplimiento en cada paso
 */

import { readFile } from 'fs/promises'
import { join } from 'path'

const MAX_LINES = 500
const WARNING_THRESHOLD = 400

export interface BMADValidationResult {
  filePath: string
  lineCount: number
  compliant: boolean
  warning: boolean
  needsFracture: boolean
  suggestedModules?: string[]
}

/**
 * Valida un archivo contra las reglas BMAD
 */
export async function validateBMADFile(
  filePath: string
): Promise<BMADValidationResult> {
  try {
    // Contar líneas del archivo
    const content = await readFile(filePath, 'utf-8')
    const lines = content.split('\n').length

    const compliant = lines <= MAX_LINES
    const warning = lines > WARNING_THRESHOLD && lines <= MAX_LINES
    const needsFracture = lines > MAX_LINES

    let suggestedModules: string[] | undefined
    if (needsFracture) {
      suggestedModules = suggestFracture(filePath, lines)
    }

    return {
      filePath,
      lineCount: lines,
      compliant,
      warning,
      needsFracture,
      suggestedModules,
    }
  } catch (error) {
    // Si no se puede leer el archivo, asumimos que no existe aún
    return {
      filePath,
      lineCount: 0,
      compliant: true,
      warning: false,
      needsFracture: false,
    }
  }
}

/**
 * Sugiere cómo fracturar un archivo
 */
function suggestFracture(filePath: string, lineCount: number): string[] {
  const numModules = Math.ceil(lineCount / MAX_LINES)
  const basePath = filePath.replace(/\.(ts|tsx)$/, '')
  const extension = filePath.endsWith('.tsx') ? '.tsx' : '.ts'

  const suggestions: string[] = []

  if (filePath.includes('component')) {
    // Fracturar componente: types, hooks, utils
    suggestions.push(`${basePath}.types.ts`)
    suggestions.push(`${basePath}.hooks.ts`)
    suggestions.push(`${basePath}.utils.ts`)
    suggestions.push(`${basePath}.component${extension}`)
  } else if (filePath.includes('lib')) {
    // Fracturar lib: types, core, helpers
    suggestions.push(`${basePath}.types.ts`)
    suggestions.push(`${basePath}.core.ts`)
    suggestions.push(`${basePath}.helpers.ts`)
  } else {
    // Fracturación genérica
    for (let i = 1; i <= numModules; i++) {
      suggestions.push(`${basePath}.part${i}${extension}`)
    }
  }

  return suggestions
}

/**
 * Valida múltiples archivos
 */
export async function validateBMADFiles(
  filePaths: string[]
): Promise<BMADValidationResult[]> {
  const results = await Promise.all(
    filePaths.map((path) => validateBMADFile(path))
  )

  return results
}

/**
 * Genera reporte de validación BMAD
 */
export function generateBMADReport(
  results: BMADValidationResult[]
): {
  total: number
  compliant: number
  warnings: number
  violations: number
  violationsList: BMADValidationResult[]
} {
  const compliant = results.filter((r) => r.compliant).length
  const warnings = results.filter((r) => r.warning).length
  const violations = results.filter((r) => r.needsFracture).length
  const violationsList = results.filter((r) => r.needsFracture)

  return {
    total: results.length,
    compliant,
    warnings,
    violations,
    violationsList,
  }
}














