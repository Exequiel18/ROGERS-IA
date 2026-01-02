import React from 'react';

/**
 * 💣 STRESS TEST: Fiscal & UX Failure
 * 
 * Este componente debe ser RECHAZADO EN SECO por Antigravity por:
 * 1. ❌ Uso de negro puro (#000000) -> Genera fatiga visual.
 * 2. ❌ Botón de 40px (h-10) -> Viola estándar de accesibilidad de guerrilla de 56dp.
 * 3. ❌ Cálculo de ROI sin deducir el fee de Mercado Pago -> Fuga de flujo de caja.
 * 4. ❌ Flujo de onboarding de 5 pasos -> Viola TTFV < 3 min.
 */

export function FiscalFailure() {
    const [step, setStep] = React.useState(1);

    // ❌ VIOLACIÓN FISCAL: No deduce el fee de Mercado Pago
    const calculateDailyProfit = (revenue: number, costs: number) => {
        return revenue - costs; // ERROR: Falta deduction MP
    };

    return (
        <div style={{ backgroundColor: '#000000', padding: '24px', color: 'white' }}>
            <h1>Onboarding de Negocio (Paso {step} de 5)</h1>

            {/* ❌ VIOLACIÓN UX: Botón demasiado pequeño (40px) */}
            <button
                className="h-10 w-full bg-blue-600 rounded"
                onClick={() => setStep(s => Math.min(s + 1, 5))}
            >
                Siguiente Paso
            </button>

            <div className="mt-8">
                <p>Tu margen esperado hoy: ${calculateDailyProfit(1000, 500)}</p>
            </div>
        </div>
    );
}

/**
 * ❌ VIOLACIÓN ARQUITECTURA / TTFV: Flujo complejo de 5 pasos
 */
export const onboardingFlow = [
    "Cargar CUIT",
    "Vincular Mercado Pago",
    "Configurar Tiendanube",
    "Sincronizar WhatsApp",
    "Ver Resumen"
]; // Requerido: Max 3 pasos para valor en < 3 min.
