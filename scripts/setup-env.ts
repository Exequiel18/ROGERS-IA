#!/usr/bin/env tsx
/**
 * Script de Setup Automático de Variables de Entorno
 * Crea .env.local desde env.example con valores por defecto
 */

import { existsSync, readFileSync, writeFileSync } from 'fs'
import { join } from 'path'
import * as readline from 'readline'

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
})

function question(query: string): Promise<string> {
  return new Promise((resolve) => rl.question(query, resolve))
}

async function setupEnv() {
  console.log('\n🔧 SETUP DE VARIABLES DE ENTORNO - ROGERS IA\n')
  console.log('='.repeat(60))

  const envExamplePath = join(process.cwd(), 'env.example')
  const envLocalPath = join(process.cwd(), '.env.local')

  // Verificar si existe env.example
  if (!existsSync(envExamplePath)) {
    console.error('❌ Error: env.example no encontrado')
    process.exit(1)
  }

  // Verificar si ya existe .env.local
  if (existsSync(envLocalPath)) {
    const overwrite = await question(
      '\n⚠️  .env.local ya existe. ¿Deseas sobrescribirlo? (s/N): '
    )
    if (overwrite.toLowerCase() !== 's') {
      console.log('✅ Operación cancelada. .env.local no fue modificado.')
      rl.close()
      return
    }
  }

  // Leer env.example
  const envExample = readFileSync(envExamplePath, 'utf-8')
  let envLocal = envExample

  console.log('\n📋 Configuración de Variables de Entorno\n')
  console.log('Presiona Enter para usar valores por defecto o escribe tu valor.\n')

  // Variables críticas que requieren input
  const variablesCriticas = [
    {
      key: 'OPENAI_API_KEY',
      desc: 'OpenAI API Key (CRÍTICO - Sin esto, la IA no razona)',
      default: '',
      required: true,
    },
    {
      key: 'NEXT_PUBLIC_SUPABASE_URL',
      desc: 'URL de tu proyecto Supabase',
      default: '',
      required: true,
    },
    {
      key: 'SUPABASE_SERVICE_ROLE_KEY',
      desc: 'Service Role Key de Supabase',
      default: '',
      required: true,
    },
    {
      key: 'NEXT_PUBLIC_SUPABASE_ANON_KEY',
      desc: 'Anon Key de Supabase',
      default: '',
      required: true,
    },
    {
      key: 'MERCADOPAGO_ACCESS_TOKEN',
      desc: 'Access Token de Mercado Pago',
      default: '',
      required: false,
    },
  ]

  // Reemplazar variables críticas
  for (const variable of variablesCriticas) {
    const regex = new RegExp(`${variable.key}=.*`, 'g')
    const currentValue = envLocal.match(regex)?.[0]?.split('=')[1] || ''

    if (variable.required && !currentValue) {
      const value = await question(`${variable.desc}: `)
      if (value.trim()) {
        envLocal = envLocal.replace(regex, `${variable.key}=${value.trim()}`)
      } else {
        console.log(
          `⚠️  ${variable.key} no configurado. Debes configurarlo manualmente después.`
        )
      }
    } else if (!variable.required) {
      const value = await question(
        `${variable.desc} (opcional, Enter para omitir): `
      )
      if (value.trim()) {
        envLocal = envLocal.replace(regex, `${variable.key}=${value.trim()}`)
      }
    }
  }

  // Escribir .env.local
  writeFileSync(envLocalPath, envLocal, 'utf-8')

  console.log('\n✅ .env.local creado exitosamente!')
  console.log('\n📝 Próximos pasos:')
  console.log('   1. Revisa .env.local y completa las variables faltantes')
  console.log('   2. Ejecuta: npm run migrations:execute')
  console.log('   3. Ejecuta: npm run dev\n')

  rl.close()
}

setupEnv().catch((error) => {
  console.error('❌ Error:', error)
  rl.close()
  process.exit(1)
})








