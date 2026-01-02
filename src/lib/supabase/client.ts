/**
 * Cliente Supabase para el navegador
 * Usar en componentes del cliente (use client)
 */

import { createBrowserClient } from '@supabase/ssr'
import type { Database } from './types'
import { withConnectionHandling } from '@/lib/utils/connection-handler'

/**
 * Crea cliente Supabase con manejo de modo limitado
 * Si faltan variables de entorno, retorna null en lugar de lanzar error
 */
export function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    // En modo limitado, retornar null en lugar de lanzar error
    // Los componentes deben manejar este caso
    if (typeof window !== 'undefined') {
      console.warn(
        '⚠️ Modo Limitado: Variables de Supabase faltantes. ' +
        'Algunas funcionalidades no estarán disponibles.'
      )
    }
    return null as any // Type assertion para evitar errores de tipo
  }

  return createBrowserClient<Database>(supabaseUrl, supabaseAnonKey)
}

/**
 * Verifica si Supabase está configurado
 */
export function isSupabaseConfigured(): boolean {
  return !!(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )
}

/**
 * Crea cliente con manejo robusto de errores
 */
export async function createClientWithRetry() {
  return withConnectionHandling(
    () => Promise.resolve(createClient()),
    {
      serviceName: 'Supabase (Browser)',
      maxRetries: 2,
      timeout: 30000,
    }
  )
}



