import { readFileSync, writeFileSync } from 'fs'
import { resolve } from 'path'
import { createClient } from '@supabase/supabase-js'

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

async function realityAudit() {
    console.log('🔌 REALITY AUDIT: Verificando Conexiones en Vivo...\n' + '═'.repeat(60))

    // 1. WhatsApp Business API Check
    const wapToken = process.env.WHATSAPP_ACCESS_TOKEN
    const wapPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID

    console.log('📱 WhatsApp API:')
    if (!wapToken || !wapPhoneId || wapToken.includes('placeholder')) {
        console.log('   ❌ Credenciales: NO CONFIGURADAS / PLACEHOLDER')
        console.log('      Acción: Edita .env.local con tus keys reales de Meta.')
    } else {
        // Try to validate token (simple get to phone number id)
        try {
            const resp = await fetch(`https://graph.facebook.com/v17.0/${wapPhoneId}`, {
                headers: { Authorization: `Bearer ${wapToken}` }
            })
            if (resp.status === 200) {
                console.log('   ✅ Credenciales: VÁLIDAS Y ACTIVAS (Meta Graph API 200 OK)')
                console.log('      Estado: LISTO PARA FUEGO REAL.')
            } else {
                console.log(`   ⚠️  Credenciales: ERROR (${resp.status} - ${resp.statusText})`)
            }
        } catch (e) {
            console.log('   ⚠️  Error de conexión:', e)
        }
    }

    // 2. Mercado Pago Production Check
    const mpToken = process.env.MERCADOPAGO_ACCESS_TOKEN
    console.log('\n💳 Mercado Pago API:')
    console.log(`   🔑 Token cargado (inicio): ${mpToken ? mpToken.substring(0, 10) + '...' : 'UNDEFINED'}`)

    if (!mpToken || mpToken.includes('placeholder') || mpToken.includes('TEST-')) {
        console.log('   ❌ Credenciales: NO CONFIGURADAS / PLACEHOLDER / TEST')
        console.log('      Acción: Edita .env.local con tu Access Token de Producción.')
    } else {
        try {
            const resp = await fetch(`https://api.mercadopago.com/users/me`, {
                headers: { Authorization: `Bearer ${mpToken}` }
            })
            if (resp.status === 200) {
                const data = await resp.json()
                console.log(`   ✅ Credenciales: VÁLIDAS (${data.site_id} - ${data.nickname})`)
                console.log('      Estado: LISTO PARA COBRAR.')
            } else {
                console.log(`   ⚠️  Credenciales: ERROR (${resp.status})`)
            }
        } catch (e) {
            console.log('   ⚠️  Error de conexión:', e)
        }
    }

    console.log('\n' + '═'.repeat(60))
    console.log('🛠️  INSTRUCCIONES FINALES:')
    console.log('1. Abrí el archivo .env.local')
    console.log('2. Pegá tus credenciales REALES de Meta y Mercado Pago.')
    console.log('3. Ejecutá de nuevo este script para confirmar.')
    console.log('4. Una vez confirmado, Rogers IA operará con dinero y mensajes reales.')
}

realityAudit()
