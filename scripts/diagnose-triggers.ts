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

async function listTriggers() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    const supabase = createClient(supabaseUrl, supabaseServiceKey!)

    console.log('🔫 BUSCANDO TRIGGERS EN focus_sprints...')

    // Usar la API REST no es suficiente para ver triggers, necesitamos una vista o un RPC
    // Pero podemos intentar deducir qué triggers hay por los errores o intentando algo más
    // Alternativamente, si el usuario tiene el editor de SQL, puedo pedirle que corra un DROP masivo.

    // Intentaré un truco: si puedo ver las definiciones de la API, tal vez vea algo. 
    // No, mejor pediré al usuario que borre TODOS los triggers de esa tabla y yo los recreo.

    console.log('💡 Sugerencia: El error (record "new" has no field "estado") confirma que un trigger está fallando.')
}

listTriggers()
