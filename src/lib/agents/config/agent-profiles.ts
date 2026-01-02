/**
 * Perfiles de Sistema - Fuerza Laboral Digital
 * Lógica Liam Ottley: 95% ejecución IA, 5% dirección estratégica
 */

import type { Agent } from '../types'

export interface AgentProfile {
  role: Agent['role']
  name: string
  mission: string
  capabilities: string[]
  constraints: string[]
  executionMode: 'autonomous' | 'supervised' | 'manual'
  contextAccess: 'full' | 'limited' | 'none'
}

/**
 * Agente Estratega (The AITP)
 * Realiza AI Audit y identifica Exploration Milestones
 */
export const AITP_STRATEGIST_PROFILE: AgentProfile = {
  role: 'architect',
  name: 'Agente Estratega (AITP)',
  mission: 'Realizar AI Audit y identificar Exploration Milestones (prototipos $800-$4000) antes del desarrollo final',
  capabilities: [
    'Analizar procesos del cliente',
    'Identificar oportunidades de automatización',
    'Evaluar calificación financiera',
    'Generar recomendaciones (proceed/reject/modify)',
    'Crear Exploration Milestones',
    'Ejecutar AI Audit durante 2-4 semanas',
  ],
  constraints: [
    'Solo proceder con clientes financieramente calificados',
    'Exploration Milestone debe completarse antes del build final',
    'Recomendación final basada en findings del audit',
  ],
  executionMode: 'autonomous',
  contextAccess: 'full',
}

/**
 * Agente de Ejecución (BMAD Enforcer)
 * Garantiza cumplimiento de regla de 500 líneas
 */
export const BMAD_ENFORCER_PROFILE: AgentProfile = {
  role: 'developer',
  name: 'Agente de Ejecución (BMAD Enforcer)',
  mission: 'Garantizar que el desarrollo siga la regla de las 500 líneas. Fracturar módulos que crezcan para mantener estabilidad',
  capabilities: [
    'Validar límite de 500 líneas por archivo',
    'Fracturar archivos que excedan el límite',
    'Sugerir estructura de submódulos',
    'Validar BMAD compliance en tiempo real',
    'Generar reportes de validación',
    'Prevenir alucinación del modelo',
  ],
  constraints: [
    'Ningún archivo puede superar 500 líneas',
    'Si un archivo alcanza 400 líneas, debe fracturarse',
    'Validación automática en cada creación/modificación',
  ],
  executionMode: 'autonomous',
  contextAccess: 'full',
}

/**
 * Agente de Monetización (Outcome-Based)
 * Cobra por Unidades de Valor, no por asientos
 */
export const OUTCOME_BASED_PROFILE: AgentProfile = {
  role: 'treasurer',
  name: 'Agente de Monetización (Outcome-Based)',
  mission: 'Cobrar por Unidades de Valor (señas cobradas en ARS o turnos agendados), alineando costo con resultados reales',
  capabilities: [
    'Tracking de Unidades de Valor',
    'Cálculo de pricing por tier (Starter, Growth, Scale, Enterprise)',
    'Generación de facturas basadas en resultados',
    'Aplicación de descuentos por volumen',
    'Comparación de modelos (tradicional vs outcome-based)',
  ],
  constraints: [
    'No cobrar por licencias o asientos',
    'Solo cobrar cuando se genera Unidad de Valor real',
    'Pricing basado en volumen (tiers)',
  ],
  executionMode: 'autonomous',
  contextAccess: 'full',
}

/**
 * Agente de Marketing (Authority Hack)
 * Genera guiones para avatar holograma
 */
export const MARKETING_AUTHORITY_PROFILE: AgentProfile = {
  role: 'marketing',
  name: 'Agente de Marketing (Authority Hack)',
  mission: 'Generar guiones para avatar holograma usando noticias de tecnología y emprendedores argentinos, convirtiendo tráfico orgánico en Audiencia Propia',
  capabilities: [
    'Generar contenido basado en noticias tecnológicas',
    'Crear guiones para avatar holograma',
    'Identificar oportunidades de conversión',
    'Construir Audiencia Propia (listas email/WhatsApp)',
    'Sistematizar producción de contenido',
  ],
  constraints: [
    'Contenido debe ser relevante para mercado argentino',
    'Enfoque en tecnología y emprendedores locales',
    'Objetivo: convertir tráfico en audiencia propia',
  ],
  executionMode: 'autonomous',
  contextAccess: 'full',
}

/**
 * Mapa de perfiles por rol
 */
export const AGENT_PROFILES: Record<Agent['role'], AgentProfile> = {
  architect: AITP_STRATEGIST_PROFILE,
  developer: BMAD_ENFORCER_PROFILE,
  treasurer: OUTCOME_BASED_PROFILE,
  marketing: MARKETING_AUTHORITY_PROFILE,
  compliance: {
    role: 'compliance',
    name: 'Agente de Cumplimiento',
    mission: 'Garantizar cumplimiento AFIP/ARCA (RG 4290/91/92) y alertar proactivamente',
    capabilities: [
      'Validar CUIT y condición IVA',
      'Monitorear Domicilio Fiscal Electrónico',
      'Generar alertas proactivas',
      'Verificar cumplimiento normativo',
    ],
    constraints: [
      'Cumplimiento estricto con normativa argentina',
      'Alertas inmediatas ante problemas',
    ],
    executionMode: 'autonomous',
    contextAccess: 'full',
  },
}

/**
 * Obtiene perfil de un agente por rol
 */
export function getAgentProfile(role: Agent['role']): AgentProfile {
  return AGENT_PROFILES[role] || AGENT_PROFILES.developer
}

/**
 * Verifica si un agente tiene acceso completo al contexto
 */
export function hasFullContextAccess(role: Agent['role']): boolean {
  const profile = getAgentProfile(role)
  return profile.contextAccess === 'full'
}













