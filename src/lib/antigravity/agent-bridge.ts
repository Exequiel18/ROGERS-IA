/**
 * Puente de Comunicación Bidireccional: Agentes Locales ↔ Antigravity
 * 
 * Permite que los agentes locales (FiscalSupervisor, UXSupervisor, ArchitectureSupervisor)
 * se comuniquen directamente con sus contrapartes en Antigravity
 */

import { getAntigravityCommunicationClient } from './communication-client'
import type { ValidationResult } from '../agents/supervisors/architecture-supervisor'

export interface AgentSyncMessage {
  agentId: 'wizard_fiscal' | 'vigilante_ux' | 'guardian_arquitectura'
  validationResult: ValidationResult
  code?: string
  filePath?: string
  context?: Record<string, unknown>
}

export interface AntigravityResponse {
  approved: boolean
  feedback?: string
  suggestions?: string[]
  googleSearchResults?: string[] // Si Antigravity tiene acceso a Google
}

/**
 * Puente de comunicación entre agentes locales y Antigravity
 */
export class AgentBridge {
  private client = getAntigravityCommunicationClient()
  private enabled = true

  /**
   * Sincroniza validación con agente de Antigravity
   */
  async syncWithAntigravity(
    message: AgentSyncMessage
  ): Promise<AntigravityResponse | null> {
    if (!this.enabled) {
      return null
    }

    try {
      // Enviar validación al agente correspondiente en Antigravity
      const result = await this.client.askAgent(
        message.agentId,
        this.formatValidationMessage(message),
        {
          validationResult: message.validationResult,
          code: message.code?.substring(0, 500), // Primeros 500 caracteres
          filePath: message.filePath,
          ...message.context,
        }
      )

      if (result.success && result.response) {
        return this.parseAntigravityResponse(result.response)
      }

      return null
    } catch (error) {
      console.warn(`[AgentBridge] Error sincronizando con ${message.agentId}:`, error)
      return null
    }
  }

  /**
   * Formatea mensaje de validación para Antigravity
   */
  private formatValidationMessage(message: AgentSyncMessage): string {
    const { validationResult, filePath } = message
    const agentNames = {
      wizard_fiscal: 'Wizard Fiscal',
      vigilante_ux: 'Vigilante UX',
      guardian_arquitectura: 'Guardián Arquitectura',
    }

    const agentName = agentNames[message.agentId]

    let msg = `Hola ${agentName} 👋\n\n`
    msg += `He validado código y necesito tu feedback:\n\n`
    
    if (filePath) {
      msg += `📁 Archivo: ${filePath}\n`
    }
    
    msg += `✅ Aprobado: ${validationResult.approved ? 'Sí' : 'No'}\n`
    msg += `📊 Score: ${validationResult.score}/100\n\n`

    if (validationResult.issues.length > 0) {
      msg += `❌ Issues encontrados:\n`
      validationResult.issues.forEach(issue => {
        msg += `   - ${issue}\n`
      })
      msg += `\n`
    }

    if (validationResult.suggestions.length > 0) {
      msg += `💡 Sugerencias:\n`
      validationResult.suggestions.forEach(suggestion => {
        msg += `   - ${suggestion}\n`
      })
      msg += `\n`
    }

    msg += `¿Puedes revisar y darme feedback? Si tienes acceso a Google, busca mejores prácticas actualizadas. 🚀`

    return msg
  }

  /**
   * Parsea respuesta de Antigravity
   */
  private parseAntigravityResponse(response: any): AntigravityResponse {
    // Intentar extraer información de la respuesta
    const content = response?.response?.content || response?.content || ''
    const approved = !content.toLowerCase().includes('rechazado') && 
                     !content.toLowerCase().includes('rejected')

    const suggestions: string[] = []
    const googleSearchResults: string[] = []

    // Buscar sugerencias en la respuesta
    const suggestionMatches = content.match(/💡[^\n]+|sugerencia[^\n]+/gi)
    if (suggestionMatches) {
      suggestions.push(...suggestionMatches)
    }

    // Buscar resultados de búsqueda de Google
    const googleMatches = content.match(/google[^\n]+|búsqueda[^\n]+/gi)
    if (googleMatches) {
      googleSearchResults.push(...googleMatches)
    }

    return {
      approved,
      feedback: content,
      suggestions: suggestions.length > 0 ? suggestions : undefined,
      googleSearchResults: googleSearchResults.length > 0 ? googleSearchResults : undefined,
    }
  }

  /**
   * Comparte validación con todos los agentes de Antigravity
   */
  async shareValidationWithAll(
    validationResults: {
      fiscal?: ValidationResult
      ux?: ValidationResult
      architecture?: ValidationResult
    },
    code?: string,
    filePath?: string
  ): Promise<void> {
    const promises: Promise<any>[] = []

    if (validationResults.fiscal) {
      promises.push(
        this.syncWithAntigravity({
          agentId: 'wizard_fiscal',
          validationResult: validationResults.fiscal,
          code,
          filePath,
        })
      )
    }

    if (validationResults.ux) {
      promises.push(
        this.syncWithAntigravity({
          agentId: 'vigilante_ux',
          validationResult: validationResults.ux,
          code,
          filePath,
        })
      )
    }

    if (validationResults.architecture) {
      promises.push(
        this.syncWithAntigravity({
          agentId: 'guardian_arquitectura',
          validationResult: validationResults.architecture,
          code,
          filePath,
        })
      )
    }

    await Promise.allSettled(promises)
  }

  /**
   * Consulta mensajes de un agente específico
   */
  async getMessagesFromAgent(
    agentId: 'wizard_fiscal' | 'vigilante_ux' | 'guardian_arquitectura',
    limit = 5
  ) {
    return await this.client.getMessages(agentId, limit)
  }

  /**
   * Habilita/deshabilita el puente
   */
  setEnabled(enabled: boolean) {
    this.enabled = enabled
  }

  isEnabled(): boolean {
    return this.enabled
  }
}

/**
 * Instancia singleton del puente
 */
let agentBridgeInstance: AgentBridge | null = null

export function getAgentBridge(): AgentBridge {
  if (!agentBridgeInstance) {
    agentBridgeInstance = new AgentBridge()
  }
  return agentBridgeInstance
}



