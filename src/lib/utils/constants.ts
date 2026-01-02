/**
 * Constantes del sistema ROGERS IA
 * Centraliza valores compartidos en toda la aplicación
 */

// URLs y Endpoints
export const APP_CONFIG = {
  APP_NAME: 'ROGERS IA',
  APP_DESCRIPTION: 'Operador Proactivo para Empresas en Argentina',
  TTFV_TARGET_MINUTES: 10,
} as const

// Rutas de la aplicación
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  VENTAS: '/dashboard/ventas',
  TURNOS: '/dashboard/turnos',
  CONFIGURACION: '/dashboard/configuracion',
  CONFIGURACION_FISCAL: '/dashboard/configuracion/fiscal',
  MONITORING: '/dashboard/monitoring',
  DEMO: '/dashboard/demo',
  BUILD: '/dashboard/build',
  DEPLOY: '/dashboard/deploy',
  STATUS: '/dashboard/status',
} as const

// Moneda Argentina
export const CURRENCY = {
  CODE: 'ARS',
  SYMBOL: '$',
  NAME: 'Peso Argentino',
} as const

// Configuración AFIP/ARCA
export const AFIP_CONFIG = {
  RG_4290_91: 'RG 4290/91',
  RG_4291_91: 'RG 4291/91',
  ENVIRONMENTS: {
    TESTING: 'testing',
    PRODUCTION: 'production',
  },
} as const

// Ley de Protección de Datos
export const DATA_PROTECTION = {
  LAW: 'Ley 25.326',
  RIGHTS: {
    ACCESS: 'Acceso',
    RECTIFICATION: 'Rectificación',
    SUPPRESSION: 'Supresión',
  },
} as const

// Unidades de Valor
export const VALUE_UNITS = {
  VENTAS: 'ventas',
  TURNOS: 'turnos',
} as const

// Estados comunes
export const STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  PENDING: 'pending',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
} as const

// Límites y validaciones
export const LIMITS = {
  MAX_FILE_SIZE_MB: 10,
  MAX_ITEMS_PER_PAGE: 50,
  MIN_PASSWORD_LENGTH: 8,
} as const

// Mensajes de error comunes
export const ERROR_MESSAGES = {
  REQUIRED_FIELD: 'Este campo es obligatorio',
  INVALID_EMAIL: 'Email inválido',
  INVALID_CUIT: 'CUIT/CUIL inválido',
  PASSWORD_TOO_SHORT: `La contraseña debe tener al menos ${LIMITS.MIN_PASSWORD_LENGTH} caracteres`,
  NETWORK_ERROR: 'Error de conexión. Por favor, intenta nuevamente.',
  UNAUTHORIZED: 'No autorizado. Por favor, inicia sesión.',
} as const

// Mensajes de éxito comunes
export const SUCCESS_MESSAGES = {
  SAVED: 'Guardado exitosamente',
  DELETED: 'Eliminado exitosamente',
  UPDATED: 'Actualizado exitosamente',
  CREATED: 'Creado exitosamente',
} as const

