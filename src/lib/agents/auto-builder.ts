/**
 * Constructor Autónomo - ROGERS IA
 * Los agentes construyen el sistema de principio a fin
 */

import { getOrchestrator } from './orchestrator'
import { getFullConstructionPlan } from './construction-plan'
import type { AgentTask } from './types'

export interface BuildPhase {
  name: string
  description: string
  tasks: AgentTask[]
  dependencies?: string[]
}

/**
 * Constructor que ejecuta todas las fases de construcción
 */
export class AutoBuilder {
  private orchestrator = getOrchestrator()

  /**
   * Construye ROGERS IA de principio a fin
   */
  async buildComplete(): Promise<{
    phases: BuildPhase[]
    results: any[]
    report: any
  }> {
    const phases = this.getBuildPhases()
    const allResults: any[] = []

    console.log('🏗️  Iniciando construcción autónoma de ROGERS IA...\n')

    // Ejecutar cada fase
    for (const phase of phases) {
      console.log(`\n📦 Fase: ${phase.name}`)
      console.log(`   ${phase.description}\n`)

      // Agregar tareas de la fase
      this.orchestrator.addTasks(phase.tasks)

      // Ejecutar tareas
      const phaseResults = await this.orchestrator.executeAll()
      allResults.push(...phaseResults)

      // Mostrar progreso
      const completed = phaseResults.filter((r) => r.status === 'completed').length
      console.log(`   ✅ Completadas: ${completed}/${phase.tasks.length}`)
    }

    const report = this.orchestrator.generateReport()

    return {
      phases,
      results: allResults,
      report,
    }
  }

  /**
   * Define todas las fases de construcción
   */
  private getBuildPhases(): BuildPhase[] {
    return [
      {
        name: 'Fase 1: Infraestructura Base',
        description: 'Validar estructura, conectar Supabase, verificar RAG',
        tasks: [
          {
            id: 'build-validate-structure',
            agentRole: 'architect',
            description: 'Validar estructura del proyecto y cumplimiento BMAD',
            priority: 'high',
            metadata: { action: 'validate', buildMode: true },
          },
          {
            id: 'build-verify-supabase',
            agentRole: 'developer',
            description: 'Verificar y configurar conexión con Supabase',
            priority: 'high',
            dependencies: ['build-validate-structure'],
            metadata: { action: 'connect-supabase', buildMode: true },
          },
          {
            id: 'build-verify-rag',
            agentRole: 'developer',
            description: 'Verificar que RAG Engine funcione con knowledge_base',
            priority: 'high',
            dependencies: ['build-verify-supabase'],
            metadata: { action: 'implement-rag', ragFeature: 'context-search' },
          },
        ],
      },
      {
        name: 'Fase 2: Features Críticas',
        description: 'Dashboard, API Routes, Sistema de Scoring',
        tasks: [
          {
            id: 'build-dashboard',
            agentRole: 'developer',
            description: 'Verificar componentes del Dashboard de 4 Números Mágicos',
            priority: 'high',
            dependencies: ['build-verify-rag'],
            metadata: {
              action: 'verify-components',
              components: ['MagicNumbers', 'ConversationsCard', 'LeadsCard', 'VentasCard', 'TareaSemanalCard'],
            },
          },
          {
            id: 'build-api-routes',
            agentRole: 'developer',
            description: 'Verificar API Routes para dashboard y webhooks',
            priority: 'high',
            dependencies: ['build-dashboard'],
            metadata: {
              action: 'verify-api-routes',
              routes: ['/api/dashboard/conversaciones', '/api/dashboard/leads', '/api/dashboard/ventas'],
            },
          },
          {
            id: 'build-scoring',
            agentRole: 'developer',
            description: 'Verificar sistema de Scoring Determinista',
            priority: 'high',
            dependencies: ['build-verify-supabase'],
            metadata: { action: 'verify-scoring' },
          },
        ],
      },
      {
        name: 'Fase 3: Integraciones Operativas',
        description: 'WhatsApp, Mercado Pago, Compliance',
        tasks: [
          {
            id: 'build-whatsapp-integration',
            agentRole: 'developer',
            description: 'Verificar integración WhatsApp Business API y acciones',
            priority: 'high',
            dependencies: ['build-api-routes'],
            metadata: { action: 'verify-whatsapp' },
          },
          {
            id: 'build-mercadopago-integration',
            agentRole: 'treasurer',
            description: 'Verificar integración Mercado Pago Checkout API',
            priority: 'high',
            dependencies: ['build-whatsapp-integration'],
            metadata: { action: 'verify-payments' },
          },
          {
            id: 'build-compliance-monitoring',
            agentRole: 'compliance',
            description: 'Configurar monitoreo continuo de cumplimiento AFIP/ARCA',
            priority: 'high',
            dependencies: ['build-verify-supabase'],
            metadata: { action: 'monitor-dfe' },
          },
        ],
      },
      {
        name: 'Fase 4: Orquestación n8n',
        description: 'Configurar workflows y triggers',
        tasks: [
          {
            id: 'build-n8n-workflows',
            agentRole: 'developer',
            description: 'Configurar workflows de n8n y Kill Criteria',
            priority: 'medium',
            dependencies: ['build-scoring'],
            metadata: { action: 'verify-n8n' },
          },
          {
            id: 'build-webhooks',
            agentRole: 'developer',
            description: 'Configurar webhooks para WhatsApp, Mercado Pago y n8n',
            priority: 'high',
            dependencies: ['build-n8n-workflows'],
            metadata: { action: 'verify-webhooks' },
          },
        ],
      },
      {
        name: 'Fase 5: Validación Final',
        description: 'Validar BMAD, generar reportes, verificar integraciones',
        tasks: [
          {
            id: 'build-validate-bmad',
            agentRole: 'architect',
            description: 'Validar cumplimiento BMAD de todos los archivos',
            priority: 'high',
            metadata: { action: 'validate-bmad' },
          },
          {
            id: 'build-generate-reports',
            agentRole: 'architect',
            description: 'Generar reportes de construcción',
            priority: 'medium',
            dependencies: ['build-validate-bmad'],
            metadata: { action: 'generate-reports' },
          },
        ],
      },
    ]
  }

  /**
   * Construye una fase específica
   */
  async buildPhase(phaseName: string): Promise<any> {
    const phases = this.getBuildPhases()
    const phase = phases.find((p) => p.name === phaseName)

    if (!phase) {
      throw new Error(`Fase ${phaseName} no encontrada`)
    }

    this.orchestrator.addTasks(phase.tasks)
    const results = await this.orchestrator.executeAll()

    return {
      phase,
      results,
      report: this.orchestrator.generateReport(),
    }
  }
}

/**
 * Instancia singleton
 */
let autoBuilderInstance: AutoBuilder | null = null

export function getAutoBuilder(): AutoBuilder {
  if (!autoBuilderInstance) {
    autoBuilderInstance = new AutoBuilder()
  }
  return autoBuilderInstance
}

