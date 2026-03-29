import { NextResponse } from 'next/server'
import store from '@/lib/store'
import { proofOfWork, isValidBlock } from '@/lib/blockchain'
import { addLog } from '@/lib/logger'
import { getServiceClient } from '@/lib/supabase'
import { Block } from '@/types'
import axios from 'axios'
import { v4 as uuidv4 } from 'uuid'

export async function POST() {
  try {
    await store.initialize()

    const pendingTxs = store.getPendingTransactions()
    const lastBlock = store.getLastBlock()
    const nodeId = process.env.NEXT_PUBLIC_NODE_ID || 'nodo-1'

    addLog('info', `Starting mining with ${pendingTxs.length} transactions`)

    if (pendingTxs.length === 0) {
      addLog('warn', 'No pending transactions to mine')
      return NextResponse.json({ error: 'No pending transactions to mine' }, { status: 400 })
    }

    const timestamp = new Date().toISOString()
    const index = lastBlock.index + 1
    const previousHash = lastBlock.hash_actual

    addLog('info', 'Running Proof of Work...')
    const { nonce, hash } = proofOfWork(index, timestamp, pendingTxs, previousHash)
    addLog('success', `Proof of Work found! Nonce: ${nonce}, Hash: ${hash.substring(0, 16)}...`)

    const newBlock: Block = {
      id: uuidv4(),
      index,
      timestamp,
      transactions: pendingTxs,
      proof: nonce,
      hash_actual: hash,
      hash_anterior: previousHash,
      nonce,
      mined_by: nodeId,
    }

    // Validate block before adding
    if (!isValidBlock(newBlock, lastBlock)) {
      addLog('error', 'Mined block is invalid!')
      return NextResponse.json({ error: 'Mined block is invalid' }, { status: 500 })
    }

    store.addBlock(newBlock)
    store.clearPendingTransactions()

    // Persist to Supabase
    try {
      const supabase = getServiceClient()
      
      // Save block
      await supabase.from('bloques').insert({
        id: newBlock.id,
        bloque_index: newBlock.index,
        timestamp: newBlock.timestamp,
        hash_actual: newBlock.hash_actual,
        hash_anterior: newBlock.hash_anterior,
        nonce: newBlock.nonce,
        mined_by: newBlock.mined_by,
        transactions: JSON.stringify(newBlock.transactions),
      })

      // Update grados with mined status
      for (const tx of pendingTxs) {
        await supabase
          .from('transacciones_pendientes')
          .update({ status: 'mined', bloque_id: newBlock.id })
          .eq('id', tx.id)
      }

      addLog('success', 'Block persisted to Supabase')
    } catch (dbError) {
      addLog('warn', 'Failed to persist block to Supabase', { error: String(dbError) })
    }

    // Propagate to other nodes
    const nodes = store.getNodes()
    const propagationResults = []
    
    for (const node of nodes) {
      try {
        await axios.post(
          `${node.url}/api/blocks/receive`,
          { block: newBlock },
          { timeout: 5000 }
        )
        propagationResults.push({ node: node.name, success: true })
        addLog('success', `Block propagated to ${node.name}`)
      } catch {
        propagationResults.push({ node: node.name, success: false })
        addLog('warn', `Failed to propagate block to ${node.name}`)
        store.updateNodeStatus(node.url, 'offline')
      }
    }

    return NextResponse.json({
      message: 'Block mined successfully',
      block: newBlock,
      node_id: nodeId,
      propagation: propagationResults,
    })
  } catch (error) {
    addLog('error', 'Mining error', { error: String(error) })
    return NextResponse.json({ error: 'Mining failed' }, { status: 500 })
  }
}
