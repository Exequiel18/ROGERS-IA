/**
 * Webhook de Instagram Shopping
 * POST /api/instagram/webhook
 * Recibe mensajes directos y stickers de historias
 */

import { NextRequest, NextResponse } from 'next/server'
import { getInstagramShoppingClient } from '@/lib/integrations/instagram/shopping-client'
import { createClient } from '@/lib/supabase/server'

/**
 * Procesa webhook de Instagram
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { entry } = body

    // Verificar que viene de Instagram (opcional, pero recomendado)
    // En producción, verificar signature

    const instagram = getInstagramShoppingClient()
    const supabase = await createClient()

    for (const entryItem of entry || []) {
      const { messaging, changes } = entryItem

      // Procesar mensajes directos
      if (messaging) {
        for (const message of messaging) {
          const { sender, message: msg, timestamp } = message

          // Obtener userId desde metadata o configuración
          // Por ahora, usar el primer usuario activo
          const { data: users } = await supabase
            .from('users')
            .select('id')
            .limit(1)
            .single()

          if (users) {
            await instagram.processDirectMessage(
              {
                from: sender.id,
                message: msg.text || '',
                messageId: message.id,
                timestamp: timestamp.toString(),
              },
              users.id
            )
          }
        }
      }

      // Procesar cambios (stickers de historias, etc.)
      if (changes) {
        for (const change of changes) {
          if (change.field === 'story_mentions' || change.field === 'story_sticker_taps') {
            const { value } = change
            if (value?.link) {
              // Procesar sticker de enlace
              const { data: users } = await supabase
                .from('users')
                .select('id')
                .limit(1)
                .single()

              if (users) {
                await instagram.processStorySticker(
                  {
                    url: value.link,
                    userId: users.id,
                  },
                  value.sender_id || ''
                )
              }
            }
          }
        }
      }
    }

    return NextResponse.json({
      success: true,
      processed: true,
    })
  } catch (error: any) {
    console.error('Error procesando webhook de Instagram:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    )
  }
}

/**
 * GET para verificar que el webhook está activo
 */
export async function GET() {
  return NextResponse.json({
    status: 'active',
    message: 'Instagram webhook endpoint is active',
    endpoint: '/api/instagram/webhook',
  })
}












