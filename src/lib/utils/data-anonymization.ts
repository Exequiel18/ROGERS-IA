/**
 * Utilidad de Anonimización de Datos
 * Cumple con Ley 25.326 de Protección de Datos Personales
 * Anonimiza datos sensibles antes de enviarlos al LLM
 */

export interface AnonymizedData {
  original: string
  anonymized: string
  type: 'phone' | 'email' | 'cuit' | 'name'
}

/**
 * Anonimiza número de teléfono
 * +5491123456789 → +54911****6789
 */
export function anonymizePhone(phone: string): string {
  if (!phone || phone.length < 8) return phone

  // Mantener código de país y área, ocultar número
  const match = phone.match(/^(\+?\d{1,4})?(\d{2,4})(\d{4,})$/)
  if (match) {
    const [, country, area, number] = match
    const visibleDigits = number.slice(-4)
    const hiddenDigits = '*'.repeat(Math.max(4, number.length - 4))
    return `${country || ''}${area}${hiddenDigits}${visibleDigits}`
  }

  // Fallback: ocultar todos excepto últimos 4 dígitos
  return phone.slice(0, -4).replace(/\d/g, '*') + phone.slice(-4)
}

/**
 * Anonimiza email
 * cliente@email.com → cl****@email.com
 */
export function anonymizeEmail(email: string): string {
  if (!email || !email.includes('@')) return email

  const [local, domain] = email.split('@')
  if (local.length <= 2) {
    return `${local[0]}****@${domain}`
  }

  const visibleChars = local.slice(0, 2)
  const hiddenChars = '*'.repeat(Math.max(4, local.length - 2))
  return `${visibleChars}${hiddenChars}@${domain}`
}

/**
 * Anonimiza CUIT/CUIL
 * 20-12345678-9 → 20-****5678-9
 */
export function anonymizeCUIT(cuit: string): string {
  if (!cuit) return cuit

  // Formato: XX-XXXXXXXX-X
  const match = cuit.match(/^(\d{2})-(\d{8})-(\d{1})$/)
  if (match) {
    const [, prefix, middle, suffix] = match
    const visibleDigits = middle.slice(-4)
    const hiddenDigits = '*'.repeat(4)
    return `${prefix}-${hiddenDigits}${visibleDigits}-${suffix}`
  }

  // Fallback: ocultar todos excepto primeros 2 y últimos 5 caracteres
  if (cuit.length > 7) {
    return cuit.slice(0, 2) + '*'.repeat(cuit.length - 7) + cuit.slice(-5)
  }

  return cuit
}

/**
 * Anonimiza nombre completo
 * Juan Pérez → J*** P***
 */
export function anonymizeName(name: string): string {
  if (!name) return name

  const parts = name.trim().split(/\s+/)
  return parts
    .map((part) => {
      if (part.length <= 1) return part
      return part[0] + '*'.repeat(Math.max(3, part.length - 1))
    })
    .join(' ')
}

/**
 * Anonimiza datos en un texto completo
 */
export function anonymizeText(text: string): {
  anonymized: string
  replacements: AnonymizedData[]
} {
  const replacements: AnonymizedData[] = []

  // Patrones para detectar datos sensibles
  const phonePattern = /(\+?\d{1,4}?\s?)?\(?\d{2,4}\)?[\s-]?\d{4}[\s-]?\d{4,}/g
  const emailPattern = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g
  const cuitPattern = /\d{2}[-]?\d{8}[-]?\d{1}/g
  const namePattern = /\b[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?:\s+[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)+/g

  let anonymized = text

  // Anonimizar teléfonos
  anonymized = anonymized.replace(phonePattern, (match) => {
    const anonymized = anonymizePhone(match)
    replacements.push({
      original: match,
      anonymized,
      type: 'phone',
    })
    return anonymized
  })

  // Anonimizar emails
  anonymized = anonymized.replace(emailPattern, (match) => {
    const anonymized = anonymizeEmail(match)
    replacements.push({
      original: match,
      anonymized,
      type: 'email',
    })
    return anonymized
  })

  // Anonimizar CUITs
  anonymized = anonymized.replace(cuitPattern, (match) => {
    const anonymized = anonymizeCUIT(match)
    replacements.push({
      original: match,
      anonymized,
      type: 'cuit',
    })
    return anonymized
  })

  // Anonimizar nombres (más conservador, solo si parece nombre completo)
  anonymized = anonymized.replace(namePattern, (match) => {
    // Solo anonimizar si tiene al menos 2 palabras
    if (match.split(/\s+/).length >= 2) {
      const anonymized = anonymizeName(match)
      replacements.push({
        original: match,
        anonymized,
        type: 'name',
      })
      return anonymized
    }
    return match
  })

  return { anonymized, replacements }
}

/**
 * Anonimiza objeto completo (para metadata de logs)
 */
export function anonymizeObject(obj: Record<string, unknown>): {
  anonymized: Record<string, unknown>
  replacements: AnonymizedData[]
} {
  const replacements: AnonymizedData[] = []
  const anonymized: Record<string, unknown> = {}

  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === 'string') {
      const result = anonymizeText(value)
      anonymized[key] = result.anonymized
      replacements.push(...result.replacements)
    } else if (typeof value === 'object' && value !== null) {
      const nestedResult = anonymizeObject(value as Record<string, unknown>)
      anonymized[key] = nestedResult.anonymized
      replacements.push(...nestedResult.replacements)
    } else {
      anonymized[key] = value
    }
  }

  return { anonymized, replacements }
}

/**
 * Verifica si un texto contiene datos sensibles
 */
export function containsSensitiveData(text: string): boolean {
  const phonePattern = /(\+?\d{1,4}?\s?)?\(?\d{2,4}\)?[\s-]?\d{4}[\s-]?\d{4,}/
  const emailPattern = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/
  const cuitPattern = /\d{2}[-]?\d{8}[-]?\d{1}/

  return phonePattern.test(text) || emailPattern.test(text) || cuitPattern.test(text)
}













