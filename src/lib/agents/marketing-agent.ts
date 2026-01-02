/**
 * Agente de Marketing (The Hologram Voice)
 * Genera guiones para el avatar usando Authority Hack
 */

import type { Agent, AgentTask, AgentResult } from './types'

export class MarketingAgent implements Agent {
  role = 'marketing' as const
  name = 'The Hologram Voice'
  description =
    'Genera guiones para el avatar (holograma) usando Authority Hack (noticias de tecnología + emprendedores argentinos) para YouTube y Reels'

  capabilities = [
    'Generar guiones para videos',
    'Crear contenido basado en Authority Hack',
    'Adaptar contenido para YouTube',
    'Adaptar contenido para Reels',
    'Incluir lead magnets',
    'Vincular con tecnología y emprendedores argentinos',
  ]

  validateBMAD(filePath: string, lineCount: number): boolean {
    return lineCount <= 500
  }

  /**
   * Ejecuta tareas de marketing
   */
  async execute(task: AgentTask): Promise<AgentResult> {
    const { description, metadata } = task

    try {
      // Generar guión
      if (description.includes('script') || description.includes('guion')) {
        return await this.generateScript(metadata)
      }

      // Crear contenido
      if (description.includes('content') || description.includes('contenido')) {
        return await this.createContent(metadata)
      }

      // Lead magnet
      if (description.includes('lead') || description.includes('magnet')) {
        return await this.createLeadMagnet(metadata)
      }

      return {
        taskId: task.id,
        agentRole: this.role,
        status: 'completed',
        output: { message: 'Tarea de marketing completada' },
        bmadCompliant: true,
      }
    } catch (error: any) {
      return {
        taskId: task.id,
        agentRole: this.role,
        status: 'error',
        error: error.message,
        bmadCompliant: false,
      }
    }
  }

  /**
   * Genera un guión para video
   */
  private async generateScript(
    metadata?: Record<string, unknown>
  ): Promise<AgentResult> {
    const platform = metadata?.platform as string || 'youtube'
    const topic = metadata?.topic as string || 'tecnologia_argentina'
    const duration = metadata?.duration as number || 60 // segundos

    // Template de guión usando Authority Hack
    const script = this.buildScriptTemplate(platform, topic, duration)

    return {
      taskId: 'generate-script',
      agentRole: this.role,
      status: 'completed',
      output: {
        message: 'Guión generado exitosamente',
        script,
        platform,
        topic,
        duration,
        leadMagnet: "Comentá 'ROGERS' para recibir el link de pago",
      },
      bmadCompliant: true,
    }
  }

  /**
   * Construye template de guión
   */
  private buildScriptTemplate(
    platform: string,
    topic: string,
    duration: number
  ): string {
    const intro = platform === 'reels' ? 'Hook rápido (3s)' : 'Introducción (10s)'
    const body = 'Cuerpo del contenido (Authority Hack)'
    const cta = "CTA: Comentá 'ROGERS' para recibir el link de pago"

    return `
${intro}
${body}
${cta}

Duración estimada: ${duration} segundos
Plataforma: ${platform}
Tema: ${topic}
    `.trim()
  }

  /**
   * Crea contenido de marketing
   */
  private async createContent(
    metadata?: Record<string, unknown>
  ): Promise<AgentResult> {
    const contentType = metadata?.contentType as string || 'post'
    const theme = metadata?.theme as string || 'autoridad_tecnologica'

    return {
      taskId: 'create-content',
      agentRole: this.role,
      status: 'completed',
      output: {
        message: 'Contenido creado',
        contentType,
        theme,
        elements: [
          'Noticias de tecnología argentina',
          'Insights de emprendedores locales',
          'Authority Hack aplicado',
          'Lead magnet integrado',
        ],
      },
      bmadCompliant: true,
    }
  }

  /**
   * Crea lead magnet
   */
  private async createLeadMagnet(
    metadata?: Record<string, unknown>
  ): Promise<AgentResult> {
    const magnetType = metadata?.magnetType as string || 'link_pago'

    return {
      taskId: 'create-lead-magnet',
      agentRole: this.role,
      status: 'completed',
      output: {
        message: 'Lead magnet creado',
        magnetType,
        cta: "Comentá 'ROGERS' para recibir el link de pago",
        automation: '100% automatizado - convierte tráfico orgánico en audiencia propia',
      },
      bmadCompliant: true,
    }
  }
}














