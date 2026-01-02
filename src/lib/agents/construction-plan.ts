/**
 * Plan de Construcción Inicial - ROGERS IA
 * Definido por el Agente Arquitecto
 */

import type { AgentTask } from './types'

/**
 * Plan de construcción fase 1: Infraestructura base
 */
export function getPhase1Tasks(): AgentTask[] {
  return [
    {
      id: 'phase1-validate-structure',
      agentRole: 'architect',
      description: 'Validar estructura del proyecto y cumplimiento BMAD',
      priority: 'high',
      metadata: {
        action: 'validate',
      },
    },
    {
      id: 'phase1-verify-supabase',
      agentRole: 'developer',
      description: 'Verificar conexión con Supabase y configuración',
      priority: 'high',
      dependencies: ['phase1-validate-structure'],
      metadata: {
        action: 'connect-supabase',
      },
    },
    {
      id: 'phase1-verify-rag',
      agentRole: 'developer',
      description: 'Verificar que RAG Engine esté funcionando con knowledge_base',
      priority: 'high',
      dependencies: ['phase1-verify-supabase'],
      metadata: {
        action: 'implement-rag',
        ragFeature: 'context-search',
      },
    },
    {
      id: 'phase1-verify-compliance',
      agentRole: 'compliance',
      description: 'Verificar que Wizard Fiscal esté construido y funcional',
      priority: 'high',
      dependencies: ['phase1-verify-supabase'],
      metadata: {
        action: 'build-wizard',
      },
    },
    {
      id: 'phase1-verify-payments',
      agentRole: 'treasurer',
      description: 'Verificar integración con Mercado Pago Checkout API',
      priority: 'high',
      dependencies: ['phase1-verify-supabase'],
      metadata: {
        action: 'connect-payments',
      },
    },
  ]
}

/**
 * Plan de construcción fase 2: Features críticas
 */
export function getPhase2Tasks(): AgentTask[] {
  return [
    {
      id: 'phase2-dashboard-components',
      agentRole: 'developer',
      description: 'Verificar componentes del Dashboard de 4 Números Mágicos',
      priority: 'high',
      dependencies: ['phase1-verify-rag'],
      metadata: {
        action: 'verify-components',
        components: ['MagicNumbers', 'ConversationsCard', 'LeadsCard', 'VentasCard', 'TareaSemanalCard'],
      },
    },
    {
      id: 'phase2-api-routes',
      agentRole: 'developer',
      description: 'Verificar API Routes para dashboard y webhooks',
      priority: 'high',
      dependencies: ['phase2-dashboard-components'],
      metadata: {
        action: 'verify-api-routes',
        routes: ['/api/dashboard/conversaciones', '/api/dashboard/leads', '/api/dashboard/ventas', '/api/webhooks/mercadopago'],
      },
    },
    {
      id: 'phase2-scoring-system',
      agentRole: 'developer',
      description: 'Verificar sistema de Scoring Determinista',
      priority: 'high',
      dependencies: ['phase1-verify-supabase'],
      metadata: {
        action: 'verify-scoring',
      },
    },
  ]
}

/**
 * Plan de construcción fase 3: Integraciones
 */
export function getPhase3Tasks(): AgentTask[] {
  return [
    {
      id: 'phase3-whatsapp-integration',
      agentRole: 'developer',
      description: 'Verificar integración WhatsApp Business API y handoff',
      priority: 'medium',
      dependencies: ['phase2-api-routes'],
      metadata: {
        action: 'verify-whatsapp',
      },
    },
    {
      id: 'phase3-n8n-orchestration',
      agentRole: 'developer',
      description: 'Verificar configuración de n8n y Kill Criteria',
      priority: 'medium',
      dependencies: ['phase2-scoring-system'],
      metadata: {
        action: 'verify-n8n',
      },
    },
    {
      id: 'phase3-compliance-monitoring',
      agentRole: 'compliance',
      description: 'Configurar monitoreo continuo de cumplimiento AFIP/ARCA',
      priority: 'high',
      dependencies: ['phase1-verify-compliance'],
      metadata: {
        action: 'monitor-dfe',
      },
    },
  ]
}

/**
 * Plan de construcción fase 4: Marketing y contenido
 */
export function getPhase4Tasks(): AgentTask[] {
  return [
    {
      id: 'phase4-youtube-scripts',
      agentRole: 'marketing',
      description: 'Generar guiones iniciales para YouTube con Authority Hack',
      priority: 'low',
      metadata: {
        action: 'generate-script',
        platform: 'youtube',
        topic: 'tecnologia_argentina',
        duration: 120,
      },
    },
    {
      id: 'phase4-reels-scripts',
      agentRole: 'marketing',
      description: 'Generar guiones para Reels',
      priority: 'low',
      metadata: {
        action: 'generate-script',
        platform: 'reels',
        topic: 'emprendedores_argentinos',
        duration: 30,
      },
    },
    {
      id: 'phase4-lead-magnets',
      agentRole: 'marketing',
      description: 'Crear lead magnets automatizados',
      priority: 'medium',
      metadata: {
        action: 'create-lead-magnet',
        magnetType: 'link_pago',
      },
    },
  ]
}

/**
 * Plan completo de construcción
 */
export function getFullConstructionPlan(): AgentTask[] {
  return [
    ...getPhase1Tasks(),
    ...getPhase2Tasks(),
    ...getPhase3Tasks(),
    ...getPhase4Tasks(),
  ]
}














