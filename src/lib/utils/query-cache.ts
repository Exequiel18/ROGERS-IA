/**
 * Sistema de caché simple en memoria para queries frecuentes
 * Evita saturación del pool de conexiones de Supabase
 * TTL corto (5-30 segundos) para métricas del dashboard
 */

interface CacheEntry<T> {
  data: T
  expiresAt: number
}

class SimpleCache {
  private cache = new Map<string, CacheEntry<any>>()

  /**
   * Obtener valor del caché si aún es válido
   */
  get<T>(key: string): T | null {
    const entry = this.cache.get(key)
    
    if (!entry) {
      return null
    }

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key)
      return null
    }

    return entry.data as T
  }

  /**
   * Guardar valor en caché con TTL en segundos
   */
  set<T>(key: string, data: T, ttlSeconds: number): void {
    this.cache.set(key, {
      data,
      expiresAt: Date.now() + ttlSeconds * 1000,
    })
  }

  /**
   * Limpiar entradas expiradas
   */
  clean(): void {
    const now = Date.now()
    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.expiresAt) {
        this.cache.delete(key)
      }
    }
  }

  /**
   * Limpiar todo el caché
   */
  clear(): void {
    this.cache.clear()
  }
}

// Instancia singleton
const cache = new SimpleCache()

// Limpiar caché expirado cada 60 segundos
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    cache.clean()
  }, 60000)
}

/**
 * Ejecutar función con caché
 */
export async function withCache<T>(
  key: string,
  fn: () => Promise<T>,
  ttlSeconds: number = 10
): Promise<T> {
  // Intentar obtener del caché
  const cached = cache.get<T>(key)
  if (cached !== null) {
    return cached
  }

  // Ejecutar función y cachear resultado
  const result = await fn()
  cache.set(key, result, ttlSeconds)
  return result
}

/**
 * Generar clave de caché para métricas de usuario
 */
export function getMetricsCacheKey(userId: string, type: string, date?: string): string {
  const dateStr = date || new Date().toISOString().split('T')[0]
  return `metrics:${userId}:${type}:${dateStr}`
}

export default cache








