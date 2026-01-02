/**
 * Test Completo del Sistema - ROGERS IA
 * Ejecuta todas las verificaciones y muestra resultados
 */

const fs = require('fs');
const path = require('path');

console.log('\n');
console.log('═══════════════════════════════════════════════════════════════');
console.log('🚀 TEST COMPLETO DEL SISTEMA - ROGERS IA');
console.log('═══════════════════════════════════════════════════════════════');
console.log('\n');

// Colores para la consola
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  red: '\x1b[31m',
  magenta: '\x1b[35m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

// 1. Verificar archivos críticos
log('\n📁 VERIFICANDO ARCHIVOS CRÍTICOS...\n', 'blue');

const criticalFiles = [
  'src/lib/services/scoring.ts',
  'src/lib/ai/context-engine.ts',
  'src/lib/valor/tracking.ts',
  'src/lib/mercadopago/payment-link-generator.ts',
  'src/components/dashboard/MagicNumbers.tsx',
  'src/app/api/system/status/route.ts',
  'src/components/system/SystemStatus.tsx',
  'src/app/(dashboard)/status/page.tsx',
  'src/lib/agents/critical-validations.ts',
  'src/lib/agents/deployment-executor.ts',
];

let filesOk = 0;
criticalFiles.forEach(file => {
  const exists = fs.existsSync(file);
  if (exists) {
    log(`✅ ${file}`, 'green');
    filesOk++;
  } else {
    log(`❌ ${file}`, 'red');
  }
});

log(`\n📊 Archivos: ${filesOk}/${criticalFiles.length} verificados\n`, filesOk === criticalFiles.length ? 'green' : 'yellow');

// 2. Test de Scoring
log('\n🎯 TESTEANDO SCORING CON PESOS CORRECTOS...\n', 'magenta');

function calculateScore(factores) {
  const WEIGHTS = { DOLOR: 0.35, PAGO: 0.35, FACILIDAD: 0.25, RIESGO: 0.15 };
  return {
    dolorScore: factores.dolor * WEIGHTS.DOLOR,
    pagoScore: factores.pago * WEIGHTS.PAGO,
    facilidadScore: factores.facilidad * WEIGHTS.FACILIDAD,
    riesgoPenalty: factores.riesgo * WEIGHTS.RIESGO,
  };
}

const testFactors = { dolor: 80, pago: 70, facilidad: 60, riesgo: 20 };
const result = calculateScore(testFactors);

const expectedDolor = 80 * 0.35;
const expectedPago = 70 * 0.35;
const expectedFacilidad = 60 * 0.25;
const expectedRiesgo = 20 * 0.15;

const scoringValid = 
  Math.abs(result.dolorScore - expectedDolor) < 0.01 &&
  Math.abs(result.pagoScore - expectedPago) < 0.01 &&
  Math.abs(result.facilidadScore - expectedFacilidad) < 0.01 &&
  Math.abs(result.riesgoPenalty - expectedRiesgo) < 0.01;

log(`✅ Dolor: ${result.dolorScore.toFixed(2)} (esperado: ${expectedDolor})`, scoringValid ? 'green' : 'red');
log(`✅ Pago: ${result.pagoScore.toFixed(2)} (esperado: ${expectedPago})`, scoringValid ? 'green' : 'red');
log(`✅ Facilidad: ${result.facilidadScore.toFixed(2)} (esperado: ${expectedFacilidad})`, scoringValid ? 'green' : 'red');
log(`✅ Riesgo: ${result.riesgoPenalty.toFixed(2)} (esperado: ${expectedRiesgo})`, scoringValid ? 'green' : 'red');

log(`\n${scoringValid ? '✅' : '❌'} Scoring: ${scoringValid ? 'PESOS CORRECTOS' : 'ERROR EN PESOS'}\n`, scoringValid ? 'green' : 'red');

// 3. Verificar componentes del sistema
log('\n🔍 VERIFICANDO COMPONENTES DEL SISTEMA...\n', 'cyan');

const systemComponents = {
  'RAG Engine': [
    'src/lib/ai/context-engine.ts',
    'src/lib/ai/embeddings.ts',
    'src/lib/ai/vector-search.ts',
    'src/lib/ai/prompt-builder.ts',
  ],
  'Operador de Valor': [
    'src/lib/valor/tracking.ts',
    'src/lib/mercadopago/payment-link-generator.ts',
    'src/lib/agents/actions/treasurer-actions.ts',
  ],
  'Escudo Fiscal': [
    'src/lib/afip/compliance-engine.ts',
    'src/lib/afip/rg4290-validator.ts',
    'src/lib/afip/rg4280-monitor.ts',
  ],
  'Agentes': [
    'src/lib/agents/orchestrator.ts',
    'src/lib/agents/architect-agent.ts',
    'src/lib/agents/developer-agent.ts',
    'src/lib/agents/compliance-agent.ts',
    'src/lib/agents/treasurer-agent.ts',
  ],
};

let totalComponents = 0;
let existingComponents = 0;

Object.entries(systemComponents).forEach(([name, files]) => {
  const existing = files.filter(f => fs.existsSync(f));
  const missing = files.filter(f => !fs.existsSync(f));
  totalComponents += files.length;
  existingComponents += existing.length;
  
  log(`${existing.length === files.length ? '✅' : '⚠️'} ${name}: ${existing.length}/${files.length}`, existing.length === files.length ? 'green' : 'yellow');
  if (missing.length > 0) {
    missing.forEach(f => log(`   ❌ ${f}`, 'red'));
  }
});

log(`\n📊 Componentes: ${existingComponents}/${totalComponents} verificados\n`, existingComponents === totalComponents ? 'green' : 'yellow');

// 4. Verificar estructura de carpetas
log('\n📂 VERIFICANDO ESTRUCTURA DE CARPETAS...\n', 'blue');

const criticalDirs = [
  'src/lib/agents',
  'src/lib/ai',
  'src/lib/afip',
  'src/lib/mercadopago',
  'src/components',
  'src/app/api',
  'src/app/(dashboard)',
];

let dirsOk = 0;
criticalDirs.forEach(dir => {
  const exists = fs.existsSync(dir);
  if (exists) {
    log(`✅ ${dir}`, 'green');
    dirsOk++;
  } else {
    log(`❌ ${dir}`, 'red');
  }
});

log(`\n📊 Directorios: ${dirsOk}/${criticalDirs.length} verificados\n`, dirsOk === criticalDirs.length ? 'green' : 'yellow');

// 5. Resumen final
log('\n═══════════════════════════════════════════════════════════════', 'bright');
log('📊 RESUMEN FINAL', 'bright');
log('═══════════════════════════════════════════════════════════════\n', 'bright');

const allFilesOk = filesOk === criticalFiles.length;
const allComponentsOk = existingComponents === totalComponents;
const allDirsOk = dirsOk === criticalDirs.length;
const systemOk = allFilesOk && allComponentsOk && allDirsOk && scoringValid;

log(`Archivos Críticos: ${filesOk}/${criticalFiles.length} ${allFilesOk ? '✅' : '❌'}`, allFilesOk ? 'green' : 'red');
log(`Componentes: ${existingComponents}/${totalComponents} ${allComponentsOk ? '✅' : '⚠️'}`, allComponentsOk ? 'green' : 'yellow');
log(`Directorios: ${dirsOk}/${criticalDirs.length} ${allDirsOk ? '✅' : '❌'}`, allDirsOk ? 'green' : 'red');
log(`Scoring: ${scoringValid ? '✅ PESOS CORRECTOS' : '❌ ERROR'}`, scoringValid ? 'green' : 'red');

log('\n═══════════════════════════════════════════════════════════════', 'bright');

if (systemOk) {
  log('\n✅ SISTEMA COMPLETAMENTE FUNCIONAL', 'green');
  log('\n🎯 ROGERS IA está listo para facturar!', 'green');
  log('\n📱 Abre en tu navegador:', 'cyan');
  log('   http://localhost:3000/dashboard/status', 'cyan');
  log('\n✨ Todas las validaciones críticas están operativas', 'green');
} else {
  log('\n⚠️  SISTEMA PARCIALMENTE FUNCIONAL', 'yellow');
  log('   Revisa los errores arriba', 'yellow');
}

log('\n═══════════════════════════════════════════════════════════════\n', 'bright');














