import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'
import { resolve } from 'path'

// Load Environment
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
} catch (error) { }

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

async function main() {
    const supabase = createClient(supabaseUrl!, supabaseKey!)

    console.log('Verificando usuarios...')
    const { data: existing } = await supabase.from('users').select('id').limit(1)

    if (existing && existing.length > 0) {
        console.log('✅ Ya existe al menos un usuario:', existing[0].id)
        return
    }

    console.log('No hay usuarios. Creando sistema...')
    const systemId = '00000000-0000-0000-0000-000000000001'

    const { error } = await supabase.from('users').insert({
        id: systemId,
        email: 'system@rogers-ia.com',
        nombre: 'Antigravity System',
        cuit: '00-00000000-0'
    })

    if (error) {
        console.error('❌ Error creando usuario:', error.message)
    } else {
        console.log('✅ Usuario sistema creado:', systemId)
    }
}

main()
