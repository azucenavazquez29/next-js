import { NextRequest, NextResponse } from 'next/server'
import store from '@/lib/store'
import { isValidBlock } from '@/lib/blockchain'
import { addLog } from '@/lib/logger'
import { getServiceClient } from '@/lib/supabase'
import { Block } from '@/types'

export async function POST(request: NextRequest) {
  try {
    await store.initialize()
    const body = await request.json()
    const { block }: { block: Block } = body

    if (!block || !block.hash_actual) {
      return NextResponse.json({ error: 'Invalid block data' }, { status: 400 })
    }

    const lastBlock = store.getLastBlock()

    // Check if block already exists
    const chain = store.getChain()
    const exists = chain.find((b) => b.hash_actual === block.hash_actual)
    if (exists) {
      return NextResponse.json({ message: 'Block already in chain', accepted: false })
    }

    // Validate block
    if (!isValidBlock(block, lastBlock)) {
      addLog('warn', `Received invalid block from ${block.mined_by}`, {
        blockHash: block.hash_actual,
        expectedPrev: lastBlock.hash_actual,
        receivedPrev: block.hash_anterior,
      })
      return NextResponse.json({ error: 'Invalid block', accepted: false }, { status: 400 })
    }

    // Add block to chain
    store.addBlock(block)

    // Remove transactions that were included in this block from pending
    for (const tx of block.transactions) {
      const pending = store.getPendingTransactions()
      const updatedPending = pending.filter((p) => p.id !== tx.id)
      store.clearPendingTransactions()
      updatedPending.forEach((t) => store.addPendingTransaction(t))
    }

    addLog('success', `Accepted block #${block.index} from ${block.mined_by}`, {
      hash: block.hash_actual.substring(0, 16),
      txCount: block.transactions.length,
    })

    // Persist to Supabase
    try {
      const supabase = getServiceClient()
      await supabase.from('bloques').upsert({
        id: block.id,
        bloque_index: block.index,
        timestamp: block.timestamp,
        hash_actual: block.hash_actual,
        hash_anterior: block.hash_anterior,
        nonce: block.nonce,
        mined_by: block.mined_by,
        transactions: JSON.stringify(block.transactions),
      })
    } catch (dbError) {
      addLog('warn', 'Failed to persist received block to Supabase', { error: String(dbError) })
    }

    return NextResponse.json({
      message: 'Block accepted',
      accepted: true,
      chain_length: store.getChain().length,
    })
  } catch (error) {
    addLog('error', 'Error receiving block', { error: String(error) })
    return NextResponse.json({ error: 'Failed to process block' }, { status: 500 })
  }
}
