/**
 * Outcome-Based Pricing - Service-as-a-Software
 * Cobro por Unidades de Valor (outcome-based pricing)
 * Cliente paga por cada turno confirmado o seña cobrada
 */

export interface ValueUnit {
  id: string
  clientId: string
  type: 'turno_confirmado' | 'seña_cobrada' | 'lead_calificado'
  amount: number // ARS
  status: 'pending' | 'confirmed' | 'paid' | 'cancelled'
  createdAt: Date
  paidAt?: Date
  paymentLinkId?: string
  metadata?: Record<string, any>
}

export interface PricingTier {
  name: string
  pricePerUnit: number // ARS por Unidad de Valor
  minUnits: number
  maxUnits?: number
  discount?: number // % de descuento por volumen
}

/**
 * Tiers de precios por Unidades de Valor
 */
export const PRICING_TIERS: PricingTier[] = [
  {
    name: 'Starter',
    pricePerUnit: 5000, // ARS por turno/seña
    minUnits: 1,
    maxUnits: 10,
  },
  {
    name: 'Growth',
    pricePerUnit: 4500,
    minUnits: 11,
    maxUnits: 50,
    discount: 10,
  },
  {
    name: 'Scale',
    pricePerUnit: 4000,
    minUnits: 51,
    maxUnits: 200,
    discount: 20,
  },
  {
    name: 'Enterprise',
    pricePerUnit: 3500,
    minUnits: 201,
    discount: 30,
  },
]

/**
 * Calcula precio basado en Unidades de Valor
 */
export function calculateOutcomeBasedPrice(
  units: ValueUnit[]
): {
  totalAmount: number
  tier: PricingTier
  discount: number
  finalAmount: number
} {
  const unitCount = units.filter((u) => u.status === 'paid').length

  // Determinar tier
  const tier =
    PRICING_TIERS.find(
      (t) =>
        unitCount >= t.minUnits &&
        (!t.maxUnits || unitCount <= t.maxUnits)
    ) || PRICING_TIERS[0]

  // Calcular total
  const totalAmount = unitCount * tier.pricePerUnit

  // Aplicar descuento
  const discount = tier.discount || 0
  const discountAmount = totalAmount * (discount / 100)
  const finalAmount = totalAmount - discountAmount

  return {
    totalAmount,
    tier,
    discount,
    finalAmount: Math.round(finalAmount),
  }
}

/**
 * Crea Unidad de Valor
 */
export function createValueUnit(
  clientId: string,
  type: 'turno_confirmado' | 'seña_cobrada' | 'lead_calificado',
  amount: number
): ValueUnit {
  return {
    id: `unit-${Date.now()}`,
    clientId,
    type,
    amount,
    status: 'pending',
    createdAt: new Date(),
  }
}

/**
 * Confirma Unidad de Valor (cuando se cobra)
 */
export function confirmValueUnit(
  unitId: string,
  paymentLinkId: string
): ValueUnit {
  // En producción, esto actualizaría la base de datos
  return {
    id: unitId,
    clientId: 'client-1',
    type: 'seña_cobrada',
    amount: 5000,
    status: 'paid',
    createdAt: new Date(),
    paidAt: new Date(),
    paymentLinkId,
  }
}

/**
 * Genera factura basada en Unidades de Valor
 */
export function generateInvoiceFromValueUnits(
  units: ValueUnit[],
  period: { start: Date; end: Date }
): {
  invoiceId: string
  period: { start: Date; end: Date }
  units: ValueUnit[]
  pricing: ReturnType<typeof calculateOutcomeBasedPrice>
  invoiceDate: Date
} {
  const pricing = calculateOutcomeBasedPrice(units)

  return {
    invoiceId: `invoice-${Date.now()}`,
    period,
    units: units.filter((u) => u.status === 'paid'),
    pricing,
    invoiceDate: new Date(),
  }
}

/**
 * Compara modelo tradicional vs outcome-based
 */
export function comparePricingModels(
  monthlyUnits: number,
  traditionalMonthlyFee: number = 50000
): {
  traditional: number
  outcomeBased: number
  savings: number
  recommendation: string
} {
  const outcomeBasedPrice = calculateOutcomeBasedPrice(
    Array.from({ length: monthlyUnits }, (_, i) =>
      createValueUnit('client-1', 'seña_cobrada', 5000)
    )
  )

  const traditional = traditionalMonthlyFee
  const outcomeBased = outcomeBasedPrice.finalAmount
  const savings = traditional - outcomeBased

  return {
    traditional,
    outcomeBased,
    savings,
    recommendation:
      savings > 0
        ? `Outcome-based pricing ahorra ${savings} ARS/mes (${Math.round((savings / traditional) * 100)}%)`
        : `Outcome-based pricing cuesta ${Math.abs(savings)} ARS más, pero solo pagas por resultados`,
  }
}














