/**
 * Tipos TypeScript para Supabase Database
 * 
 * NOTA: Este archivo debe ser generado usando:
 * npx supabase gen types typescript --project-id <project-id> > src/lib/supabase/types.ts
 * 
 * Por ahora, definimos una estructura base que se actualizará cuando
 * se configure la base de datos en Supabase.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      // Tablas se definirán cuando se configure Supabase
      [key: string]: {
        Row: Record<string, unknown>
        Insert: Record<string, unknown>
        Update: Record<string, unknown>
      }
    }
    Views: {
      [key: string]: {
        Row: Record<string, unknown>
      }
    }
    Functions: {
      [key: string]: {
        Args: Record<string, unknown>
        Returns: unknown
      }
    }
    Enums: {
      [key: string]: string
    }
  }
}














