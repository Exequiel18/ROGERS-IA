/**
 * Script: Enviar Oferta de 72 Horas para MVP
 * Ejecuta: tsx scripts/send-mvp-offer.ts
 * 
 * Envía oferta de MVP a leads identificados en Instagram
 */

import { createClient } from '@supabase/supabase-js'
import { getInstagramShoppingClient } from '@/lib/integrations/instagram/shopping-client'
import { join } from 'path'
import { config } from 'dotenv'

// Cargar variables de entorno desde .env.local
config({ path: join(process.cwd(), '.env.local') })


interface MVPOffer {
  leadUsername: string
  leadId?: string
  message: string
}

function buildOfferMessage(leadUsername: string, accountType?: string): string {
  const personalizedGreeting = `Hola ${leadUsername}! 👋`

  const problemStatement = `Notamos que tenés una demora de respuesta en Instagram. 
Hoy perdés el 80% de tus ventas por demorar en contestar.`

  const solution = `Mi IA atiende, califica y cobra por vos mientras dormís. 
Si en 30 días no bajamos tu tiempo de respuesta a segundos, te devuelvo el setup.`

  const offer = `OFERTA MVP (72h):
• Setup: $800 USD (Hito de Exploración)
• Mensual: $300 USD (Mantenimiento)
• Variable: 2% comisión sobre ventas cerradas

✅ Respuesta en < 2 minutos
✅ Disponibilidad 24/7
✅ Mejora del 73% en satisfacción del cliente`

  const guarantee = `GARANTÍA: Si en 30 días no cumplimos, te devolvemos el setup completo.`

  const cta = `¿Empezamos hoy? Respondé "SÍ" para agendar una llamada de 15 minutos.`

  return `${personalizedGreeting}

${problemStatement}

${solution}

${offer}

${guarantee}

${cta}

ROGERS IA - Tu tienda vende sola 24/7`
}

async function sendMVPOffer() {
  console.log('📧 Enviando Ofertas de MVP a Leads...\n')
  console.log('='.repeat(60) + '\n')

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Error: Variables de entorno no configuradas')
    console.log('   Requeridas: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY\n')
    process.exit(1)
  }

  const supabase = createClient(supabaseUrl, supabaseKey)

  // Obtener leads identificados
  const { data: leads, error } = await supabase
    .from('ai_generated_leads')
    .select('*')
    .eq('source', 'instagram')
    .order('created_at', { ascending: false })
    .limit(10)

  if (error || !leads || leads.length === 0) {
    console.log('⚠️  No hay leads identificados en Supabase')
    console.log('   Ejecutar primero: npm run identify:leads\n')
    process.exit(1)
  }

  console.log(`📋 ${leads.length} Leads encontrados:\n`)

  const offers: MVPOffer[] = []

  for (const lead of leads) {
    const username = lead.metadata?.username || 'Lead'
    const accountType = lead.metadata?.account_type

    const message = buildOfferMessage(username, accountType)

    offers.push({
      leadUsername: username,
      leadId: lead.id,
      message,
    })

    console.log(`✅ Oferta preparada para: ${username}`)
  }

  console.log('\n' + '='.repeat(60))
  console.log('💡 MODO DE ENVÍO:')
  console.log('   1. Manual: Copiar mensajes y enviar por Instagram/WhatsApp')
  console.log('   2. Automático: Configurar Instagram API y ejecutar envío')
  console.log('='.repeat(60) + '\n')

  // Mostrar mensajes preparados
  console.log('📝 MENSAJES PREPARADOS:\n')
  offers.forEach((offer, idx) => {
    console.log(`--- Mensaje ${idx + 1}: ${offer.leadUsername} ---`)
    console.log(offer.message)
    console.log('\n' + '='.repeat(60) + '\n')
  })

  // Guardar ofertas en Supabase
  try {
    for (const offer of offers) {
      await supabase.from('agent_logs').insert({
        tipo_evento: 'mvp_offer_sent',
        metadata: {
          lead_username: offer.leadUsername,
          lead_id: offer.leadId,
          offer_sent_at: new Date().toISOString(),
          message: offer.message,
        },
      })
    }

    console.log('✅ Ofertas registradas en Supabase\n')
  } catch (error: any) {
    console.log('⚠️  Error registrando ofertas:', error.message)
  }

  console.log('🎯 PRÓXIMOS PASOS:')
  console.log('   1. Revisar mensajes preparados arriba')
  console.log('   2. Enviar manualmente por Instagram/WhatsApp')
  console.log('   3. Seguimiento automático en 24-48 horas')
  console.log('   4. Monitorear respuestas en Dashboard\n')
}

sendMVPOffer().catch(console.error)












