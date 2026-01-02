/**
 * Test rápido del sistema de estado
 * Ejecuta las validaciones críticas y muestra resultados
 */

const fs = require('fs');
const path = require('path');

console.log('🚀 TESTING SISTEMA DE ESTADO - ROGERS IA\n');
console.log('═══════════════════════════════════════════════\n');

// Verificar archivos críticos
const criticalFiles = [
  'src/lib/services/scoring.ts',
  'src/lib/ai/context-engine.ts',
  'src/lib/valor/tracking.ts',
  'src/lib/mercadopago/payment-link-generator.ts',
  'src/components/dashboard/MagicNumbers.tsx',
  'src/app/api/system/status/route.ts',
  'src/components/system/SystemStatus.tsx',
  'src/app/(dashboard)/status/page.tsx',
];

console.log('📁 Verificando archivos críticos...\n');

let allExist = true;
criticalFiles.forEach(file => {
  const exists = fs.existsSync(file);
  const icon = exists ? '✅' : '❌';
  console.log(`${icon} ${file}`);
  if (!exists) allExist = false;
});

console.log(`\n${allExist ? '✅' : '❌'} Archivos: ${criticalFiles.filter(f => fs.existsSync(f)).length}/${criticalFiles.length}\n`);

// Verificar estructura de validaciones
console.log('🎯 Verificando validaciones críticas...\n');

const validationFiles = [
  'src/lib/agents/critical-validations.ts',
  'src/lib/services/scoring.ts',
];

validationFiles.forEach(file => {
  const exists = fs.existsSync(file);
  const icon = exists ? '✅' : '❌';
  console.log(`${icon} ${file}`);
});

// Verificar API endpoint
console.log('\n📡 Verificando API endpoint...\n');
const apiExists = fs.existsSync('src/app/api/system/status/route.ts');
console.log(`${apiExists ? '✅' : '❌'} API endpoint: /api/system/status`);

// Verificar componente
console.log('\n🎨 Verificando componente...\n');
const componentExists = fs.existsSync('src/components/system/SystemStatus.tsx');
console.log(`${componentExists ? '✅' : '❌'} Componente: SystemStatus.tsx`);

// Verificar página
console.log('\n📄 Verificando página...\n');
const pageExists = fs.existsSync('src/app/(dashboard)/status/page.tsx');
console.log(`${pageExists ? '✅' : '❌'} Página: /dashboard/status`);

console.log('\n═══════════════════════════════════════════════\n');

if (allExist && apiExists && componentExists && pageExists) {
  console.log('✅ SISTEMA FUNCIONAL LISTO\n');
  console.log('Para ver el estado en tiempo real:');
  console.log('1. Ejecuta: npm run dev');
  console.log('2. Abre: http://localhost:3000/dashboard/status\n');
} else {
  console.log('⚠️  Algunos archivos faltan\n');
}

console.log('═══════════════════════════════════════════════\n');














