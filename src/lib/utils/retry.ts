/**
 * Utilidad de retry con backoff exponencial
 * Maneja reconexiones automáticas para servicios externos
 */

export interface RetryOptions {
  maxRetries?: number
  initialDelay?: number
  maxDelay?: number
  backoffMultiplier?: number
  timeout?: number
  onRetry?: (attempt: number, error: Error) => void
}

export class RetryError extends Error {
  constructor(
    message: string,
    public attempts: number,
    public lastError: Error
  ) {
    super(message)
    this.name = 'RetryError'
  }
}

/**
 * Ejecuta una función con retry automático y backoff exponencial
 */
export async function retry<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const {
    maxRetries = 3,
    initialDelay = 1000,
    maxDelay = 30000,
    backoffMultiplier = 2,
    timeout = 30000,
    onRetry,
  } = options

  let lastError: Error
  let delay = initialDelay

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      // Ejecutar con timeout
      const result = await Promise.race([
        fn(),
        new Promise<never>((_, reject) =>
          setTimeout(
            () => reject(new Error('Timeout: La operación excedió el tiempo límite')),
            timeout
          )
        ),
      ])

      return result
    } catch (error) {
      lastError = error as Error

      // Si es el último intento, lanzar error
      if (attempt === maxRetries) {
        throw new RetryError(
          `Falló después de ${attempt + 1} intentos: ${lastError.message}`,
          attempt + 1,
          lastError
        )
      }

      // Notificar retry
      if (onRetry) {
        onRetry(attempt + 1, lastError)
      }

      // Esperar antes del siguiente intento (backoff exponencial)
      await new Promise((resolve) => setTimeout(resolve, delay))
      delay = Math.min(delay * backoffMultiplier, maxDelay)
    }
  }

  throw new RetryError(
    `Falló después de ${maxRetries + 1} intentos: ${lastError!.message}`,
    maxRetries + 1,
    lastError!
  )
}

/**
 * Verifica conectividad a una URL
 */
export async function checkConnectivity(
  url: string,
  timeout = 5000
): Promise<{ connected: boolean; latency?: number; error?: string }> {
  const startTime = Date.now()

  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), timeout)

    const response = await fetch(url, {
      method: 'HEAD',
      signal: controller.signal,
      cache: 'no-store',
    })

    clearTimeout(timeoutId)
    const latency = Date.now() - startTime

    return {
      connected: response.ok,
      latency,
    }
  } catch (error: any) {
    return {
      connected: false,
      error: error.message || 'Error de conexión desconocido',
    }
  }
}

/**
 * Verifica múltiples endpoints en paralelo
 */
export async function checkMultipleConnectivity(
  endpoints: Array<{ name: string; url: string }>,
  timeout = 5000
): Promise<Record<string, { connected: boolean; latency?: number; error?: string }>> {
  const results = await Promise.all(
    endpoints.map(async (endpoint) => {
      const result = await checkConnectivity(endpoint.url, timeout)
      return [endpoint.name, result] as const
    })
  )

  return Object.fromEntries(results)
}












