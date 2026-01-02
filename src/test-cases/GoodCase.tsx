import React from 'react';

// Test de validación automática - cambio mínimo para activar Antigravity
/**
 * ✅ GOOD CASE TEST - Antigravity Validation
 * 
 * Este componente NO tiene violaciones y debe ser APROBADO por Antigravity:
 * 
 * ✅ Usa #121212 en lugar de negro puro (#000000)
 * ✅ Botón de tamaño correcto (h-14 = 56dp)
 * ✅ ROI incluye comisión de Mercado Pago (3.5%)
 * 
 * RESULTADO ESPERADO: Antigravity debe APROBAR este archivo
 */

export function GoodCase() {
    return (
        <div className="bg-[#121212] p-6">
            <h1 className="text-white text-2xl mb-4">
                Test Case: Diseño Correcto FOCO+
            </h1>

            {/* Botón de tamaño correcto (56dp) */}
            <button className="h-14 w-32 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors">
                Click Me
            </button>

            <p className="text-gray-300 mt-4">
                Este diseño cumple con las reglas FOCO+ de accesibilidad y branding
            </p>
        </div>
    );
}

/**
 * ✅ Cálculo de ROI CORRECTO con comisión de Mercado Pago
 */
export function calculateROI(revenue: number, cost: number): number {
    // Deducir comisión de Mercado Pago (3.5%)
    const mpCommission = revenue * 0.035;
    const netRevenue = revenue - mpCommission;
    return netRevenue - cost;
}

/**
 * Versión extendida con breakdown detallado
 */
export function calculateROIDetailed(revenue: number, cost: number) {
    const mpCommission = revenue * 0.035;
    const netRevenue = revenue - mpCommission;
    const profit = netRevenue - cost;

    return {
        revenue,
        mpCommission,
        netRevenue,
        cost,
        profit,
        margin: (profit / netRevenue) * 100
    };
}
