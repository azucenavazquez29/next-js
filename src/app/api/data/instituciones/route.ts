import { NextRequest, NextResponse } from 'next/server'
import { getServiceClient } from '@/lib/supabase'
import { addLog } from '@/lib/logger'

export async function GET() {
  try {
    const supabase = getServiceClient()
    const { data, error } = await supabase
      .from('instituciones')
      .select('*')
      .order('nombre', { ascending: true })
    if (error) throw error
    return NextResponse.json({ data })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch instituciones' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = getServiceClient()
    const body = await request.json()
    const { data, error } = await supabase.from('instituciones').insert(body).select().single()
    if (error) throw error
    addLog('success', `Institución created: ${body.nombre}`)
    return NextResponse.json({ data })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create institución' }, { status: 500 })
  }
}
