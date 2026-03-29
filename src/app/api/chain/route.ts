import { NextResponse } from 'next/server'
import store from '@/lib/store'
import { addLog } from '@/lib/logger'

export async function GET() {
  try {
    await store.initialize()
    const chain = store.getChain()

    addLog('info', 'Chain requested', { length: chain.length })

    return NextResponse.json({
      chain,
      length: chain.length,
      node_id: process.env.NEXT_PUBLIC_NODE_ID,
      node_name: process.env.NEXT_PUBLIC_NODE_NAME,
    })
  } catch (error) {
    addLog('error', 'Error getting chain', { error: String(error) })
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
