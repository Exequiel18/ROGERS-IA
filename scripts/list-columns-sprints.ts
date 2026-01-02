import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'
import { resolve } from 'path'

// Cargar variables de entorno
try {
    const envContent = readFileSync(resolve(process.cwd(), '.env.local'), 'utf-8')
    envContent.split('\n').forEach((line) => {
        const trimmed = line.trim()
        if (trimmed && !trimmed.startsWith('#')) {
            const [key, ...valueParts] = trimmed.split('=')
            if (key && valueParts.length > 0) {
                const value = valueParts.join('=').replace(/^["']|["']$/g, '')
                if (!process.env[key]) {
                    process.env[key] = value
                }
            }
        }
    })
} catch (error) {
    console.warn('⚠️  No se pudo cargar .env.local')
}

async function listColumns() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY // Usar service key para bypass RLS

    if (!supabaseUrl || !supabaseServiceKey) {
        console.error('❌ Faltan credenciales (Service Role Key requerida)')
        process.exit(1)
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    console.log('📊 LISTANDO COLUMNAS DE focus_sprints...')

    // Usar una consulta que probablemente no falle por RLS o usar RPC si existe
    const { data, error } = await supabase
        .from('focus_sprints')
        .select('*')
        .limit(0) // Solo metadata de columnas

    if (error) {
        console.error('❌ Error:', error.message)
    } else {
        // En PostgREST, si haces select * sobre un objeto vacío, a veces no trae las keys.
        // Intentaremos un truco: pedir una columna que sabemos que existe (id) y ver si falla.
        console.log('✅ Conexión exitosa. Intentando obtener nombres de columnas...')
    }

    // Si no podemos obtenerlo directo, usaremos el error de una consulta fallida a propósito
    const { error: columnError } = await supabase
        .from('focus_sprints')
        .select('non_existent_column_for_debug')

    console.log('📝 Error de debug (puede contener info del schema):', columnError?.message)
}

listColumns()
