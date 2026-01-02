/**
 * Utilidades para validar firmas de webhooks
 * Seguridad para webhooks de WhatsApp y Mercado Pago
 */

import crypto from 'crypto'

/**
 * Valida firma de webhook de WhatsApp (Meta Tech Provider)
 */
export function validateWhatsAppSignature(
  payload: string,
  signature: string | null,
  secret: string
): boolean {
  if (!signature) {
    return false
  }

  try {
    // Meta usa HMAC SHA256
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(payload)
      .digest('hex')

    // Formato: sha256=<hash>
    const receivedHash = signature.replace('sha256=', '')
    
    return crypto.timingSafeEqual(
      Buffer.from(expectedSignature),
      Buffer.from(receivedHash)
    )
  } catch {
    return false
  }
}

/**
 * Valida firma de webhook de Mercado Pago
 */
export function validateMercadoPagoSignature(
  payload: string,
  signature: string | null,
  secret: string
): boolean {
  if (!signature) {
    return false
  }

  try {
    // Mercado Pago usa HMAC SHA256
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(payload)
      .digest('hex')

    return crypto.timingSafeEqual(
      Buffer.from(expectedSignature),
      Buffer.from(signature)
    )
  } catch {
    return false
  }
}

/**
 * Valida firma de webhook de n8n
 */
export function validateN8NSignature(
  payload: string,
  signature: string | null,
  secret: string
): boolean {
  if (!signature) {
    return false
  }

  try {
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(payload)
      .digest('hex')

    return crypto.timingSafeEqual(
      Buffer.from(expectedSignature),
      Buffer.from(signature)
    )
  } catch {
    return false
  }
}








