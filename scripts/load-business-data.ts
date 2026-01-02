/**
 * Script para cargar datos reales del negocio en knowledge_base
 * Resuelve el "Problema del Contexto"
 * 
 * Ejecutar: tsx scripts/load-business-data.ts
 */

interface BusinessDataItem {
  content: string
  type: string
  category: string
  tags?: string[]
  metadata?: Record<string, unknown>
}

// Datos de ejemplo - REEMPLAZAR con datos reales de tu negocio
const BUSINESS_DATA: BusinessDataItem[] = [
  {
    content: 'Precio de consultoría ROGERS IA: $50,000 ARS. Incluye AI Audit completo, análisis de SaaS Sprawl y Exploration Milestone.',
    type: 'precio',
    category: 'servicios',
    tags: ['precio', 'consultoría', 'ai_audit'],
    metadata: {
      monto: 50000,
      moneda: 'ARS',
      incluye: ['AI Audit', 'Análisis SaaS Sprawl', 'Exploration Milestone'],
    },
  },
  {
    content: 'Servicio principal: Transformación de PYMEs con ROGERS IA. Duración: 2-4 semanas. Resultado: Operador Agéntico Proactivo que genera Unidades de Valor automáticamente.',
    type: 'servicio',
    category: 'servicios',
    tags: ['transformación', 'pyme', 'operador_agéntico'],
    metadata: {
      duracion_semanas: 4,
      resultado: 'Operador Agéntico Proactivo',
    },
  },
  {
    content: 'FAQ: ¿Qué es ROGERS IA? Es un operador agéntico que genera Unidades de Valor (señas cobradas, turnos confirmados) automáticamente. No es un bot que responde; es un operador que cierra ventas.',
    type: 'faq',
    category: 'servicios',
    tags: ['faq', 'que_es', 'unidades_de_valor'],
  },
  {
    content: 'ROGERS IA monitorea proactivamente el Domicilio Fiscal Electrónico (RG 4280) y envía alertas automáticas si hay notificaciones en ARCA. Esto vende tranquilidad legal, un diferenciador que las soluciones globales no ofrecen.',
    type: 'compliance',
    category: 'servicios',
    tags: ['compliance', 'dfe', 'rg_4280', 'tranquilidad_legal'],
  },
  {
    content: 'Métricas North Star: ROGERS IA mide 4 Números Mágicos: 1) Conversaciones Totales, 2) Leads Calificados (>70% scoring), 3) Ventas/Señas Cobradas (ARS), 4) Tarea Semanal Crítica. No medimos vistas o clics; medimos dinero y tiempo ahorrado.',
    type: 'metricas',
    category: 'servicios',
    tags: ['metricas', 'north_star', 'unidades_de_valor'],
  },
  {
    content: 'Outcome-Based Pricing: ROGERS IA no cobra por "asientos" o usuarios. Cobra por Unidades de Valor: señas cobradas en ARS o turnos agendados. Esto alinea el costo con los resultados reales del cliente.',
    type: 'pricing',
    category: 'servicios',
    tags: ['pricing', 'outcome_based', 'unidades_de_valor'],
  },
]

async function main() {
  const userId = process.env.USER_ID || process.argv[2]

  if (!userId) {
    console.error('❌ Error: USER_ID requerido')
    console.log('\nUso:')
    console.log('  tsx scripts/load-business-data.ts <user-id>')
    console.log('  O configurar USER_ID en .env.local\n')
    process.exit(1)
  }

  console.log('🚀 Cargando datos reales del negocio en knowledge_base...\n')
  console.log(`Usuario: ${userId}`)
  console.log(`Items a cargar: ${BUSINESS_DATA.length}\n`)

  try {
    // Cargar en batch
    const response = await fetch('http://localhost:3000/api/knowledge/load', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId,
        items: BUSINESS_DATA,
      }),
    })

    const data = await response.json()

    if (data.success) {
      console.log(`✅ ${data.count} items cargados exitosamente\n`)
      console.log('📊 El Context Engine ahora puede usar esta información para:')
      console.log('  - Responder preguntas sobre precios')
      console.log('  - Explicar servicios')
      console.log('  - Calificar leads con contexto real')
      console.log('  - Generar links de pago automáticamente\n')
      console.log('🎯 Problema del Contexto: RESUELTO')
      console.log('   La IA ya no es un "MBA de Harvard con los ojos vendados"\n')
    } else {
      console.error('❌ Error:', data.error)
      process.exit(1)
    }
  } catch (error: any) {
    console.error('❌ Error cargando datos:', error.message)
    console.log('\n⚠️  Asegúrate de que:')
    console.log('  1. El servidor esté corriendo (npm run dev)')
    console.log('  2. OPENAI_API_KEY esté configurado en .env.local')
    console.log('  3. Supabase esté configurado correctamente\n')
    process.exit(1)
  }
}

main().catch((error) => {
  console.error('❌ Error crítico:', error)
  process.exit(1)
})













