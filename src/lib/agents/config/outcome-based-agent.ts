/**
 * Agente de Monetización (Outcome-Based)
 * Cobra por Unidades de Valor, no por asientos
 * Alinea costo con resultados reales del cliente
 */

import {
  createValueUnit,
  calculateOutcomeBasedPrice,
  generateInvoiceFromValueUnits,
  comparePricingModels,
} from '@/lib/valor/outcome-based-pricing'
import { createClient } from '@/lib/supabase/server'
import type { AgentTask, AgentResult } from '../types'

export interface OutcomeBasedConfig {
  defaultPricePerUnit: number // Default: 5000 ARS
  enableVolumeDiscounts: boolean // Default: true
}

const DEFAULT_CONFIG: Required<OutcomeBasedConfig> = {
  defaultPricePerUnit: 5000,
  enableVolumeDiscounts: true,
}

/**
 * Agente de Monetización - Outcome-Based
 */
export class OutcomeBasedAgent {
  private config: Required<OutcomeBasedConfig>

  constructor(config: OutcomeBasedConfig = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config }
  }

  /**
   * Crea Unidad de Valor y la registra
   */
  async createValueUnit(
    userId: string,
    clientId: string,
    type: 'turno_confirmado' | 'seña_cobrada' | 'lead_calificado',
    amount: number
  ): Promise<{
    unitId: string
    status: 'pending' | 'confirmed' | 'paid' | 'cancelled'
  }> {
    const unit = createValueUnit(clientId, type, amount)

    // Registrar en base de datos
    const supabase = await createClient()

    // Registrar en valor_tracking
    const { data, error } = await supabase.from('valor_tracking').insert({
      user_id: userId,
      client_id: clientId,
      tipo: type === 'seña_cobrada' ? 'seña' : type === 'turno_confirmado' ? 'turno_confirmado' : 'venta_completa',
      monto: amount,
      moneda: 'ARS',
      estado: 'pendiente',
      metadata: {
        unit_id: unit.id,
        created_by: 'outcome-based-agent',
      },
    })

    if (error) {
      throw new Error(`Error registrando Unidad de Valor: ${error.message}`)
    }

    return {
      unitId: unit.id,
      status: unit.status,
    }
  }

  /**
   * Calcula pricing basado en Unidades de Valor
   */
  async calculatePricing(
    userId: string,
    period: { start: Date; end: Date }
  ): Promise<{
    pricing: ReturnType<typeof calculateOutcomeBasedPrice>
    units: Array<{
      id: string
      type: string
      amount: number
      status: string
    }>
  }> {
    const supabase = await createClient()

    // Obtener Unidades de Valor del período
    const { data: units } = await supabase
      .from('valor_tracking')
      .select('*')
      .eq('user_id', userId)
      .gte('created_at', period.start.toISOString())
      .lte('created_at', period.end.toISOString())

    if (!units || units.length === 0) {
      return {
        pricing: {
          totalAmount: 0,
          tier: {
            name: 'Starter',
            pricePerUnit: this.config.defaultPricePerUnit,
            minUnits: 1,
            maxUnits: 10,
          },
          discount: 0,
          finalAmount: 0,
        },
        units: [],
      }
    }

    // Convertir a formato ValueUnit
    const valueUnits = units.map((u) => ({
      id: u.id,
      clientId: u.client_id || '',
      type: u.tipo as 'turno_confirmado' | 'seña_cobrada' | 'lead_calificado',
      amount: Number(u.monto),
      status: u.estado as 'pending' | 'confirmed' | 'paid' | 'cancelled',
      createdAt: new Date(u.created_at),
      paidAt: u.updated_at ? new Date(u.updated_at) : undefined,
      paymentLinkId: u.mercado_pago_payment_id,
      metadata: u.metadata || {},
    }))

    // Calcular pricing
    const pricing = calculateOutcomeBasedPrice(valueUnits)

    return {
      pricing,
      units: units.map((u) => ({
        id: u.id,
        type: u.tipo,
        amount: Number(u.monto),
        status: u.estado,
      })),
    }
  }

  /**
   * Genera factura basada en Unidades de Valor
   */
  async generateInvoice(
    userId: string,
    period: { start: Date; end: Date }
  ): Promise<{
    invoiceId: string
    period: { start: Date; end: Date }
    pricing: ReturnType<typeof calculateOutcomeBasedPrice>
    invoiceDate: Date
  }> {
    const { pricing, units } = await this.calculatePricing(userId, period)

    // Convertir units a formato ValueUnit para invoice
    const valueUnits = units.map((u) => ({
      id: u.id,
      clientId: userId, // Simplificado
      type: u.type as 'turno_confirmado' | 'seña_cobrada' | 'lead_calificado',
      amount: u.amount,
      status: u.status as 'pending' | 'confirmed' | 'paid' | 'cancelled',
      createdAt: period.start,
    }))

    const invoice = generateInvoiceFromValueUnits(valueUnits, period)

    // Registrar factura en base de datos (si hay tabla de facturas)
    // Por ahora, solo retornamos la estructura

    return {
      invoiceId: invoice.invoiceId,
      period: invoice.period,
      pricing,
      invoiceDate: invoice.invoiceDate,
    }
  }

  /**
   * Compara modelo tradicional vs outcome-based
   */
  compareModels(monthlyUnits: number, traditionalMonthlyFee: number = 50000): ReturnType<typeof comparePricingModels> {
    return comparePricingModels(monthlyUnits, traditionalMonthlyFee)
  }

  /**
   * Ejecuta tarea del Agente de Monetización
   */
  async executeTask(task: AgentTask): Promise<AgentResult> {
    const { action, userId, clientId, type, amount, period, monthlyUnits, traditionalFee } = task.metadata as any

    try {
      switch (action) {
        case 'create-value-unit':
          if (!userId || !clientId || !type || !amount) {
            throw new Error('userId, clientId, type y amount requeridos')
          }

          const unit = await this.createValueUnit(userId, clientId, type, amount)

          return {
            taskId: task.id,
            agentRole: 'treasurer',
            status: 'completed',
            output: unit,
            bmadCompliant: true,
          }

        case 'calculate-pricing':
          if (!userId || !period) {
            throw new Error('userId y period requeridos')
          }

          const pricing = await this.calculatePricing(userId, period)

          return {
            taskId: task.id,
            agentRole: 'treasurer',
            status: 'completed',
            output: pricing,
            bmadCompliant: true,
          }

        case 'generate-invoice':
          if (!userId || !period) {
            throw new Error('userId y period requeridos')
          }

          const invoice = await this.generateInvoice(userId, period)

          return {
            taskId: task.id,
            agentRole: 'treasurer',
            status: 'completed',
            output: invoice,
            bmadCompliant: true,
          }

        case 'compare-models':
          if (monthlyUnits === undefined) {
            throw new Error('monthlyUnits requerido')
          }

          const comparison = this.compareModels(monthlyUnits, traditionalFee)

          return {
            taskId: task.id,
            agentRole: 'treasurer',
            status: 'completed',
            output: comparison,
            bmadCompliant: true,
          }

        default:
          throw new Error(`Acción no reconocida: ${action}`)
      }
    } catch (error: any) {
      return {
        taskId: task.id,
        agentRole: 'treasurer',
        status: 'error',
        error: error.message,
        bmadCompliant: false,
      }
    }
  }
}

/**
 * Instancia singleton del Agente de Monetización
 */
let outcomeBasedAgentInstance: OutcomeBasedAgent | null = null

export function getOutcomeBasedAgent(config?: OutcomeBasedConfig): OutcomeBasedAgent {
  if (!outcomeBasedAgentInstance) {
    outcomeBasedAgentInstance = new OutcomeBasedAgent(config)
  }
  return outcomeBasedAgentInstance
}













