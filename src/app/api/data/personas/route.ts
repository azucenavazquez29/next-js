import { NextRequest, NextResponse } from 'next/server'
import { getServiceClient } from '@/lib/supabase'
import { addLog } from '@/lib/logger'

export async function GET() {
  try {
    const supabase = getServiceClient()
    const { data, error } = await supabase
      .from('personas')
      .select('*')
      .order('creado_en', { ascending: false })

    if (error) throw error
    return NextResponse.json({ data })
  } catch (error) {
    addLog('error', 'Error fetching personas', { error: String(error) })
    return NextResponse.json({ error: 'Failed to fetch personas' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = getServiceClient()
    const body = await request.json()
    const { data, error } = await supabase.from('personas').insert(body).select().single()
    if (error) throw error
    addLog('success', `Persona created: ${body.nombre}`)
    return NextResponse.json({ data })
  } catch (error) {
    addLog('error', 'Error creating persona', { error: String(error) })
    return NextResponse.json({ error: 'Failed to create persona' }, { status: 500 })
  }
}
