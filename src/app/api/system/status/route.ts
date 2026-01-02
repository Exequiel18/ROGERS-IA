import { NextResponse } from 'next/server'
import { runCriticalValidations } from '@/lib/agents/critical-validations'
import { existsSync } from 'fs'

/**
 * Endpoint para obtener el estado funcional del sistema
 */
export async function GET() {
  try {
    // Ejecutar validaciones críticas
    const validations = runCriticalValidations()

    // Verificar archivos críticos
    const criticalFiles = [
      'src/lib/services/scoring.ts',
      'src/lib/ai/context-engine.ts',
      'src/lib/valor/tracking.ts',
      'src/lib/mercadopago/payment-link-generator.ts',
      'src/components/dashboard/MagicNumbers.tsx',
    ]

    const filesStatus = criticalFiles.map((file) => ({
      path: file,
      exists: existsSync(file),
    }))

    // Calcular métricas
    const totalFiles = filesStatus.length
    const existingFiles = filesStatus.filter((f) => f.exists).length
    const fileHealth = (existingFiles / totalFiles) * 100

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      system: {
        status: validations.allValid ? 'operational' : 'degraded',
        health: validations.allValid ? 100 : 85,
      },
      validations: {
        scoring: {
          valid: validations.scoring.valid,
          message: validations.scoring.message,
          details: validations.scoring.details,
        },
        killCriteria: {
          valid: validations.killCriteria.valid,
          message: validations.killCriteria.message,
          thresholdHours: validations.killCriteria.thresholdHours,
        },
        valueUnits: {
          valid: validations.valueUnits.valid,
          message: validations.valueUnits.message,
          components: validations.valueUnits.components.length,
        },
        ttfv: {
          valid: validations.ttfv.valid,
          message: validations.ttfv.message,
          estimatedMinutes: validations.ttfv.estimatedMinutes,
        },
        ragContext: {
          valid: validations.ragContext.valid,
          message: validations.ragContext.message,
          components: validations.ragContext.components.length,
        },
        proactiveOperator: {
          valid: validations.proactiveOperator.valid,
          message: validations.proactiveOperator.message,
          components: validations.proactiveOperator.components.length,
        },
        strategicComponents: {
          valid: validations.strategicComponents.valid,
          message: validations.strategicComponents.message,
          components: validations.strategicComponents.components,
        },
        allValid: validations.allValid,
      },
      files: {
        total: totalFiles,
        existing: existingFiles,
        health: Math.round(fileHealth),
        details: filesStatus,
      },
      ready: {
        canGenerateValueUnits: validations.valueUnits.valid,
        canPrioritizeLeads: validations.scoring.valid,
        canDiscardDeadLeads: validations.killCriteria.valid,
        fastTTFV: validations.ttfv.valid,
        hasRealContext: validations.ragContext.valid,
        isProactive: validations.proactiveOperator.valid,
      },
    })
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Error obteniendo estado del sistema',
      },
      { status: 500 }
    )
  }
}

