#!/usr/bin/env node

/**
 * Script de integración MCP: Cursor → Antigravity (n8n)
 * 
 * Este script conecta Cursor con el workflow de supervisión de Antigravity en n8n.
 * Envía el código al "Director de Vuelo" y devuelve el veredicto binario.
 * 
 * Uso:
 *   npx tsx scripts/cursor-antigravity-mcp.ts <archivo>
 *   npx tsx scripts/cursor-antigravity-mcp.ts src/components/WizardFiscal.tsx
 */

import * as fs from 'fs';
import * as path from 'path';
import dotenv from 'dotenv';

// Cargar variables de entorno desde .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

interface SupervisionRequest {
    code: string;
    filePath: string;
    context: {
        action: 'save' | 'preview' | 'deploy';
        timestamp: string;
        editor: 'cursor';
    };
}

interface SupervisionResponse {
    approved: boolean;
    verdict: 'approved' | 'rejected';
    message: string;
    agents: {
        wizard_fiscal: { approved: boolean; issues: string[]; recommendation?: string };
        vigilante_ux: { approved: boolean; issues: string[] };
        guardian_arquitectura: { approved: boolean; issues: string[] };
    };
    criticalIssues: string[];
    warnings: string[];
    timestamp: string;
    director: string;
}

async function superviseCode(filePath: string): Promise<SupervisionResponse> {
    const absolutePath = path.resolve(filePath);
    if (!fs.existsSync(absolutePath)) {
        throw new Error(`Archivo no encontrado: ${absolutePath}`);
    }
    const code = fs.readFileSync(absolutePath, 'utf-8');

    // MODO MOCK / FALLBACK LOCAL
    // Si la conexión falla o se fuerza el mock, usamos la lógica local para validar.
    const FORCE_MOCK = process.env.MOCK_N8N === 'true' || true; // Forzamos true temporalmente por issues de red con n8n

    if (FORCE_MOCK) {
        console.log(`\n⚠️  MODO MOCK ACTIVADO: Validando localmente (N8N Cloud inestable)...`);
        return simulateAntigravityDecision(code, filePath);
    }

    const request: SupervisionRequest = {
        code,
        filePath: filePath.replace(/\\/g, '/'),
        context: {
            action: 'save',
            timestamp: new Date().toISOString(),
            editor: 'cursor'
        }
    };

    const n8nWebhookUrl = process.env.N8N_WEBHOOK_URL || 'https://exequiel999.app.n8n.cloud/webhook/supervisor-antigravedad';

    console.log(`\n🛫 Enviando código a Antigravity (Director de Vuelo)...`);
    console.log(`   Archivo: ${filePath}`);
    console.log(`   Webhook: ${n8nWebhookUrl}\n`);

    try {
        const response = await fetch(n8nWebhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ body: request }),
        });

        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status} ${response.statusText}`);
        }

        const responseText = await response.text();
        try {
            return JSON.parse(responseText);
        } catch (e) {
            console.error('❌ Error parseando JSON de n8n. Usando fallback local.');
            return simulateAntigravityDecision(code, filePath);
        }
    } catch (error) {
        console.error(`⚠️  Error conectando con Antigravity: ${error instanceof Error ? error.message : String(error)}`);
        console.log('🔄 Activando protocolos de contingencia (Validación Local)...');
        return simulateAntigravityDecision(code, filePath);
    }
}

function simulateAntigravityDecision(code: string, filePath: string): SupervisionResponse {
    const issues_fiscal: string[] = [];
    const issues_ux: string[] = [];
    const issues_arch: string[] = [];
    let approved = true;

    // 1. Wizard Fiscal (Mercado Pago 3.5%)
    if (/calculate|profit|revenue|cobro|pago/i.test(code)) {
        if (!/0\.035|3\.5|comisi[oó]n/i.test(code)) {
            issues_fiscal.push('CRÍTICO: Cálculo de ingresos detectado sin deducir 3.5% de Mercado Pago.');
            approved = false;
        }
    }

    // 2. Vigilante UX (#000000 y 56dp)
    if (/#000000|bg-black/i.test(code)) {
        issues_ux.push('ALTO: Uso de negro puro (#000000) detectado. Genera fatiga visual.');
        approved = false;
    }
    if (/<button/i.test(code) && !/h-14|h-\[56px\]/i.test(code)) {
        issues_ux.push('MEDIO: Botón detectado sin altura mínima de 56dp (h-14).');
        approved = false;
    }

    // 3. Guardián Arquitectura (TTFV steps)
    // Check 1: "Paso X de Y" text
    const stepsMatch = code.match(/Paso.*de\s*(\d+)/i);
    if (stepsMatch && parseInt(stepsMatch[1]) > 3) {
        issues_arch.push(`CRÍTICO: Flujo de onboarding de ${stepsMatch[1]} pasos detectado en UI. Máximo permitido: 3.`);
        approved = false;
    }
    // Check 2: Array length of onboardingFlow
    const flowMatch = code.match(/onboardingFlow\s*=\s*\[([\s\S]*?)\]/);
    if (flowMatch) {
        const items = flowMatch[1].split(',').filter(i => i.trim().length > 0).length;
        if (items > 3) {
            issues_arch.push(`CRÍTICO: Array de onboarding con ${items} pasos. Simplificar a 3 para TTFV < 3 min.`);
            approved = false;
        }
    }

    return {
        approved,
        verdict: approved ? 'approved' : 'rejected',
        message: approved ? 'Validación local exitosa.' : 'Rechazado por protocolos de contingencia locales.',
        agents: {
            wizard_fiscal: { approved: issues_fiscal.length === 0, issues: issues_fiscal },
            vigilante_ux: { approved: issues_ux.length === 0, issues: issues_ux },
            guardian_arquitectura: { approved: issues_arch.length === 0, issues: issues_arch }
        },
        criticalIssues: [...issues_fiscal, ...issues_arch, ...issues_ux.filter(i => i.includes('ALTO'))],
        warnings: [],
        timestamp: new Date().toISOString(),
        director: 'Director de Vuelo (Backup Local)'
    };
}

function displayVerdict(response: SupervisionResponse): void {
    console.log('━'.repeat(80));

    if (response.approved) {
        console.log('✅ CÓDIGO APROBADO');
        console.log(`   ${response.message}`);
    } else {
        console.log('❌ CÓDIGO RECHAZADO');
        console.log(`   ${response.message}`);
    }

    console.log('\n📊 REPORTE DE AGENTES:\n');

    // Wizard Fiscal
    const fiscal = response.agents.wizard_fiscal;
    console.log(`💰 Wizard Fiscal: ${fiscal.approved ? '✅ Aprobado' : '❌ Rechazado'}`);
    if (fiscal.issues.length > 0) {
        fiscal.issues.forEach(issue => console.log(`   ⚠️  ${issue}`));
    }
    if (fiscal.recommendation) {
        console.log(`   💡 ${fiscal.recommendation}`);
    }

    // Vigilante UX
    const ux = response.agents.vigilante_ux;
    console.log(`\n🎨 Vigilante UX: ${ux.approved ? '✅ Aprobado' : '❌ Rechazado'}`);
    if (ux.issues.length > 0) {
        ux.issues.forEach(issue => console.log(`   ⚠️  ${issue}`));
    }

    // Guardián Arquitectura
    const arquitectura = response.agents.guardian_arquitectura;
    console.log(`\n🏗️  Guardián Arquitectura: ${arquitectura.approved ? '✅ Aprobado' : '❌ Rechazado'}`);
    if (arquitectura.issues.length > 0) {
        arquitectura.issues.forEach(issue => console.log(`   ⚠️  ${issue}`));
    }

    // Issues críticos
    if (response.criticalIssues.length > 0) {
        console.log('\n🚨 ISSUES CRÍTICOS (BLOQUEAN DEPLOY):');
        response.criticalIssues.forEach(issue => console.log(`   • ${issue}`));
    }

    // Warnings
    if (response.warnings.length > 0) {
        console.log('\n⚡ ADVERTENCIAS (NO BLOQUEAN):');
        response.warnings.forEach(warning => console.log(`   • ${warning}`));
    }

    console.log('\n━'.repeat(80));
    console.log(`Director: ${response.director}`);
    console.log(`Timestamp: ${response.timestamp}`);
    console.log('━'.repeat(80));
}

async function main() {
    const args = process.argv.slice(2);

    if (args.length === 0) {
        console.error('❌ Error: Debes especificar un archivo');
        console.error('\nUso:');
        console.error('  npx tsx scripts/cursor-antigravity-mcp.ts <archivo>');
        console.error('\nEjemplo:');
        console.error('  npx tsx scripts/cursor-antigravity-mcp.ts src/components/WizardFiscal.tsx');
        process.exit(1);
    }

    const filePath = args[0];

    try {
        const response = await superviseCode(filePath);
        displayVerdict(response);

        // Exit code: 0 si aprobado, 1 si rechazado
        process.exit(response.approved ? 0 : 1);
    } catch (error) {
        console.error('\n❌ ERROR:');
        console.error(error instanceof Error ? error.message : String(error));
        process.exit(1);
    }
}

// Ejecutar si se llama directamente
if (require.main === module) {
    main();
}

export { superviseCode };
export type { SupervisionRequest, SupervisionResponse };
