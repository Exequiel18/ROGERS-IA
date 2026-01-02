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

async function checkLastLogs() {
    console.log('🔍 Checking latest Agent Logs...\n')

    if (!supabaseUrl || !supabaseKey) {
        console.error('❌ Error: Faltan credenciales')
        return
    }

    const supabase = createClient(supabaseUrl, supabaseKey)

    const { data: logs, error } = await supabase
        .from('agent_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5)

    if (error) {
        console.error('❌ Error fetching logs:', error.message)
        return
    }

    if (!logs || logs.length === 0) {
        console.log('⚠️ No logs found.')
    } else {
        logs.forEach(log => {
            console.log(`[${log.created_at}] Evento: ${log.tipo_evento}`)
            console.log(`   User: ${log.mensaje_usuario?.substring(0, 50)}...`)
            console.log(`   Agent: ${log.respuesta_agente?.substring(0, 50)}...`)
            console.log(`   Metadata: ${JSON.stringify(log.metadata || {})}`)
            console.log('---------------------------------------------------')
        })
    }
}

checkLastLogs()
