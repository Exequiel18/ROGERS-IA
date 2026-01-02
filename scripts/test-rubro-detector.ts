/**
 * Script de prueba para verificar el detector de rubros
 * Ejecutar con: npx tsx scripts/test-rubro-detector.ts
 */

import { detectarRubro } from '../src/lib/utils/rubro-detector'

// Casos de prueba con empresas argentinas reales
const casosPrueba = [
  { nombre: 'Pizzería La Mezzetta', cuit: '20-12345678-9', esperado: 'gastronomia' },
  { nombre: 'Farmacia Central', cuit: '20-23456789-0', esperado: 'salud' },
  { nombre: 'Estudio Contable García & Asociados', cuit: '27-34567890-1', esperado: 'servicios' },
  { nombre: 'Peluquería Unisex María', cuit: '20-45678901-2', esperado: 'belleza' },
  { nombre: 'Transportes Rápidos S.A.', cuit: '30-56789012-3', esperado: 'transporte' },
  { nombre: 'Construcciones López', cuit: '20-67890123-4', esperado: 'construccion' },
  { nombre: 'Inmobiliaria Centro', cuit: '33-78901234-5', esperado: 'inmobiliaria' },
  { nombre: 'Software Solutions SRL', cuit: '33-89012345-6', esperado: 'tech' },
  { nombre: 'Supermercado La Anónima', cuit: '30-90123456-7', esperado: 'comercio' },
  { nombre: 'Fábrica de Muebles Modernos', cuit: '27-01234567-8', esperado: 'manufactura' },
  { nombre: 'Academia de Inglés Kids', cuit: '20-12345098-7', esperado: 'educacion' },
  { nombre: 'Restaurante El Asador', cuit: '20-23450987-6', esperado: 'gastronomia' },
  { nombre: 'Kiosco 24hs', cuit: '20-34509876-5', esperado: 'comercio' },
  { nombre: 'Clínica Dental Sonrisa', cuit: '27-45098765-4', esperado: 'salud' },
]

console.log('🧪 TESTING RUBRO DETECTOR\n')
console.log('=' .repeat(80))

let exitosos = 0
let fallidos = 0

for (const caso of casosPrueba) {
  const resultado = detectarRubro(caso.nombre, caso.cuit)
  const coincide = resultado.categoria === caso.esperado
  
  if (coincide) {
    exitosos++
    console.log(`✅ ${caso.nombre}`)
  } else {
    fallidos++
    console.log(`❌ ${caso.nombre}`)
    console.log(`   Esperado: ${caso.esperado}, Obtenido: ${resultado.categoria} (${resultado.confianza}% confianza)`)
  }
  
  if (resultado.keywordsEncontrados && resultado.keywordsEncontrados.length > 0) {
    console.log(`   Keywords: ${resultado.keywordsEncontrados.join(', ')}`)
  }
  console.log()
}

console.log('=' .repeat(80))
console.log(`\n📊 RESULTADOS: ${exitosos} exitosos, ${fallidos} fallidos de ${casosPrueba.length} casos`)
console.log(`📈 Precisión: ${((exitosos / casosPrueba.length) * 100).toFixed(1)}%\n`)








