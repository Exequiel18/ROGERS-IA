import { NextRequest, NextResponse } from 'next/server'
import { activateDFETranquility } from '@/lib/services/dfe-tranquility'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId } = body

    if (!userId) {
      return NextResponse.json(
        { error: 'userId requerido' },
        { status: 400 }
      )
    }

    const result = await activateDFETranquility(userId)

    return NextResponse.json(result)
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Error activando monitoreo DFE' },
      { status: 500 }
    )
  }
}













