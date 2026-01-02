/**
 * Cliente Supabase para el servidor
 * Usar en Server Components y API Routes
 */

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { Database } from './types'
import { withConnectionHandling } from '@/lib/utils/connection-handler'

/**
 * Verifica si Supabase está configurado
 */
export function isSupabaseConfigured(): boolean {
  return !!(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )
}

export async function createClient() {
  const cookieStore = await cookies()

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    // En modo limitado, retornar un cliente mock que no funcione
    // pero que no lance errores inmediatamente
    // Los componentes deben verificar isSupabaseConfigured() primero
    console.warn(
      '⚠️ Modo Limitado: Variables de Supabase faltantes. ' +
      'Algunas funcionalidades no estarán disponibles.'
    )
    // Retornar un objeto mock que fallará en las llamadas pero no crasheará
    return null as any
  }

  return createServerClient<Database>(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        } catch {
          // Las cookies pueden no estar disponibles en algunos contextos
        }
      },
    },
  })
}

/**
 * Crea cliente con manejo robusto de errores y retry
 */
export async function createClientWithRetry() {
  return withConnectionHandling(
    async () => createClient(),
    {
      serviceName: 'Supabase (Server)',
      maxRetries: 3,
      timeout: 30000,
    }
  )
}



