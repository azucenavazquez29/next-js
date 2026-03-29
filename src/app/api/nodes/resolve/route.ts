import { NextResponse } from 'next/server'
import store from '@/lib/store'
import { isValidChain } from '@/lib/blockchain'
import { addLog } from '@/lib/logger'
import { Block } from '@/types'
import axios from 'axios'

export async function GET() {
  try {
    await store.initialize()

    const nodes = store.getNodes()
    addLog('info', `Starting consensus resolution with ${nodes.length} nodes`)

    if (nodes.length === 0) {
      return NextResponse.json({
        message: 'No other nodes to resolve with',
        replaced: false,
        chain_length: store.getChain().length,
      })
    }

    let longestChain: Block[] | null = null
    let maxLength = store.getChain().length
    let winnerNode = null

    // Fetch chains from all nodes
    for (const node of nodes) {
      try {
        const response = await axios.get(`${node.url}/api/chain`, { timeout: 8000 })
        const { chain, length } = response.data

        addLog('info', `Node ${node.name} has chain length: ${length}`)
        store.updateNodeStatus(node.url, 'online', length)

        if (length > maxLength && isValidChain(chain)) {
          maxLength = length
          longestChain = chain
          winnerNode = node.name
          addLog('info', `Found longer valid chain from ${node.name}: length ${length}`)
        }
      } catch {
        addLog('warn', `Could not reach node ${node.name} for consensus`)
        store.updateNodeStatus(node.url, 'offline')
      }
    }

    if (longestChain) {
      store.setChain(longestChain)
      addLog('success', `Chain replaced by ${winnerNode}'s chain (length: ${maxLength})`)

      return NextResponse.json({
        message: 'Chain replaced by the longest valid chain',
        replaced: true,
        chain_length: maxLength,
        winner_node: winnerNode,
        chain: longestChain,
      })
    }

    addLog('info', 'Our chain is already the longest — no replacement needed')
    return NextResponse.json({
      message: 'Our chain is authoritative',
      replaced: false,
      chain_length: store.getChain().length,
      chain: store.getChain(),
    })
  } catch (error) {
    addLog('error', 'Consensus resolution error', { error: String(error) })
    return NextResponse.json({ error: 'Consensus failed' }, { status: 500 })
  }
}
