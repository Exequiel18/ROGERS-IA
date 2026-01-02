import { NextResponse } from 'next/server'
import { validateBMADFiles, generateBMADReport } from '@/lib/agents/bmad-validator'

/**
 * Endpoint para generar reporte de validación BMAD
 * Escanea archivos del proyecto y valida cumplimiento
 */
export async function GET() {
  try {
    // Lista de archivos críticos a validar
    const criticalFiles = [
      'src/lib/agents/orchestrator.ts',
      'src/lib/agents/architect-agent.ts',
      'src/lib/agents/developer-agent.ts',
      'src/lib/agents/compliance-agent.ts',
      'src/lib/agents/treasurer-agent.ts',
      'src/lib/agents/marketing-agent.ts',
      'src/lib/ai/context-engine.ts',
      'src/lib/ai/embeddings.ts',
      'src/lib/ai/vector-search.ts',
      'src/lib/ai/prompt-builder.ts',
      'src/lib/afip/compliance-engine.ts',
      'src/lib/mercadopago/checkout-client.ts',
      'src/lib/services/scoring.ts',
      'src/components/fiscal/WizardFiscal.tsx',
    ]

    // Validar archivos
    const results = await validateBMADFiles(criticalFiles)
    const report = generateBMADReport(results)

    return NextResponse.json({
      success: true,
      report,
      details: results,
      summary: {
        complianceRate: `${Math.round((report.compliant / report.total) * 100)}%`,
        needsAttention: report.violations > 0 || report.warnings > 0,
      },
    })
  } catch (error: any) {
    console.error('Error generando reporte BMAD:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Error generando reporte BMAD',
      },
      { status: 500 }
    )
  }
}














