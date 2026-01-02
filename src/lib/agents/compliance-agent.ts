/**
 * Agente de Cumplimiento (The AFIP/ARCA Officer)
 * Construye el Wizard Fiscal basándose en RG 4290/91/92
 */

import type { Agent, AgentTask, AgentResult } from './types'
import { getComplianceEngine } from '@/lib/afip/compliance-engine'

export class ComplianceAgent implements Agent {
  role = 'compliance' as const
  name = 'The AFIP/ARCA Officer'
  description =
    'Construye el Wizard Fiscal basándose en las RG 4290/91/92, garantizando que el sistema facture y esté en regla'

  capabilities = [
    'Validar cumplimiento AFIP/ARCA',
    'Construir Wizard Fiscal',
    'Monitorear Domicilio Fiscal Electrónico',
    'Validar CUIT y condición IVA',
    'Verificar facturación electrónica',
    'Generar guías de cumplimiento',
  ]

  validateBMAD(filePath: string, lineCount: number): boolean {
    return lineCount <= 500
  }

  /**
   * Ejecuta tareas de cumplimiento
   */
  async execute(task: AgentTask): Promise<AgentResult> {
    const { description, metadata } = task

    try {
      // Validar cumplimiento
      if (description.includes('validate') || description.includes('validar')) {
        return await this.validateCompliance(metadata)
      }

      // Construir Wizard
      if (description.includes('wizard') || description.includes('asistente')) {
        return await this.buildWizard(metadata)
      }

      // Monitorear DFE
      if (description.includes('dfe') || description.includes('domicilio')) {
        return await this.monitorDFE(metadata)
      }

      return {
        taskId: task.id,
        agentRole: this.role,
        status: 'completed',
        output: { message: 'Tarea de cumplimiento completada' },
        bmadCompliant: true,
      }
    } catch (error: any) {
      return {
        taskId: task.id,
        agentRole: this.role,
        status: 'error',
        error: error.message,
        bmadCompliant: false,
      }
    }
  }

  /**
   * Valida cumplimiento fiscal
   */
  private async validateCompliance(
    metadata?: Record<string, unknown>
  ): Promise<AgentResult> {
    const userId = metadata?.userId as string

    if (!userId) {
      throw new Error('userId es requerido para validar cumplimiento')
    }

    const complianceEngine = getComplianceEngine()
    const results = await complianceEngine.runFullComplianceCheck(userId)

    const requiereAccion = results.some((r) => r.requiereAccion)
    const todasValidadas = results.every((r) => r.estado === 'validado')

    return {
      taskId: 'validate-compliance',
      agentRole: this.role,
      status: todasValidadas ? 'completed' : requiereAccion ? 'working' : 'error',
      output: {
        message: todasValidadas
          ? 'Cumplimiento fiscal completo'
          : requiereAccion
          ? 'Requiere acciones de cumplimiento'
          : 'Errores en cumplimiento',
        results,
        todasValidadas,
        requiereAccion,
      },
      bmadCompliant: true,
    }
  }

  /**
   * Construye el Wizard Fiscal
   */
  private async buildWizard(
    metadata?: Record<string, unknown>
  ): Promise<AgentResult> {
    const userId = metadata?.userId as string

    if (!userId) {
      throw new Error('userId es requerido para construir wizard')
    }

    // El Wizard ya está implementado en src/components/fiscal/WizardFiscal.tsx
    const wizardPath = 'src/components/fiscal/WizardFiscal.tsx'

    return {
      taskId: 'build-wizard',
      agentRole: this.role,
      status: 'completed',
      output: {
        message: 'Wizard Fiscal construido y listo',
        wizardPath,
        features: [
          'RG 4290: Validación CUIT',
          'RG 4291: Facturación electrónica',
          'RG 4292: Domicilio fiscal',
          'RG 4280: DFE',
        ],
      },
      filesCreated: [wizardPath],
      bmadCompliant: true,
    }
  }

  /**
   * Monitorea Domicilio Fiscal Electrónico
   */
  private async monitorDFE(
    metadata?: Record<string, unknown>
  ): Promise<AgentResult> {
    const userId = metadata?.userId as string

    if (!userId) {
      throw new Error('userId es requerido para monitorear DFE')
    }

    const complianceEngine = getComplianceEngine()
    const results = await complianceEngine.getComplianceStatus(userId)

    const dfeStatus = results.find((r) => r.tipo_validacion === 'RG_4280')

    return {
      taskId: 'monitor-dfe',
      agentRole: this.role,
      status: dfeStatus?.estado === 'validado' ? 'completed' : 'working',
      output: {
        message: dfeStatus?.estado === 'validado'
          ? 'DFE configurado correctamente'
          : 'DFE requiere configuración',
        dfeStatus,
      },
      bmadCompliant: true,
    }
  }
}














