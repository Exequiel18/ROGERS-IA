/**
 * Cliente Supabase para scripts (sin cookies)
 * Usar en scripts y contextos fuera de Next.js
 */

import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import type { Database } from './types'

export async function getSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      'Variables de entorno de Supabase faltantes. ' +
      'Verificar NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY (o NEXT_PUBLIC_SUPABASE_ANON_KEY)'
    )
  }

  return createSupabaseClient<Database>(supabaseUrl, supabaseKey)
}





