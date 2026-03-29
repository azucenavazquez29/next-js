import { NextRequest, NextResponse } from 'next/server'
import store from '@/lib/store'
import { addLog } from '@/lib/logger'
import { getServiceClient } from '@/lib/supabase'
import { Transaction } from '@/types'
import axios from 'axios'
import { v4 as uuidv4 } from 'uuid'

export async function GET() {
  await store.initialize()
  const transactions = store.getPendingTransactions()
  return NextResponse.json({ transactions, count: transactions.length })
}

export async function POST(request: NextRequest) {
  try {
    await store.initialize()
    const body = await request.json()
    const {
      persona_id,
      institucion_id,
      programa_id,
      titulo_obtenido,
      fecha_inicio,
      fecha_fin,
      numero_cedula,
      titulo_tesis,
      menciones,
      _propagated, // internal flag to avoid re-propagation
    } = body

    if (!persona_id || !institucion_id || !titulo_obtenido) {
      return NextResponse.json(
        { error: 'persona_id, institucion_id, and titulo_obtenido are required' },
        { status: 400 }
      )
    }

    const nodeId = process.env.NEXT_PUBLIC_NODE_ID || 'nodo-1'

    const transaction: Transaction = {
      id: body.id || uuidv4(),
      persona_id,
      institucion_id,
      programa_id,
      titulo_obtenido,
      fecha_inicio: fecha_inicio || new Date().toISOString().split('T')[0],
      fecha_fin: fecha_fin || new Date().toISOString().split('T')[0],
      numero_cedula,
      titulo_tesis,
      menciones,
      status: 'pending',
      node_origin: body.node_origin || nodeId,
    }

    store.addPendingTransaction(transaction)

    // Persist to Supabase
    try {
      const supabase = getServiceClient()
      await supabase.from('transacciones_pendientes').upsert({
        id: transaction.id,
        persona_id: transaction.persona_id,
        institucion_id: transaction.institucion_id,
        programa_id: transaction.programa_id,
        titulo_obtenido: transaction.titulo_obtenido,
        fecha_inicio: transaction.fecha_inicio,
        fecha_fin: transaction.fecha_fin,
        numero_cedula: transaction.numero_cedula,
        titulo_tesis: transaction.titulo_tesis,
        menciones: transaction.menciones,
        status: 'pending',
        node_origin: transaction.node_origin,
      })
      addLog('success', 'Transaction persisted to Supabase')
    } catch (dbError) {
      addLog('warn', 'Failed to persist transaction to Supabase', { error: String(dbError) })
    }

    // Propagate to other nodes if not already propagated
    if (!_propagated) {
      const nodes = store.getNodes()
      for (const node of nodes) {
        try {
          await axios.post(
            `${node.url}/api/transactions`,
            { ...transaction, _propagated: true },
            { timeout: 5000 }
          )
          addLog('success', `Transaction propagated to ${node.name}`)
        } catch {
          addLog('warn', `Failed to propagate transaction to ${node.name}`)
          store.updateNodeStatus(node.url, 'offline')
        }
      }
    }

    return NextResponse.json({
      message: 'Transaction added successfully',
      transaction,
      node_id: nodeId,
    })
  } catch (error) {
    addLog('error', 'Error creating transaction', { error: String(error) })
    return NextResponse.json({ error: 'Failed to create transaction' }, { status: 500 })
  }
}
