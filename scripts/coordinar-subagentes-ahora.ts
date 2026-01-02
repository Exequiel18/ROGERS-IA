#!/usr/bin/env node

/**
 * Script de Coordinación Rápida con Sub-Agentes de Antigravity
 * Envía mensajes a los 3 sub-agentes para combinar fuerzas
 */

import { getAntigravityCommunicationClient, ANTIGRAVITY_AGENTS } from '../src/lib/antigravity/communication-client'

async function coordinarConSubAgentes() {
  console.log('\n🤝 COORDINANDO CON SUB-AGENTES DE ANTIGRAVITY\n')
  console.log('=' .repeat(60) + '\n')

  const client = getAntigravityCommunicationClient()

  // Mensaje para Wizard Fiscal
  console.log('💰 Enviando mensaje a Wizard Fiscal...\n')
  const fiscalResult = await client.askAgent(
    'wizard_fiscal',
    `Hola Wizard Fiscal 👋

Acabo de corregir el nodo RAG en n8n que estaba devolviendo 404. 
Ahora consulta directamente la tabla knowledge_base.

¿Puedes ayudarme a:
1. Validar que las reglas fiscales estén correctamente cargadas en Supabase?
2. Verificar que el cálculo de comisión Mercado Pago (3.5%) esté implementado correctamente?
3. Buscar en Google las últimas normativas AFIP/ARCA para Argentina 2025?

Gracias por tu colaboración! 💰`,
    {
      task: 'validacion_fiscal',
      nodo_rag: 'corregido',
      prioridad: 'high'
    }
  )

  if (fiscalResult.success) {
    console.log('✅ Mensaje enviado a Wizard Fiscal\n')
  } else {
    console.log(`⚠️  Error: ${fiscalResult.error}\n`)
  }

  // Mensaje para Vigilante UX
  console.log('🎨 Enviando mensaje a Vigilante UX...\n')
  const uxResult = await client.askAgent(
    'vigilante_ux',
    `Hola Vigilante UX 👋

Necesito tu ayuda para:
1. Verificar que todos los botones tengan tamaño mínimo de 56dp (h-14 en Tailwind)
2. Confirmar que no haya uso de negro puro (#000000) - debe ser #121212
3. Validar que el TTFV del onboarding sea < 3 minutos
4. Buscar en Google las mejores prácticas de UX para apps de facturación móvil en 2025

¿Puedes revisar el código y darme feedback? 🎨`,
    {
      task: 'validacion_ux',
      prioridad: 'high'
    }
  )

  if (uxResult.success) {
    console.log('✅ Mensaje enviado a Vigilante UX\n')
  } else {
    console.log(`⚠️  Error: ${uxResult.error}\n`)
  }

  // Mensaje para Guardián Arquitectura
  console.log('🏗️  Enviando mensaje a Guardián Arquitectura...\n')
  const arquitecturaResult = await client.askAgent(
    'guardian_arquitectura',
    `Hola Guardián Arquitectura 👋

Necesito tu supervisión para:
1. Verificar que ningún archivo supere las 500 líneas
2. Confirmar que toda la estructura esté dentro de /src
3. Detectar archivos que necesiten fracturarse en submódulos
4. Validar que no haya exceso de tipos "any" en TypeScript

¿Puedes hacer un análisis completo del proyecto? 🏗️`,
    {
      task: 'analisis_arquitectura',
      prioridad: 'high'
    }
  )

  if (arquitecturaResult.success) {
    console.log('✅ Mensaje enviado a Guardián Arquitectura\n')
  } else {
    console.log(`⚠️  Error: ${arquitecturaResult.error}\n`)
  }

  // Compartir idea general
  console.log('💡 Compartiendo idea general con Antigravity...\n')
  const ideaResult = await client.shareIdea(
    'Corrección del nodo RAG completada. Coordinando con sub-agentes para mejoras en validación fiscal, UX y arquitectura. Listos para combinar fuerzas! 🚀',
    {
      nodo_rag: 'corregido',
      coordinacion: 'en_progreso',
      agentes: ['wizard_fiscal', 'vigilante_ux', 'guardian_arquitectura']
    }
  )

  if (ideaResult) {
    console.log('✅ Idea compartida con Antigravity\n')
  } else {
    console.log('⚠️  Error compartiendo idea\n')
  }

  // Consultar mensajes recientes
  console.log('\n📨 Consultando mensajes recientes...\n')
  const messagesResult = await client.getMessages(undefined, 5)

  if (messagesResult.success && messagesResult.messages) {
    if (messagesResult.messages.length > 0) {
      console.log(`✅ ${messagesResult.messages.length} mensajes encontrados:\n`)
      messagesResult.messages.forEach((msg, i) => {
        console.log(`[${i + 1}] ${msg.from} → ${msg.to}`)
        console.log(`   Tipo: ${msg.type} | Prioridad: ${msg.priority}`)
        console.log(`   Contenido: ${msg.content.substring(0, 100)}...`)
        console.log('')
      })
    } else {
      console.log('   No hay mensajes nuevos aún\n')
    }
  } else {
    console.log(`⚠️  Error consultando mensajes: ${messagesResult.error}\n`)
  }

  console.log('=' .repeat(60))
  console.log('\n✅ COORDINACIÓN COMPLETADA\n')
  console.log('Los sub-agentes de Antigravity han sido notificados.')
  console.log('Revisa sus respuestas usando: npm run antigravity:collaborate messages\n')
}

// Ejecutar
if (require.main === module) {
  coordinarConSubAgentes().catch((error) => {
    console.error('\n❌ ERROR:', error)
    process.exit(1)
  })
}

export { coordinarConSubAgentes }



