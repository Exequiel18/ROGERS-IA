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

async function listTables() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    const supabase = createClient(supabaseUrl, supabaseServiceKey!)

    // Intentar ver si hay algún RPC útil o simplemente listar lo que podamos
    // Como no tenemos direct SQL, recurriremos a lo que PostgREST nos deja ver en /
    const response = await fetch(`${supabaseUrl}/rest/v1/`, {
        headers: {
            'apikey': process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
            'Authorization': `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`
        }
    })

    if (response.ok) {
        const doc = await response.json()
        console.log('📑 TABLAS DISPONIBLES EN LA API:')
        console.log(Object.keys(doc.definitions).join(', '))

        if (doc.definitions.focus_sprints) {
            console.log('\n📐 ESTRUCTURA DE focus_sprints según Swagger/OpenAPI:')
            console.log(JSON.stringify(doc.definitions.focus_sprints.properties, null, 2))
        }
    } else {
        console.error('❌ No se pudo obtener la definición de la API')
    }
}

listTables()
