/**
 * Agente Supervisor de UX/Accesibilidad
 * Valida botones de 48x48dp mínimo, accesibilidad para guerrilla
 * Se comunica con Vigilante UX de Antigravity para combinar fuerzas
 */

import type { ValidationResult } from './architecture-supervisor'
import { getAgentBridge } from '@/lib/antigravity/agent-bridge'

export class UXSupervisor {
  private active = true
  private bridge = getAgentBridge()

  /**
   * Valida código según reglas de UX y accesibilidad
   */
  async validate(
    code: string,
    filePath?: string,
    rules: any[] = []
  ): Promise<ValidationResult> {
    const issues: string[] = []
    const suggestions: string[] = []
    let score = 100

    // 1. Validar tamaño de botones (REGLA #11: mínimo 48x48dp = 12x12 en Tailwind)
    const buttonPatterns = [
      /<button[^>]*>/gi,
      /<Button[^>]*>/g,
      /button.*className/gi,
    ]
    
    const hasButtons = buttonPatterns.some(pattern => pattern.test(code))
    
    if (hasButtons) {
      // Buscar clases de tamaño en Tailwind
      const sizePatterns = [
        /h-\[?\d+\]?/g, // altura
        /w-\[?\d+\]?/g, // ancho
        /px-\[?\d+\]?/g, // padding horizontal
        /py-\[?\d+\]?/g, // padding vertical
      ]
      
      const sizes = sizePatterns.flatMap(pattern => code.match(pattern) || [])
      
      // Verificar si hay botones pequeños
      const smallSizes = sizes.filter(size => {
        const num = parseInt(size.match(/\d+/)?.[0] || '0')
        return num > 0 && num < 12
      })
      
      // También buscar patrones de tamaño pequeño directamente en el código
      const smallPatterns = [
        /h-[1-9]\b|h-10\b|h-11\b/, // h-1 a h-11 (menor a 12)
        /w-[1-9]\b|w-10\b|w-11\b/, // w-1 a w-11
        /px-[1-9]\b|px-10\b|px-11\b/, // padding horizontal pequeño
        /py-[1-9]\b|py-10\b|py-11\b/, // padding vertical pequeño
      ]
      
      const hasSmallPattern = smallPatterns.some(pattern => pattern.test(code))
      
      if (smallSizes.length > 0 || hasSmallPattern) {
        issues.push(`❌ CRÍTICO: Botones con tamaño menor a 48dp (12 en Tailwind) detectados. Botones de acción deben ser mínimo 12x12 (48x48dp) para accesibilidad.`)
        score -= 30
      }
      
      // Verificar botones críticos (generar pago, confirmar)
      const criticalButtons = code.match(/(generar.*pago|confirmar|pagar|enviar)/gi)
      if (criticalButtons) {
        const hasLargeSize = sizes.some(size => {
          const num = parseInt(size.match(/\d+/)?.[0] || '0')
          return num >= 14 // Botones críticos deben ser aún más grandes
        })
        
        if (!hasLargeSize) {
          suggestions.push(`💡 Botones críticos (generar pago, confirmar) deberían ser aún más grandes (14x14 mínimo) para facilitar uso en movimiento.`)
          score -= 10
        }
      }
    }

    // 2. Validar que no se use negro puro (#000000) - REGLA #10
    if (code.includes('#000000') || code.includes('rgb(0,0,0)')) {
      issues.push(`❌ Uso de negro puro (#000000) detectado. Usar grises profundos (#121212) para evitar fatiga visual del usuario estresado.`)
      score -= 20
    }

    // 3. Validar accesibilidad (aria-labels, alt text)
    const hasImages = code.includes('<img') || code.includes('<Image')
    if (hasImages) {
      const hasAlt = code.includes('alt=') || code.includes('alt =')
      if (!hasAlt) {
        suggestions.push(`💡 Imágenes sin atributo 'alt' detectadas. Agregar para accesibilidad.`)
        score -= 5
      }
    }

    const hasInteractive = code.match(/<button|<a|<input/gi)
    if (hasInteractive) {
      const hasAriaLabel = code.includes('aria-label') || code.includes('ariaLabel')
      const hasTextContent = code.match(/>[^<]+</g) // Contenido de texto entre tags
      
      if (!hasAriaLabel && (!hasTextContent || hasTextContent.length < 2)) {
        suggestions.push(`💡 Elementos interactivos sin etiquetas accesibles. Considera agregar aria-label.`)
        score -= 5
      }
    }

    // 4. Validar TTFV < 3 minutos (REGLA #7)
    if (filePath?.includes('onboarding')) {
      const hasConfetti = code.includes('confetti') || code.includes('Confetti')
      const hasSuccessMessage = code.match(/(éxito|success|completado|completo)/gi)
      
      if (!hasConfetti || !hasSuccessMessage) {
        suggestions.push(`💡 Onboarding: Considera agregar confetti y mensaje de éxito en primera victoria (link de pago).`)
        score -= 5
      }
    }

    const result: ValidationResult = {
      approved: issues.length === 0,
      score: Math.max(0, score),
      issues,
      suggestions,
    }

    // Sincronizar con Vigilante UX de Antigravity (en background, no bloquea)
    this.bridge.syncWithAntigravity({
      agentId: 'vigilante_ux',
      validationResult: result,
      code,
      filePath,
      context: {
        hasButtons,
        hasSmallPattern,
        hasImages,
        hasInteractive,
        isOnboarding: filePath?.includes('onboarding'),
      },
    }).catch(error => {
      console.warn('[UXSupervisor] Error sincronizando con Antigravity:', error)
    })

    return result
  }

  isActive(): boolean {
    return this.active
  }
}

