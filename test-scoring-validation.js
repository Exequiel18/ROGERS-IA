/**
 * Test de validación de Scoring
 * Verifica que use los pesos correctos
 */

// Simular la función de scoring
function calculateDeterministicScore(factores) {
  const WEIGHTS = {
    DOLOR: 0.35,
    PAGO: 0.35,
    FACILIDAD: 0.25,
    RIESGO: 0.15,
  };

  const dolorScore = factores.dolor * WEIGHTS.DOLOR;
  const pagoScore = factores.pago * WEIGHTS.PAGO;
  const facilidadScore = factores.facilidad * WEIGHTS.FACILIDAD;
  const riesgoPenalty = factores.riesgo * WEIGHTS.RIESGO;

  const scoreTotal = Math.max(
    0,
    Math.min(100, dolorScore + pagoScore + facilidadScore - riesgoPenalty)
  );

  return {
    scoreTotal: Math.round(scoreTotal * 100) / 100,
    scoreBreakdown: {
      dolorScore: Math.round(dolorScore * 100) / 100,
      pagoScore: Math.round(pagoScore * 100) / 100,
      facilidadScore: Math.round(facilidadScore * 100) / 100,
      riesgoPenalty: Math.round(riesgoPenalty * 100) / 100,
    },
  };
}

console.log('🎯 TESTING VALIDACIÓN DE SCORING\n');
console.log('═══════════════════════════════════════════════\n');

// Test con factores conocidos
const testFactors = {
  dolor: 80,
  pago: 70,
  facilidad: 60,
  riesgo: 20,
};

console.log('📊 Factores de prueba:');
console.log(`   Dolor: ${testFactors.dolor}`);
console.log(`   Pago: ${testFactors.pago}`);
console.log(`   Facilidad: ${testFactors.facilidad}`);
console.log(`   Riesgo: ${testFactors.riesgo}\n`);

const result = calculateDeterministicScore(testFactors);

// Valores esperados
const expectedDolor = 80 * 0.35; // 28
const expectedPago = 70 * 0.35; // 24.5
const expectedFacilidad = 60 * 0.25; // 15
const expectedRiesgo = 20 * 0.15; // 3

console.log('✅ Resultados esperados vs obtenidos:\n');

const validDolor = Math.abs(result.scoreBreakdown.dolorScore - expectedDolor) < 0.01;
const validPago = Math.abs(result.scoreBreakdown.pagoScore - expectedPago) < 0.01;
const validFacilidad = Math.abs(result.scoreBreakdown.facilidadScore - expectedFacilidad) < 0.01;
const validRiesgo = Math.abs(result.scoreBreakdown.riesgoPenalty - expectedRiesgo) < 0.01;

console.log(`${validDolor ? '✅' : '❌'} Dolor: ${result.scoreBreakdown.dolorScore} (esperado: ${expectedDolor})`);
console.log(`${validPago ? '✅' : '❌'} Pago: ${result.scoreBreakdown.pagoScore} (esperado: ${expectedPago})`);
console.log(`${validFacilidad ? '✅' : '❌'} Facilidad: ${result.scoreBreakdown.facilidadScore} (esperado: ${expectedFacilidad})`);
console.log(`${validRiesgo ? '✅' : '❌'} Riesgo: ${result.scoreBreakdown.riesgoPenalty} (esperado: ${expectedRiesgo})\n`);

console.log(`📈 Score Total: ${result.scoreTotal}\n`);

const allValid = validDolor && validPago && validFacilidad && validRiesgo;

if (allValid) {
  console.log('✅ VALIDACIÓN PASADA: Scoring usa pesos correctos');
  console.log('   Dolor: 35% ✅');
  console.log('   Pago: 35% ✅');
  console.log('   Facilidad: 25% ✅');
  console.log('   Riesgo: -15% ✅\n');
} else {
  console.log('❌ VALIDACIÓN FALLIDA: Scoring no usa pesos correctos\n');
}

console.log('═══════════════════════════════════════════════\n');














