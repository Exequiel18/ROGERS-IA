#!/usr/bin/env node

/**
 * Script de Ayuda: Cursor ayuda a Antigravity
 * 
 * Permite que Cursor ayude a los agentes de Antigravity
 * y haga seguimiento de su trabajo
 * 
 * Uso:
 *   npm run antigravity:help status
 *   npm run antigravity:help watch
 *   npm run antigravity:help ask <agente> <pregunta>
 *   npm run antigravity:help help <agente>
 */

import { getAntigravityCommunicationClient, ANTIGRAVITY_AGENTS } from '../src/lib/antigravity/communication-client'

async function main() {
  const args = process.argv.slice(2)
  const command = args[0]

  // Solo mostrar menú si no hay comando o si es "help" sin segundo argumento
  if (!command || (command === 'help' && !args[1])) {
    console.log('\n🤝 CURSOR - AYUDA A ANTIGRAVITY\n')
    console.log('Comandos disponibles:')
    console.log('  status              - Ver estado de todos los agentes')
    console.log('  watch               - Seguimiento en vivo (actualiza cada 3s)')
    console.log('  ask <agente> <pregunta>  - Preguntar a un agente específico')
    console.log('  help <agente>      - Ver cómo ayudar a un agente específico')
    console.log('  idea <texto>       - Compartir idea con Antigravity')
    console.log('\nAgentes disponibles:')
    ANTIGRAVITY_AGENTS.forEach(agent => {
      console.log(`  - ${agent.id}: ${agent.name}`)
      console.log(`    ${agent.role}`)
    })
    console.log('\nEjemplos:')
    console.log('  npm run antigravity:help status')
    console.log('  npm run antigravity:help watch')
    console.log('  npm run antigravity:help ask wizard_fiscal "¿Cómo validar comisión MP?"')
    console.log('  npm run antigravity:help help wizard_fiscal')
    process.exit(0)
  }

  const client = getAntigravityCommunicationClient()

  try {
    switch (command) {
      case 'status': {
        console.log('\n📊 Estado de Agentes de Antigravity\n')
        
        // Obtener actividad reciente
        const activityResult = await fetch('http://localhost:3000/api/antigravity/activity?limit=10')
        if (activityResult.ok) {
          const activity = await activityResult.json()
          
          console.log('Agentes:')
          activity.agents.forEach((agent: any) => {
            const statusIcon = agent.status === 'active' ? '🟢' : '⚪'
            console.log(`  ${statusIcon} ${agent.name}`)
            if (agent.lastActivity) {
              const date = new Date(agent.lastActivity)
              const now = new Date()
              const diff = Math.floor((now.getTime() - date.getTime()) / 1000)
              const minutes = Math.floor(diff / 60)
              console.log(`     Última actividad: hace ${minutes} minutos`)
            } else {
              console.log(`     Sin actividad reciente`)
            }
          })
          
          console.log(`\n📈 Actividad total: ${activity.stats.total} eventos`)
        } else {
          console.log('⚠️  No se pudo obtener el estado (¿está corriendo el servidor?)')
        }
        break
      }

      case 'watch': {
        console.log('\n👀 Seguimiento en Vivo - Presiona Ctrl+C para salir\n')
        
        const watchInterval = setInterval(async () => {
          try {
            const activityResult = await fetch('http://localhost:3000/api/antigravity/activity?limit=5')
            if (activityResult.ok) {
              const activity = await activityResult.json()
              
              // Limpiar consola
              process.stdout.write('\x1B[2J\x1B[0f')
              console.log('👀 Seguimiento en Vivo - Antigravity\n')
              console.log(`Última actualización: ${new Date().toLocaleTimeString('es-AR')}\n`)
              
              if (activity.activity.length > 0) {
                console.log('Actividad reciente:')
                activity.activity.slice(0, 5).forEach((item: any) => {
                  const agentIcon = item.agent === 'wizard_fiscal' ? '🧙' :
                                   item.agent === 'vigilante_ux' ? '👁️' :
                                   item.agent === 'guardian_arquitectura' ? '🛡️' : '🚀'
                  const date = new Date(item.timestamp)
                  const time = date.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })
                  console.log(`  ${agentIcon} [${time}] ${item.action}: ${item.content.substring(0, 60)}...`)
                })
              } else {
                console.log('No hay actividad reciente')
              }
            }
          } catch (error) {
            console.error('Error obteniendo actividad:', error)
          }
        }, 3000)

        // Manejar Ctrl+C
        process.on('SIGINT', () => {
          clearInterval(watchInterval)
          console.log('\n\n👋 Seguimiento detenido\n')
          process.exit(0)
        })
        break
      }

      case 'ask': {
        const agentId = args[1] as any
        const question = args.slice(2).join(' ')

        if (!agentId || !question) {
          console.error('❌ Error: Debes especificar agente y pregunta')
          console.error('   Uso: ask <agente> <pregunta>')
          process.exit(1)
        }

        const agent = ANTIGRAVITY_AGENTS.find(a => a.id === agentId)
        if (!agent) {
          console.error(`❌ Error: Agente "${agentId}" no encontrado`)
          process.exit(1)
        }

        console.log(`\n❓ Preguntando a ${agent.name}...\n`)
        console.log(`   Pregunta: ${question}\n`)

        const result = await client.askAgent(agentId, question)

        if (result.success) {
          console.log('✅ Pregunta enviada')
          if (result.response) {
            console.log(`   Respuesta: ${JSON.stringify(result.response, null, 2)}\n`)
          }
        } else {
          console.error(`❌ Error: ${result.error}`)
          process.exit(1)
        }
        break
      }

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

      default: {
        // Comando "help <agente>"
        if (command === 'help' && args[1]) {
          const agentId = args[1] as any
          const agent = ANTIGRAVITY_AGENTS.find(a => a.id === agentId)
          
          if (!agent) {
            console.error(`❌ Error: Agente "${agentId}" no encontrado`)
            process.exit(1)
          }

          console.log(`\n🤝 Cómo ayudar a ${agent.name}\n`)
          console.log(`Rol: ${agent.role}\n`)
          console.log('Capacidades:')
          agent.capabilities.forEach(cap => {
            console.log(`  - ${cap}`)
          })
          console.log('\nCómo ayudar:')
          console.log(`  1. Revisa el código relacionado con ${agent.role.toLowerCase()}`)
          console.log(`  2. Identifica problemas que ${agent.name} debería validar`)
          console.log(`  3. Usa: npm run antigravity:help ask ${agentId} "<pregunta>"`)
          console.log(`  4. Monitorea la actividad en: http://localhost:3000/dashboard/antigravity`)
          console.log('')
        } else {
          console.error(`❌ Comando desconocido: ${command}`)
          console.error('   Usa "help" para ver comandos disponibles')
          process.exit(1)
        }
      }
    }
  } catch (error: any) {
    console.error('❌ Error:', error.message)
    process.exit(1)
  }
}

main()

