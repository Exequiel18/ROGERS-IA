/**
 * API de Segmentación de Leads
 * POST /api/leads/segment
 * Segmenta leads automáticamente
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getLeadSegmentation } from '@/lib/services/lead-segmentation'

/**
 * Segmenta un lead específico
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { clientId, userId } = body

    if (!clientId || !userId) {
      return NextResponse.json(
        { error: 'clientId y userId requeridos' },
        { status: 400 }
      )
    }

    const segmentation = getLeadSegmentation()
    const result = await segmentation.segmentLead(clientId, userId)

    return NextResponse.json({
      success: true,
      segment: result.segment,
      score: result.score,
      reason: result.reason,
    })
  } catch (error: any) {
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
 * GET para segmentar todos los leads
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const segmentation = getLeadSegmentation()
    const result = await segmentation.segmentAllLeads(user.id)

    return NextResponse.json({
      success: true,
      ...result,
    })
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    )
  }
}












