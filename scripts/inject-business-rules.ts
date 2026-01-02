import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseKey) {
    console.error('❌ ERROR: Falta SUPABASE_SERVICE_ROLE_KEY o NEXT_PUBLIC_SUPABASE_ANON_KEY en .env.local');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const businessRules = [
    {
        contenido: "REGLA CRÍTICA / PROTECCIÓN DE MARGEN: Toda lógica de cálculo de rentabilidad (ROI) o cobro debe deducir automáticamente la comisión de Mercado Pago (3.5%) y prever retenciones de AFIP/ARCA antes de mostrar el neto.",
        metadata: {
            agente: "wizard_fiscal",
            severidad: "critica",
            bloquea_deploy: true,
            antigravity_rule: true
        },
        tipo: "politica",
        categoria: "fiscal_proteccion_margen",
        tags: ["antigravity", "fiscal", "mercadopago"],
        user_id: "00000000-0000-0000-0000-000000000001",
        activo: true
    },
    {
        contenido: "REGLA UX / ACCESIBILIDAD DE GUERRILLA: Los botones deben tener una altura mínima de 56dp (h-14 en Tailwind) para asegurar operatividad con una sola mano en entornos de calle/mostrador.",
        metadata: {
            agente: "vigilante_ux",
            severidad: "alta",
            bloquea_deploy: true,
            antigravity_rule: true
        },
        tipo: "politica",
        categoria: "ux_accesibilidad",
        tags: ["antigravity", "ux", "accesibilidad"],
        user_id: "00000000-0000-0000-0000-000000000001",
        activo: true
    },
    {
        contenido: "REGLA UX / HIGIENE VISUAL ANTI-FATIGA: Prohibido el uso de negro puro (#000000). Usar grises profundos (ej. #121212) para reducir la fatiga visual del comerciante en sesiones largas.",
        metadata: {
            agente: "vigilante_ux",
            severidad: "alta",
            bloquea_deploy: true,
            antigravity_rule: true
        },
        tipo: "politica",
        categoria: "ux_branding",
        tags: ["antigravity", "ux", "higiene_visual"],
        user_id: "00000000-0000-0000-0000-000000000001",
        activo: true
    },
    {
        contenido: "REGLA FISCAL / MOMENTO AHA: Priorizar flujos que otorguen el badge de 'Maestro Fiscal' simplificando el cumplimiento de Monotributo y exportación de servicios.",
        metadata: {
            agente: "wizard_fiscal",
            severidad: "media",
            bloquea_deploy: false,
            antigravity_rule: true
        },
        tipo: "politica",
        categoria: "fiscal_gamificacion",
        tags: ["antigravity", "fiscal", "retencion"],
        user_id: "00000000-0000-0000-0000-000000000001",
        activo: true
    },
    {
        contenido: "REGLA ARQUITECTURA / FILTRO TTFV (Time To First Value): Ningún flujo de configuración u onboarding debe exceder los 3 pasos. La activación debe ocurrir en menos de 3 minutos.",
        metadata: {
            agente: "guardian_arquitectura",
            severidad: "critica",
            bloquea_deploy: true,
            antigravity_rule: true
        },
        tipo: "politica",
        categoria: "arquitectura_crecimiento",
        tags: ["antigravity", "arquitectura", "performance"],
        user_id: "00000000-0000-0000-0000-000000000001",
        activo: true
    }
];

async function injectBusinessRules() {
    console.log('🚀 Inyectando reglas revisadas de orientación financiera en Supabase...');

    for (const rule of businessRules) {
        const { data, error } = await supabase
            .from('knowledge_base')
            .insert([rule]);

        if (error) {
            console.error(`❌ Error inyectando regla [${rule.metadata.agente}]:`, error);
        } else {
            console.log(`✅ Regla inyectada exitosamente: [${rule.metadata.agente}]`);
        }
    }
    console.log('🎯 Proceso de inyección finalizado.');
}

injectBusinessRules().catch(console.error);
