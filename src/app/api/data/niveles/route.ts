import { NextResponse } from 'next/server'
import { getServiceClient } from '@/lib/supabase'

export async function GET() {
  try {
    const supabase = getServiceClient()
    const { data, error } = await supabase.from('niveles_grado').select('*').order('id')
    if (error) throw error
    return NextResponse.json({ data })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch niveles' }, { status: 500 })
  }
}
