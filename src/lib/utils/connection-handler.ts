/**
 * Manejo robusto de conexiones
 * Proporciona utilidades para diagnosticar y resolver problemas de conexión
 */

import { retry, RetryError, checkConnectivity } from './retry'

export interface ConnectionDiagnostic {
  service: string
  connected: boolean
  error?: string
  suggestions: string[]
  latency?: number
}

/**
 * Diagnostica problemas de conexión comunes
 */
export function diagnoseConnectionError(error: Error | unknown): {
  type: 'network' | 'timeout' | 'ssl' | 'auth' | 'unknown'
  message: string
  suggestions: string[]
} {
  const errorMessage =
    error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase()

  // Error de red
  if (
    errorMessage.includes('connection') ||
    errorMessage.includes('network') ||
    errorMessage.includes('econnrefused') ||
    errorMessage.includes('enotfound') ||
    errorMessage.includes('internet connection') ||
    errorMessage.includes('vpn')
  ) {
    return {
      type: 'network',
      message: 'Error de conexión de red',
      suggestions: [
        'Verificar conexión a internet',
        'Revisar configuración de VPN si está activa',
        'Comprobar firewall o proxy corporativo',
        'Intentar desde otra red (móvil vs WiFi)',
        'Verificar que el servicio esté disponible',
      ],
    }
  }

  // Error de timeout
  if (
    errorMessage.includes('timeout') ||
    errorMessage.includes('timed out') ||
    errorMessage.includes('exceeded')
  ) {
    return {
      type: 'timeout',
      message: 'La conexión excedió el tiempo límite',
      suggestions: [
        'Verificar velocidad de internet',
        'Aumentar timeout en configuración',
        'Revisar latencia del servicio',
        'Intentar en otro momento (puede ser carga del servidor)',
      ],
    }
  }

  // Error SSL
  if (
    errorMessage.includes('ssl') ||
    errorMessage.includes('certificate') ||
    errorMessage.includes('tls') ||
    errorMessage.includes('unauthorized')
  ) {
    return {
      type: 'ssl',
      message: 'Error de certificado SSL',
      suggestions: [
        'Verificar fecha y hora del sistema',
        'Actualizar certificados del sistema',
        'Revisar configuración SSL en variables de entorno',
        'Contactar soporte si persiste',
      ],
    }
  }

  // Error de autenticación
  if (
    errorMessage.includes('auth') ||
    errorMessage.includes('unauthorized') ||
    errorMessage.includes('invalid') ||
    errorMessage.includes('missing') ||
    errorMessage.includes('key') ||
    errorMessage.includes('token')
  ) {
    return {
      type: 'auth',
      message: 'Error de autenticación',
      suggestions: [
        'Verificar variables de entorno (.env.local)',
        'Comprobar que las credenciales sean correctas',
        'Renovar tokens o API keys si expiraron',
        'Revisar permisos de la cuenta',
      ],
    }
  }

  // Error desconocido
  return {
    type: 'unknown',
    message: 'Error desconocido de conexión',
    suggestions: [
      'Revisar logs del sistema',
      'Verificar estado del servicio',
      'Contactar soporte técnico',
      'Intentar reiniciar la aplicación',
    ],
  }
}

/**
 * Ejecuta una operación con manejo robusto de conexión
 */
export async function withConnectionHandling<T>(
  operation: () => Promise<T>,
  options: {
    serviceName?: string
    maxRetries?: number
    timeout?: number
  } = {}
): Promise<T> {
  const { serviceName = 'servicio', maxRetries = 3, timeout = 30000 } = options

  try {
    return await retry(operation, {
      maxRetries,
      timeout,
      initialDelay: 1000,
      onRetry: (attempt, error) => {
        const diagnostic = diagnoseConnectionError(error)
        console.warn(
          `⚠️  Reintento ${attempt}/${maxRetries} para ${serviceName}: ${diagnostic.message}`
        )
      },
    })
  } catch (error) {
    const diagnostic = diagnoseConnectionError(error)

    // Construir mensaje de error detallado
    const errorMessage = [
      `❌ Error conectando a ${serviceName}`,
      `Tipo: ${diagnostic.message}`,
      '',
      '💡 Sugerencias:',
      ...diagnostic.suggestions.map((s) => `   • ${s}`),
    ].join('\n')

    throw new Error(errorMessage)
  }
}

/**
 * Diagnostica conexión a Supabase
 */
export async function diagnoseSupabaseConnection(): Promise<ConnectionDiagnostic> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL

  if (!supabaseUrl) {
    return {
      service: 'Supabase',
      connected: false,
      error: 'NEXT_PUBLIC_SUPABASE_URL no configurado',
      suggestions: [
        'Agregar NEXT_PUBLIC_SUPABASE_URL en .env.local',
        'Verificar que el archivo .env.local existe',
        'Reiniciar el servidor después de agregar variables',
      ],
    }
  }

  try {
    const result = await checkConnectivity(supabaseUrl, 10000)

    if (result.connected) {
      return {
        service: 'Supabase',
        connected: true,
        latency: result.latency,
        suggestions: [],
      }
    }

    return {
      service: 'Supabase',
      connected: false,
      error: result.error || 'No se pudo conectar',
      suggestions: diagnoseConnectionError(new Error(result.error || '')).suggestions,
    }
  } catch (error: any) {
    const diagnostic = diagnoseConnectionError(error)
    return {
      service: 'Supabase',
      connected: false,
      error: error.message,
      suggestions: diagnostic.suggestions,
    }
  }
}












