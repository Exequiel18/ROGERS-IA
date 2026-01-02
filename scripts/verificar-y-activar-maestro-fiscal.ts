/**
 * SCRIPT DE VERIFICACIÓN Y ACTIVACIÓN: BADGE "MAESTRO FISCAL"
 * Ejecuta: tsx scripts/verificar-y-activar-maestro-fiscal.ts
 * 
 * Este script actúa como "Oráculo de Datos" para:
 * 1. Verificar cumplimiento fiscal de usuarios
 * 2. Forzar validación completa si es necesario
 * 3. Activar badge "Maestro Fiscal" automáticamente
 * 4. Reportar estado del sistema
 */

import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { getComplianceEngine } from '../src/lib/afip/compliance-engine'
import { readFileSync, existsSync } from 'fs'
import { resolve } from 'path'

// Cargar variables de entorno
const envPath = resolve(process.cwd(), '.env.local')
if (existsSync(envPath)) {
  const envFile = readFileSync(envPath, 'utf-8')
  envFile.split('\n').forEach((line) => {
    const match = line.match(/^([^#=]+)=(.*)$/)
    if (match) {
      const key = match[1].trim()
      const value = match[2].trim().replace(/^["']|["']$/g, '')
      if (!process.env[key]) {
        process.env[key] = value
      }
    }
  })
}

// Crear cliente Supabase directo (sin Next.js cookies)
function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      'Variables de entorno de Supabase faltantes. ' +
      'Verificar NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY (o NEXT_PUBLIC_SUPABASE_ANON_KEY) en .env.local'
    )
  }

  return createSupabaseClient(supabaseUrl, supabaseKey)
}

interface ComplianceStatus {
  user_id: string
  total_validaciones: number
  validaciones_completas: number
  score: number
  estado: 'pendiente' | 'validado' | 'error' | 'requiere_accion'
  tipos_validacion: string[]
}

interface BadgeStatus {
  user_id: string
  tiene_badge: boolean
  badge_id?: string
  fecha_obtencion?: string
}

async function verificarCumplimientoFiscal(): Promise<ComplianceStatus[]> {
  console.log('🔍 FASE 1: VERIFICANDO CUMPLIMIENTO FISCAL\n')
  console.log('='.repeat(60))

  const supabase = createClient()

  // Verificar si la tabla existe primero
  const { data: tableCheck, error: tableError } = await supabase
    .from('afip_compliance')
    .select('id')
    .limit(1)

  if (tableError) {
    if (tableError.code === 'PGRST205' || tableError.message?.includes('not found')) {
      console.error('❌ ERROR CRÍTICO: La tabla "afip_compliance" no existe en Supabase')
      console.error('💡 ACCIÓN REQUERIDA: Ejecutá la migración 001_initial_schema.sql primero')
      console.error('   Archivo: supabase/migrations/001_initial_schema.sql')
      return []
    }
    console.error('❌ Error obteniendo cumplimiento:', tableError)
    return []
  }

  // Obtener todos los usuarios con validaciones fiscales
  const { data: complianceData, error: complianceError } = await supabase
    .from('afip_compliance')
    .select('user_id, tipo_validacion, estado')
    .order('user_id', { ascending: true })

  if (complianceError) {
    console.error('❌ Error obteniendo cumplimiento:', complianceError)
    return []
  }

  // Agrupar por usuario
  const usuariosMap = new Map<string, ComplianceStatus>()

  complianceData?.forEach((record: any) => {
    const userId = record.user_id
    if (!usuariosMap.has(userId)) {
      usuariosMap.set(userId, {
        user_id: userId,
        total_validaciones: 0,
        validaciones_completas: 0,
        score: 0,
        estado: 'pendiente',
        tipos_validacion: [],
      })
    }

    const status = usuariosMap.get(userId)!
    status.total_validaciones++
    status.tipos_validacion.push(record.tipo_validacion)

    if (record.estado === 'validado') {
      status.validaciones_completas++
    }
  })

  // Calcular scores
  const resultados: ComplianceStatus[] = []
  usuariosMap.forEach((status) => {
    status.score =
      status.total_validaciones > 0
        ? Math.round(
            (status.validaciones_completas / status.total_validaciones) * 100
          )
        : 0

    if (status.score === 100) {
      status.estado = 'validado'
    } else if (status.score >= 50) {
      status.estado = 'requiere_accion'
    } else {
      status.estado = 'pendiente'
    }

    resultados.push(status)
  })

  // Mostrar resultados
  console.log(`\n📊 Usuarios con validaciones fiscales: ${resultados.length}\n`)

  resultados.forEach((status) => {
    const emoji = status.score === 100 ? '✅' : status.score >= 50 ? '⚠️' : '❌'
    console.log(
      `${emoji} Usuario: ${status.user_id.substring(0, 8)}... | Score: ${status.score}% | Completas: ${status.validaciones_completas}/${status.total_validaciones}`
    )
    if (status.tipos_validacion.length > 0) {
      console.log(`   Tipos: ${status.tipos_validacion.join(', ')}`)
    }
  })

  return resultados
}

async function verificarBadgesMaestroFiscal(
  userIds: string[]
): Promise<BadgeStatus[]> {
  console.log('\n\n🏆 FASE 2: VERIFICANDO BADGES "MAESTRO FISCAL"\n')
  console.log('='.repeat(60))

  const supabase = await createClient()

  const badges: BadgeStatus[] = []

  for (const userId of userIds) {
    const { data: badgeData, error: badgeError } = await supabase
      .from('referral_badges')
      .select('badge_id, created_at')
      .eq('user_id', userId)
      .eq('tipo_badge', 'maestro_fiscal')
      .limit(1)

    if (badgeError) {
      console.error(`❌ Error verificando badge para ${userId}:`, badgeError)
      badges.push({
        user_id: userId,
        tiene_badge: false,
      })
      continue
    }

    const tieneBadge = badgeData && badgeData.length > 0

    badges.push({
      user_id: userId,
      tiene_badge: tieneBadge,
      badge_id: badgeData?.[0]?.badge_id,
      fecha_obtencion: badgeData?.[0]?.created_at,
    })

    const emoji = tieneBadge ? '✅' : '❌'
    console.log(
      `${emoji} Usuario: ${userId.substring(0, 8)}... | Badge: ${tieneBadge ? 'SÍ' : 'NO'}`
    )
    if (tieneBadge && badgeData?.[0]?.created_at) {
      console.log(`   Fecha: ${badgeData[0].created_at}`)
    }
  }

  return badges
}

async function forzarValidacionCompleta(userId: string): Promise<boolean> {
  console.log(`\n\n🚀 FASE 3: FORZANDO VALIDACIÓN COMPLETA\n`)
  console.log('='.repeat(60))
  console.log(`Usuario: ${userId.substring(0, 8)}...\n`)

  try {
    const complianceEngine = getComplianceEngine()

    console.log('📋 Ejecutando validación completa (RG 4290, 4291, 4292, 4280)...')

    // Ejecutar todas las validaciones
    const results = await complianceEngine.runFullComplianceCheck(userId)

    console.log(`✅ Validaciones ejecutadas: ${results.length}`)

    // Calcular score
    const totalValidaciones = results.length
    const validacionesCompletas = results.filter(
      (r) => r.estado === 'validado'
    ).length
    const score =
      totalValidaciones > 0
        ? Math.round((validacionesCompletas / totalValidaciones) * 100)
        : 0

    console.log(`📊 Score resultante: ${score}%`)
    console.log(`   Completas: ${validacionesCompletas}/${totalValidaciones}`)

    // Mostrar detalle de cada validación
    results.forEach((result) => {
      const emoji = result.estado === 'validado' ? '✅' : '⚠️'
      console.log(`   ${emoji} ${result.tipo}: ${result.estado}`)
    })

    return score === 100
  } catch (error: any) {
    console.error('❌ Error forzando validación:', error)
    return false
  }
}

async function activarBadgeMaestroFiscal(userId: string): Promise<boolean> {
  console.log(`\n\n🎖️ FASE 4: ACTIVANDO BADGE "MAESTRO FISCAL"\n`)
  console.log('='.repeat(60))
  console.log(`Usuario: ${userId.substring(0, 8)}...\n`)

  try {
    const supabase = await createClient()

    // Llamar a la función RPC
    const { data, error } = await supabase.rpc('verificar_badge_maestro_fiscal', {
      p_user_id: userId,
    })

    if (error) {
      console.error('❌ Error activando badge:', error)
      return false
    }

    if (data === true) {
      console.log('✅ Badge "Maestro Fiscal" activado exitosamente')
      return true
    } else {
      console.log('⚠️ Badge no se pudo activar (score puede no ser 100%)')
      return false
    }
  } catch (error: any) {
    console.error('❌ Error activando badge:', error)
    return false
  }
}

async function main() {
  console.log('🎯 ORÁCULO DE DATOS - VERIFICACIÓN Y ACTIVACIÓN')
  console.log('   Badge "Maestro Fiscal" - ROGERS IA FOCO+\n')
  console.log('='.repeat(60))
  console.log()

  try {
    // FASE 1: Verificar cumplimiento fiscal
    const complianceStatus = await verificarCumplimientoFiscal()

    if (complianceStatus.length === 0) {
      console.log('\n⚠️ No se encontraron usuarios con validaciones fiscales')
      console.log('💡 Sugerencia: Ejecutá validaciones fiscales desde el dashboard')
      return
    }

    // FASE 2: Verificar badges existentes
    const userIds = complianceStatus.map((s) => s.user_id)
    const badgeStatus = await verificarBadgesMaestroFiscal(userIds)

    // Identificar usuarios que necesitan badge
    const usuariosConScore100 = complianceStatus.filter((s) => s.score === 100)
    const usuariosSinBadge = usuariosConScore100.filter(
      (status) =>
        !badgeStatus.find((b) => b.user_id === status.user_id)?.tiene_badge
    )

    console.log('\n\n📋 RESUMEN DE ESTADO\n')
    console.log('='.repeat(60))
    console.log(`✅ Usuarios con score 100%: ${usuariosConScore100.length}`)
    console.log(`🏆 Usuarios con badge: ${badgeStatus.filter((b) => b.tiene_badge).length}`)
    console.log(`⚠️ Usuarios que necesitan badge: ${usuariosSinBadge.length}`)

    // FASE 3 y 4: Activar badges para usuarios que lo necesitan
    if (usuariosSinBadge.length > 0) {
      console.log('\n\n🔄 PROCESANDO ACTIVACIÓN DE BADGES\n')
      console.log('='.repeat(60))

      for (const status of usuariosSinBadge) {
        console.log(`\n📌 Procesando usuario: ${status.user_id.substring(0, 8)}...`)

        // Verificar que realmente tenga score 100
        const scoreActual = await verificarScoreActual(status.user_id)
        if (scoreActual === 100) {
          const activado = await activarBadgeMaestroFiscal(status.user_id)
          if (activado) {
            console.log('✅ Badge activado exitosamente')
          }
        } else {
          console.log(`⚠️ Score actual: ${scoreActual}% (no se puede activar badge)`)
        }
      }
    }

    // Verificación final
    console.log('\n\n✅ VERIFICACIÓN FINAL\n')
    console.log('='.repeat(60))
    const badgesFinales = await verificarBadgesMaestroFiscal(userIds)
    const totalBadges = badgesFinales.filter((b) => b.tiene_badge).length

    console.log(`\n🎉 Total de badges "Maestro Fiscal" activos: ${totalBadges}`)

    if (totalBadges > 0) {
      console.log('\n✅ SISTEMA OPERATIVO - Badges activos y funcionando')
    } else {
      console.log('\n⚠️ No hay badges activos aún')
      console.log('💡 Asegurate de que los usuarios tengan score 100% de cumplimiento')
    }
  } catch (error: any) {
    console.error('\n❌ Error fatal:', error)
    process.exit(1)
  }
}

async function verificarScoreActual(userId: string): Promise<number> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('afip_compliance')
    .select('estado')
    .eq('user_id', userId)

  if (error || !data) {
    return 0
  }

  const total = data.length
  const completas = data.filter((r) => r.estado === 'validado').length

  return total > 0 ? Math.round((completas / total) * 100) : 0
}

main().catch((error) => {
  console.error('❌ Error fatal:', error)
  process.exit(1)
})

