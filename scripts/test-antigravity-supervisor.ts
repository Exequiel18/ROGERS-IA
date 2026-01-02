#!/usr/bin/env node

/**
 * Script de prueba para el sistema Antigravity
 * 
 * Genera código de prueba con diferentes violaciones para verificar
 * que cada agente supervisor detecta correctamente los issues.
 */

import * as fs from 'fs';
import * as path from 'path';

const testCases = [
    {
        name: 'test-caso-1-aprobado',
        description: 'Código limpio que cumple todas las reglas',
        code: `
import React from 'react';

interface WizardFiscalProps {
  monto: number;
}

export function WizardFiscal({ monto }: WizardFiscalProps) {
  // Protección de margen: resta comisión Mercado Pago
  const comisionMP = monto * 0.035;
  const neto = monto - comisionMP;

  return (
    <div className="bg-[#121212] p-6 rounded-lg">
      <h2 className="text-white text-2xl mb-4">Wizard Fiscal</h2>
      <button 
        className="h-14 w-full bg-blue-600 text-white rounded-lg hover:bg-blue-700"
      >
        Calcular ROI Neto
      </button>
      <p className="text-gray-300 mt-4">
        Monto bruto: ${monto}
      </p>
      <p className="text-gray-300">
        Comisión MP (3.5%): ${comisionMP.toFixed(2)}
      </p>
      <p className="text-green-400 font-bold">
        Neto: ${neto.toFixed(2)}
      </p>
    </div>
  );
}
`,
        expectedVerdict: 'approved'
    },
    {
        name: 'test-caso-2-negro-puro',
        description: 'Viola regla UX: usa negro puro #000000',
        code: `
import React from 'react';

export function BadComponent() {
  return (
    <div className="bg-black p-6">
      <h2 className="text-white">Título</h2>
      <button className="h-14 w-full bg-blue-600">
        Botón OK
      </button>
    </div>
  );
}
`,
        expectedVerdict: 'rejected',
        expectedIssues: ['negro puro', '#000000']
    },
    {
        name: 'test-caso-3-boton-pequeno',
        description: 'Viola regla UX: botón < 56dp',
        code: `
import React from 'react';

export function SmallButtonComponent() {
  return (
    <div className="bg-[#121212] p-6">
      <button className="h-10 w-32 bg-blue-600 text-white rounded">
        Botón Pequeño
      </button>
    </div>
  );
}
`,
        expectedVerdict: 'rejected',
        expectedIssues: ['56dp', 'botones']
    },
    {
        name: 'test-caso-4-sin-comision',
        description: 'Viola regla Fiscal: no resta comisión MP',
        code: `
import React from 'react';

export function PaymentCalculator({ monto, costo }: any) {
  // ERROR: No resta comisión de Mercado Pago
  const roi = monto - costo;

  return (
    <div className="bg-[#121212] p-6">
      <h2 className="text-white">ROI Incorrecto</h2>
      <p className="text-green-400">ROI: ${roi}</p>
    </div>
  );
}
`,
        expectedVerdict: 'rejected',
        expectedIssues: ['comisión', 'Mercado Pago', '3.5%']
    },
    {
        name: 'test-caso-5-archivo-largo',
        description: 'Viola regla Arquitectura: > 500 líneas',
        code: generateLongFile(600),
        expectedVerdict: 'rejected',
        expectedIssues: ['500 líneas', 'fracturar']
    }
];

function generateLongFile(lines: number): string {
    let code = `import React from 'react';\n\n`;
    code += `export function VeryLongComponent() {\n`;

    for (let i = 0; i < lines - 10; i++) {
        code += `  // Línea ${i + 1}\n`;
    }

    code += `  return <div className="bg-[#121212]">Componente largo</div>;\n`;
    code += `}\n`;

    return code;
}

async function runTests() {
    console.log('🧪 SUITE DE PRUEBAS ANTIGRAVITY\n');
    console.log('═'.repeat(80));

    const testDir = path.join(process.cwd(), 'temp-test-antigravity');

    // Crear directorio temporal
    if (!fs.existsSync(testDir)) {
        fs.mkdirSync(testDir, { recursive: true });
    }

    let passed = 0;
    let failed = 0;

    for (const testCase of testCases) {
        console.log(`\n📝 TEST: ${testCase.name}`);
        console.log(`   ${testCase.description}`);

        // Guardar archivo de prueba
        const filePath = path.join(testDir, `${testCase.name}.tsx`);
        fs.writeFileSync(filePath, testCase.code);

        console.log(`   Archivo: ${filePath}`);
        console.log(`   Líneas: ${testCase.code.split('\n').length}`);
        console.log(`   Veredicto esperado: ${testCase.expectedVerdict}`);

        try {
            // Importar y ejecutar el script de supervisión
            const { superviseCode } = await import('./cursor-antigravity-mcp');
            const response = await superviseCode(filePath);

            console.log(`   Veredicto recibido: ${response.verdict}`);

            // Verificar veredicto
            if (response.verdict === testCase.expectedVerdict) {
                console.log(`   ✅ PASÓ - Veredicto correcto`);
                passed++;
            } else {
                console.log(`   ❌ FALLÓ - Veredicto incorrecto`);
                console.log(`      Esperado: ${testCase.expectedVerdict}`);
                console.log(`      Recibido: ${response.verdict}`);
                failed++;
                continue;
            }

            // Verificar issues esperados (si aplica)
            if (testCase.expectedIssues && response.verdict === 'rejected') {
                const allIssues = [
                    ...response.criticalIssues,
                    ...response.warnings
                ].join(' ').toLowerCase();

                const allFound = testCase.expectedIssues.every(expectedIssue =>
                    allIssues.includes(expectedIssue.toLowerCase())
                );

                if (allFound) {
                    console.log(`   ✅ Issues detectados correctamente`);
                } else {
                    console.log(`   ⚠️  Algunos issues no detectados`);
                    console.log(`      Esperados: ${testCase.expectedIssues.join(', ')}`);
                    console.log(`      Recibidos: ${allIssues}`);
                }
            }

        } catch (error) {
            console.log(`   ❌ ERROR en prueba`);
            console.error(`      ${error instanceof Error ? error.message : String(error)}`);
            failed++;
        }
    }

    // Limpiar archivos temporales
    console.log(`\n🧹 Limpiando archivos temporales...`);
    fs.rmSync(testDir, { recursive: true, force: true });

    console.log('\n═'.repeat(80));
    console.log(`\n📊 RESULTADOS:`);
    console.log(`   ✅ Pasaron: ${passed}/${testCases.length}`);
    console.log(`   ❌ Fallaron: ${failed}/${testCases.length}`);
    console.log(`   Tasa de éxito: ${((passed / testCases.length) * 100).toFixed(1)}%`);
    console.log('\n═'.repeat(80));

    process.exit(failed > 0 ? 1 : 0);
}

// Ejecutar si se llama directamente
if (require.main === module) {
    runTests().catch(error => {
        console.error('❌ Error fatal:', error);
        process.exit(1);
    });
}

export { testCases, runTests };
