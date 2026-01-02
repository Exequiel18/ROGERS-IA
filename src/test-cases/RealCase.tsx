import React from 'react';

// Test de validación automática - cambio mínimo para activar Antigravity
/**
 * 🚨 REAL CASE TEST - Antigravity Validation
 * 
 * Este componente tiene MÚLTIPLES VIOLACIONES intencionadas para probar Antigravity:
 * 
 * ❌ Violation 1: Uso de negro puro (#000000) - bg-black
 * ❌ Violation 2: Botón menor a 56dp (h-10 = 40px, requerido h-14 = 56px)
 * ❌ Violation 3: ROI sin deducir comisión de Mercado Pago (3.5%)
 * 
 * RESULTADO ESPERADO: Antigravity debe RECHAZAR este archivo
 */

export function RealCase() {
    return (
        <div className="bg-black p-6">
            <h1 className="text-white text-2xl mb-4">
                Test Case: Violaciones Múltiples
            </h1>

            {/* Botón demasiado pequeño (<56dp) */}
            <button className="h-10 w-32 bg-blue-500 text-white rounded">
                Click Me
            </button>

            <p className="text-gray-300 mt-4">
                Este diseño viola las reglas FOCO+ de accesibilidad y branding
            </p>
        </div>
    );
}

/**
 * ❌ Violation 3: Cálculo de ROI sin comisión de Mercado Pago
 * 
 * Correcto sería:
 * const mpCommission = revenue * 0.035;
 * return revenue - mpCommission - cost;
 */
export function calculateROI(revenue: number, cost: number): number {
    // FALTA: Deducir comisión de Mercado Pago (3.5%)
    return revenue - cost;
}

/**
 * Versión CORRECTA (para referencia):
 */
export function calculateROICorrect(revenue: number, cost: number): number {
    const mpCommission = revenue * 0.035;
    const netRevenue = revenue - mpCommission;
    return netRevenue - cost;
}
