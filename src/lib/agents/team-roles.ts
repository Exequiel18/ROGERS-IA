/**
 * Team Roles - Estructura de Escalamiento
 * Define roles del equipo (Senior AI Developer vs CTO)
 * Guardrails BMAD para evitar alucinaciones
 */

export type TeamRole = 'senior-ai-developer' | 'cto' | 'architect' | 'developer'

export interface RoleDefinition {
  role: TeamRole
  responsibilities: string[]
  bmadLimits: {
    maxLinesPerFile: number
    maxFilesPerModule: number
    validationRequired: boolean
  }
  allowedActions: string[]
  restrictedActions: string[]
}

/**
 * Definiciones de roles del equipo
 */
export const TEAM_ROLES: Record<TeamRole, RoleDefinition> = {
  'senior-ai-developer': {
    role: 'senior-ai-developer',
    responsibilities: [
      'Construir código bajo método BMAD',
      'Validar cumplimiento de límites de líneas',
      'Fracturar archivos que excedan 500 líneas',
      'Implementar features específicas',
    ],
    bmadLimits: {
      maxLinesPerFile: 500,
      maxFilesPerModule: 10,
      validationRequired: true,
    },
    allowedActions: [
      'create-file',
      'modify-file',
      'validate-bmad',
      'fracture-file',
    ],
    restrictedActions: ['delete-module', 'change-architecture'],
  },

  cto: {
    role: 'cto',
    responsibilities: [
      'Orquestar arquitectura total',
      'Definir estructura de módulos',
      'Aprobar cambios arquitectónicos',
      'Supervisar cumplimiento BMAD',
    ],
    bmadLimits: {
      maxLinesPerFile: 500,
      maxFilesPerModule: 20,
      validationRequired: true,
    },
    allowedActions: [
      'create-module',
      'delete-module',
      'change-architecture',
      'approve-build',
      'validate-bmad-all',
    ],
    restrictedActions: [],
  },

  architect: {
    role: 'architect',
    responsibilities: [
      'Diseñar estructura de módulos',
      'Validar BMAD compliance',
      'Generar reportes',
      'Coordinar construcción',
    ],
    bmadLimits: {
      maxLinesPerFile: 500,
      maxFilesPerModule: 15,
      validationRequired: true,
    },
    allowedActions: [
      'validate-bmad',
      'generate-report',
      'coordinate-build',
    ],
    restrictedActions: ['create-file', 'modify-file'],
  },

  developer: {
    role: 'developer',
    responsibilities: [
      'Implementar código',
      'Conectar integraciones',
      'Escribir tests',
      'Documentar código',
    ],
    bmadLimits: {
      maxLinesPerFile: 400, // Más estricto para developers
      maxFilesPerModule: 8,
      validationRequired: true,
    },
    allowedActions: ['create-file', 'modify-file', 'write-tests'],
    restrictedActions: [
      'change-architecture',
      'delete-module',
      'approve-build',
    ],
  },
}

/**
 * Valida si una acción está permitida para un rol
 */
export function isActionAllowed(
  role: TeamRole,
  action: string
): boolean {
  const roleDef = TEAM_ROLES[role]
  return roleDef.allowedActions.includes(action)
}

/**
 * Valida cumplimiento BMAD para un rol
 */
export function validateBMADForRole(
  role: TeamRole,
  filePath: string,
  lineCount: number
): {
  valid: boolean
  message: string
  action?: 'fracture' | 'approve' | 'reject'
} {
  const roleDef = TEAM_ROLES[role]
  const maxLines = roleDef.bmadLimits.maxLinesPerFile

  if (lineCount > maxLines) {
    return {
      valid: false,
      message: `Archivo excede límite BMAD para rol ${role} (${lineCount} > ${maxLines} líneas)`,
      action: 'fracture',
    }
  }

  if (lineCount > maxLines * 0.8) {
    return {
      valid: true,
      message: `Archivo cerca del límite (${lineCount}/${maxLines} líneas). Considerar fracturación.`,
      action: 'approve',
    }
  }

  return {
    valid: true,
    message: `Archivo cumple con BMAD (${lineCount}/${maxLines} líneas)`,
    action: 'approve',
  }
}

/**
 * Determina qué rol debe ejecutar una tarea
 */
export function assignRoleForTask(
  task: {
    type: string
    complexity: 'low' | 'medium' | 'high'
    requiresArchitecture: boolean
  }
): TeamRole {
  if (task.requiresArchitecture) {
    return 'cto'
  }

  if (task.complexity === 'high') {
    return 'senior-ai-developer'
  }

  if (task.type === 'validate' || task.type === 'report') {
    return 'architect'
  }

  return 'developer'
}

/**
 * Guardrails BMAD estrictos
 */
export const BMAD_GUARDRAILS = {
  MAX_LINES_PER_FILE: 500,
  WARNING_THRESHOLD: 400,
  MAX_FILES_PER_MODULE: 20,
  VALIDATION_REQUIRED: true,
  AUTO_FRACTURE_ENABLED: true,
}

/**
 * Verifica guardrails antes de crear/modificar archivo
 */
export function checkBMADGuardrails(
  filePath: string,
  estimatedLines: number,
  role: TeamRole
): {
  allowed: boolean
  reason?: string
  suggestion?: string
} {
  const roleDef = TEAM_ROLES[role]

  if (estimatedLines > roleDef.bmadLimits.maxLinesPerFile) {
    return {
      allowed: false,
      reason: `Archivo excedería límite BMAD (${estimatedLines} > ${roleDef.bmadLimits.maxLinesPerFile})`,
      suggestion: 'Fracturar en submódulos antes de crear',
    }
  }

  if (estimatedLines > roleDef.bmadLimits.maxLinesPerFile * 0.8) {
    return {
      allowed: true,
      reason: `Archivo cerca del límite (${estimatedLines}/${roleDef.bmadLimits.maxLinesPerFile})`,
      suggestion: 'Considerar fracturación preventiva',
    }
  }

  return {
    allowed: true,
  }
}














