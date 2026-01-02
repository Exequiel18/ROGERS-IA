import { NextRequest, NextResponse } from 'next/server'
import { getDFETranquilityStatus } from '@/lib/services/dfe-tranquility'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        { error: 'userId requerido' },
        { status: 400 }
      )
    }

    const status = await getDFETranquilityStatus(userId)

    return NextResponse.json({ status })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Error obteniendo estado DFE' },
      { status: 500 }
    )
  }
}













