#!/usr/bin/env node
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.join(process.cwd(), '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Error: Faltan credenciales');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);
const SYSTEM_USER_ID = '00000000-0000-0000-0000-000000000001'; // Created in Supabase

const rules = [
    { tipo: 'politica', categoria: 'fiscal_proteccion_margen', contenido: 'REGLA CRÍTICA: Protección de Margen (ROI Local)\n\nAgente: Wizard Fiscal\nComisión MP: 3.5% obligatoria\n\nEjemplo: const comisionMP = monto * 0.035; const neto = monto - comisionMP;', tags: ['antigravity', 'fiscal', 'mercadopago'], metadata: { antigravity_rule: true, agente: 'wizard_fiscal', severidad: 'critica', bloquea_deploy: true } },
    { tipo: 'politica', categoria: 'ux_higiene_visual', contenido: 'REGLA CRÍTICA: No Negro Puro\n\nAgente: Vigilante UX\nProhibido: #000000\nUsar: #121212', tags: ['antigravity', 'ux', 'colores'], metadata: { antigravity_rule: true, agente: 'vigilante_ux', severidad: 'critica', bloquea_deploy: true } },
    { tipo: 'politica', categoria: 'ux_botones_56dp', contenido: 'REGLA ALTA: Botones 56dp mínimo\n\nAgente: Vigilante UX\nTailwind: h-14 w-full', tags: ['antigravity', 'ux', 'botones'], metadata: { antigravity_rule: true, agente: 'vigilante_ux', severidad: 'alta', bloquea_deploy: false } },
    { tipo: 'politica', categoria: 'arquitectura_bmad', contenido: 'REGLA CRÍTICA: Límite 500 líneas\n\nAgente: Guardián Arquitectura\nMáx componentes: 300\nMáx utils: 400\nMáx APIs: 500', tags: ['antigravity', 'arquitectura', 'bmad'], metadata: { antigravity_rule: true, agente: 'guardian_arquitectura', severidad: 'critica', bloquea_deploy: true } },
    { tipo: 'politica', categoria: 'ux_ttfv', contenido: 'REGLA ALTA: TTFV < 3 minutos\n\nAgente: Vigilante UX\nFormularios: máx 5 campos\nWizard: máx 3 pasos', tags: ['antigravity', 'ux', 'ttfv'], metadata: { antigravity_rule: true, agente: 'vigilante_ux', severidad: 'alta', bloquea_deploy: false } },
    { tipo: 'politica', categoria: 'arquitectura_estructura', contenido: 'REGLA MEDIA: Estructura /src\n\nAgente: Guardián Arquitectura\nTodo en: /src/app, /src/components, /src/lib', tags: ['antigravity', 'arquitectura', 'estructura'], metadata: { antigravity_rule: true, agente: 'guardian_arquitectura', severidad: 'media', bloquea_deploy: false } },
    { tipo: 'politica', categoria: 'fiscal_compliance', contenido: 'REGLA CRÍTICA: Compliance Argentina\n\nAgente: Wizard Fiscal\nCUIT, AFIP, ARCA, DFE validados', tags: ['antigravity', 'fiscal', 'afip', 'compliance'], metadata: { antigravity_rule: true, agente: 'wizard_fiscal', severidad: 'critica', bloquea_deploy: true } }
];

async function loadRules() {
    console.log('\n🚀 CARGANDO 7 REGLAS ANTIGRAVITY\n' + '═'.repeat(60));
    console.log(`\nSystem User: ${SYSTEM_USER_ID}`);
    console.log(`Supabase: ${supabaseUrl}\n`);

    let ok = 0, fail = 0;

    for (const [i, r] of rules.entries()) {
        console.log(`[${i + 1}/7] ${r.categoria}`);
        try {
            const { error } = await supabase.from('knowledge_base').insert({
                user_id: SYSTEM_USER_ID,
                tipo: r.tipo,
                categoria: r.categoria,
                contenido: r.contenido,
                tags: r.tags,
                metadata: r.metadata,
                activo: true
            });
            if (error) { console.error(`   ❌ ${error.message}`); fail++; }
            else { console.log(`   ✅ ${r.metadata.agente} - ${r.metadata.severidad}`); ok++; }
        } catch (e) { console.error(`   ❌ ${e}`); fail++; }
    }

    console.log('\n' + '═'.repeat(60));
    console.log(`\n📊 ${ok}/7 exitosas, ${fail}/7 fallidas`);
    if (ok === 7) {
        console.log('\n🎉 ¡MISIÓN CUMPLIDA! Mapas de radar cargados.');
        console.log('\n📡 SIGUIENTE:');
        console.log('   1. Importar: docs/n8n-workflows/antigravity-supervisor-enhanced.json');
        console.log('   2. Probar: npx tsx scripts/cursor-antigravity-mcp.ts <archivo>\n');
    }
    process.exit(fail > 0 ? 1 : 0);
}

loadRules();
