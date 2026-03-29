import { NextResponse } from 'next/server'
import store from '@/lib/store'

export async function GET() {
  await store.initialize()
  return NextResponse.json({
    status: 'online',
    node_id: process.env.NEXT_PUBLIC_NODE_ID,
    node_name: process.env.NEXT_PUBLIC_NODE_NAME,
    chain_length: store.getChain().length,
    pending_transactions: store.getPendingTransactions().length,
    registered_nodes: store.getNodes().length,
    timestamp: new Date().toISOString(),
  })
}
