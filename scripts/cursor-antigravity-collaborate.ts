#!/usr/bin/env node

/**
 * Script de Colaboración: Cursor ↔ Antigravity
 * 
 * Permite que Cursor y Antigravity colaboren en tiempo real
 * para construir ROGERS IA juntos
 * 
 * Uso:
 *   npx tsx scripts/cursor-antigravity-collaborate.ts idea "Implementar sistema de scoring"
 *   npx tsx scripts/cursor-antigravity-collaborate.ts ask wizard_fiscal "¿Cómo validar comisión MP?"
 *   npx tsx scripts/cursor-antigravity-collaborate.ts messages
 */

import { getAntigravityCommunicationClient, ANTIGRAVITY_AGENTS } from '../src/lib/antigravity/communication-client'

async function main() {
  const args = process.argv.slice(2)
  const command = args[0]

  if (!command) {
    console.error('❌ Error: Debes especificar un comando')
    console.error('\nComandos disponibles:')
    console.error('  idea <texto>              - Compartir idea con Antigravity')
    console.error('  ask <agente> <pregunta>  - Preguntar a un agente específico')
    console.error('  messages [agente]        - Ver mensajes de Antigravity')
    console.error('  agents                   - Listar agentes disponibles')
    console.error('\nEjemplos:')
    console.error('  npx tsx scripts/cursor-antigravity-collaborate.ts idea "Implementar sistema de scoring"')
    console.error('  npx tsx scripts/cursor-antigravity-collaborate.ts ask wizard_fiscal "¿Cómo validar comisión MP?"')
    console.error('  npx tsx scripts/cursor-antigravity-collaborate.ts messages wizard_fiscal')
    process.exit(1)
  }

  const client = getAntigravityCommunicationClient()

  try {
    switch (command) {
      case 'idea': {
        const idea = args.slice(1).join(' ')
        if (!idea) {
          console.error('❌ Error: Debes proporcionar una idea')
          process.exit(1)
        }

        console.log('\n💡 Compartiendo idea con Antigravity...\n')
        const result = await client.shareIdea(idea)

        if (result) {
          console.log('✅ Idea compartida exitosamente')
          console.log(`   Idea: ${idea}\n`)
        } else {
          console.error('❌ Error compartiendo idea')
          process.exit(1)
        }
        break
      }

      case 'ask': {
        const agentId = args[1] as any
        const question = args.slice(2).join(' ')

        if (!agentId || !question) {
          console.error('❌ Error: Debes especificar agente y pregunta')
          console.error('   Uso: ask <agente> <pregunta>')
          console.error('   Agentes: wizard_fiscal, vigilante_ux, guardian_arquitectura')
          process.exit(1)
        }

        const agent = ANTIGRAVITY_AGENTS.find(a => a.id === agentId)
        if (!agent) {
          console.error(`❌ Error: Agente "${agentId}" no encontrado`)
          console.error('   Agentes disponibles:', ANTIGRAVITY_AGENTS.map(a => a.id).join(', '))
          process.exit(1)
        }

        console.log(`\n❓ Preguntando a ${agent.name}...\n`)
        console.log(`   Pregunta: ${question}\n`)

        const result = await client.askAgent(agentId, question)

        if (result.success) {
          console.log('✅ Pregunta enviada')
          console.log(`   Respuesta: ${JSON.stringify(result.response, null, 2)}\n`)
        } else {
          console.error(`❌ Error: ${result.error}`)
          process.exit(1)
        }
        break
      }

      case 'messages': {
        const from = args[1] as any
        console.log('\n📨 Consultando mensajes de Antigravity...\n')

        const result = await client.getMessages(from, 10)

        if (result.success && result.messages) {
          if (result.messages.length === 0) {
            console.log('   No hay mensajes nuevos\n')
          } else {
            result.messages.forEach((msg, i) => {
              console.log(`[${i + 1}] ${msg.from} → ${msg.to}`)
              console.log(`   Tipo: ${msg.type} | Prioridad: ${msg.priority}`)
              console.log(`   Contenido: ${msg.content}`)
              if (msg.context) {
                console.log(`   Contexto: ${JSON.stringify(msg.context, null, 2)}`)
              }
              console.log(`   Timestamp: ${msg.timestamp}\n`)
            })
          }
        } else {
          console.error(`❌ Error: ${result.error}`)
          process.exit(1)
        }
        break
      }

      case 'agents': {
        console.log('\n🤖 Agentes de Antigravity Disponibles:\n')
        ANTIGRAVITY_AGENTS.forEach((agent, i) => {
          console.log(`${i + 1}. ${agent.name} (${agent.id})`)
          console.log(`   Rol: ${agent.role}`)
          console.log(`   Capacidades:`)
          agent.capabilities.forEach(cap => console.log(`     - ${cap}`))
          console.log('')
        })
        break
      }

      default:
        console.error(`❌ Error: Comando "${command}" no reconocido`)
        process.exit(1)
    }
  } catch (error) {
    console.error('\n❌ ERROR:')
    console.error(error instanceof Error ? error.message : String(error))
    process.exit(1)
  }
}

if (require.main === module) {
  main()
}





