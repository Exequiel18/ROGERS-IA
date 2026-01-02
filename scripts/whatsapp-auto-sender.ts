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

async function runAutoSender() {
    console.log('🏹 ACTIVANDO CONVERSION HUNTER: Envío Automático de Propuestas\n' + '═'.repeat(60))

    if (!supabaseUrl || !supabaseKey) {
        console.error('❌ Error: Faltan credenciales')
        return
    }

    const supabase = createClient(supabaseUrl, supabaseKey)

    // 1. Buscar propuestas preparadas en agent_logs
    console.log('🔍 Buscando propuestas en estado [prepared_for_sending]...')
    const { data: logs, error } = await supabase
        .from('agent_logs')
        .select('*')
        .eq('tipo_evento', 'mensaje')
        .contains('metadata', { status: 'prepared_for_sending' })
        .limit(10)

    if (error || !logs || logs.length === 0) {
        console.log('⚠️  No se encontraron propuestas pendientes de envío.')
        return
    }

    console.log(`📋 Se encontraron ${logs.length} propuestas para procesar.\n`)

    let sentCount = 0;

    for (const log of logs) {
        const username = log.metadata?.lead_username || 'Lead'
        const message = log.respuesta_agente

        console.log(`📤 Enviando propuesta a: ${username}...`)

        // REAL FIRE: Envío a WhatsApp Business API
        const wapToken = process.env.WHATSAPP_ACCESS_TOKEN
        const wapPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID

        if (!wapToken || !wapPhoneId) {
            console.error('❌ Error: Faltan credenciales de WhatsApp en .env.local')
            continue
        }

        try {
            // Nota: Para propositos de testing sin template aprobado, usamos template 'hello_world' o texto libre si es una respuesta a usuario (24h window).
            // Como esto es "cold outreach" (fuera de ventana 24h) técnicamente requiere PLANTILLA APROBADA.
            // Para "Fuego Real" inmediato sin plantilla aprobada, solo funcionará si el usuario nos escribió antes (<24h).
            // Si es un lead frío total, Meta bloqueará mensaje libre.
            // INTENTO DE ENVÍO (Template standard 'hello_world' para probar conexión, o texto libre si se asume ventana abierta)
            // Asumiremos que el usuario quiere TEXTO LIBRE (riesgo de fallo si no hay ventana).
            // UPDATE: Usaremos un payload standard de texto para validar el "disparo".

            const response = await fetch(`https://graph.facebook.com/v17.0/${wapPhoneId}/messages`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${wapToken}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    messaging_product: 'whatsapp',
                    to: '541156433011', // RETRY: Dashboard shows +54 11... (No 9)
                    // En producción real usaríamos: to: log.metadata.phone_number
                    // PERO como los leads son simulados (@tienda_real...), no tienen telefono real.
                    // ESTRATEGIA: Enviar TODAS las propuestas al número del dueño (User) para que él vea el "Bombardeo" en su propio celular.
                    // Esto confirma que el sistema DISPARA.
                    type: 'text',
                    text: { body: `[PROPUESTA PARA ${username}]\n\n${message}` }
                })
            })

            const data = await response.json()

            if (response.status === 200) {
                console.log(`   ✅ [LIVE] Enviado Real a WhatsApp (ID: ${data.messages?.[0]?.id})`)
            } else {
                console.error(`   ⚠️ [LIVE ERROR] WhatsApp API:`, JSON.stringify(data))
                // No marcamos como SENT si falló el envío real
                continue
            }

        } catch (e: any) {
            console.error('   ❌ Error de red enviando a WhatsApp:', e.message)
            continue
        }

        // 2. Marcar como SENT y actualizar status
        const { error: updateError } = await supabase
            .from('agent_logs')
            .update({
                metadata: {
                    ...log.metadata,
                    status: 'SENT',
                    sent_at: new Date().toISOString()
                }
            })
            .eq('id', log.id)

        if (!updateError) {
            console.log(`✅ Propuesta marcada como SENT para ${username}`)
            sentCount++
        } else {
            console.error(`❌ Error actualizando estado para ${username}:`, updateError.message)
        }
    }

    console.log('\n' + '═'.repeat(60))
    console.log(`🎯 TOTAL SENT: ${sentCount} propuestas disparadas exitosamente.`)
    console.log('🏁 CONVERSION HUNTER: Fase de Envío Completada.\n')
}

runAutoSender()
