import { NextResponse } from 'next/server'
import { getServiceClient } from '@/lib/supabase'
import { addLog } from '@/lib/logger'

export async function GET() {
  try {
    const supabase = getServiceClient()
    const { data, error } = await supabase
      .from('grados')
      .select(`
        *,
        personas(id, nombre, apellido_paterno, apellido_materno, curp),
        instituciones(id, nombre, pais, estado),
        programas(id, nombre, niveles_grado(id, nombre))
      `)
      .order('creado_en', { ascending: false })
    if (error) throw error
    return NextResponse.json({ data })
  } catch (error) {
    addLog('error', 'Error fetching grados', { error: String(error) })
    return NextResponse.json({ error: 'Failed to fetch grados' }, { status: 500 })
  }
}
