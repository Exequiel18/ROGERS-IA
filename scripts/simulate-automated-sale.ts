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

async function simulateSale() {
    console.log('💰 SIMULANDO EVENTO NORTH STAR: Cobro Aprobado ($10,000 ARS)\n' + '═'.repeat(60))

    if (!supabaseUrl || !supabaseKey) {
        console.error('❌ Error: Faltan credenciales')
        return
    }

    const supabase = createClient(supabaseUrl, supabaseKey)

    const montoBruto = 10000
    const tasaComision = 0.035
    const comision = montoBruto * tasaComision
    const montoNeto = montoBruto - comision

    console.log(`📊 Cálculo de Protección de Margen:`)
    console.log(`   Bruto:  $${montoBruto.toLocaleString('es-AR')} ARS`)
    console.log(`   MP (3.5%): -$${comision.toLocaleString('es-AR')} ARS`)
    console.log(`   Neto:   $${montoNeto.toLocaleString('es-AR')} ARS\n`)

    // 1. Insertar en valor_tracking con las nuevas columnas
    console.log('💾 Registrando en valor_tracking...')
    const { data: tracking, error: trackingError } = await supabase
        .from('valor_tracking')
        .insert({
            user_id: '00000000-0000-0000-0000-000000000001',
            monto: montoBruto,
            comision: comision,
            monto_neto: montoNeto,
            tasa_comision: tasaComision,
            tipo: 'venta_completa',
            metodo_pago: 'mercadopago',
            estado: 'completado', // Fix: 'completado' instead of 'approved'
            mercado_pago_payment_id: `test_mp_${Date.now()}`,
            metadata: {
                test: true,
                tipo_factura: 'C',
                tax_compliance: 'wizard_fiscal_v1'
            }
        })
        .select()
        .single()

    if (trackingError) {
        console.error('❌ Error en valor_tracking:', trackingError.message)
        return
    }
    console.log(`✅ Tracking ID: ${tracking.id} | Grabado con éxito.`)

    // 2. Insertar en ai_closed_sales para el Dashboard
    console.log('📈 Registrando en ai_closed_sales (North Star)...')
    const { error: saleError } = await supabase
        .from('ai_closed_sales')
        .insert({
            user_id: '00000000-0000-0000-0000-000000000001',
            payment_id: `test_mp_${Date.now()}`,
            amount: montoBruto,
            currency: 'ARS',
            status: 'approved',
            closed_by_ai: true,
            metadata: {
                tracking_id: tracking.id,
                net_amount: montoNeto
            }
        })

    if (saleError) {
        console.error('❌ Error en ai_closed_sales:', saleError.message)
    } else {
        console.log('✅ Venta marcada como APPROVED en Dashboard.')
    }

    console.log('\n' + '═'.repeat(60))
    console.log('🎉 EVENTO NORTH STAR COMPLETADO: ROI Verificado.')
}

simulateSale()
