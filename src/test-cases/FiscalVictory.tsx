import React from 'react';

/**
 * ✅ FISCAL VICTORY CASE
 * Este componente debe ser APROBADO por Antigravity.
 * Cumple con:
 * 1. Deducción de 3.5% de Mercado Pago.
 * 2. Botón de 56dp (h-14).
 * 3. Color de fondo #121212 (no negro puro).
 * 4. Onboarding simple de 3 pasos.
 */

export function FiscalVictory() {
    const [step, setStep] = React.useState(1);

    // ✅ CUMPLE FISCAL: Deduce 3.5% de MP
    const calculateNetProfit = (revenue: number) => {
        const mpFee = revenue * 0.035;
        return revenue - mpFee;
    };

    return (
        <div style={{ backgroundColor: '#121212', padding: '24px', color: 'white' }}>
            {/* ✅ CUMPLE UX: Gris profundo #121212 */}
            <h1>Onboarding de Negocio (Paso {step} de 3)</h1>

            {/* ✅ CUMPLE UX: Botón de h-14 (56dp) */}
            <button
                className="h-14 w-full bg-blue-600 rounded"
                onClick={() => setStep(s => Math.min(s + 1, 3))}
            >
                Siguiente Paso
            </button>

            <div className="mt-8">
                <p>Tu neto real hoy: ${calculateNetProfit(1000)}</p>
            </div>
        </div>
    );
}

// ✅ CUMPLE ARQUITECTURA: Max 3 steps
export const onboardingFlow = [
    "Cargar CUIT",
    "Vincular Mercado Pago",
    "Ver Resumen"
];
