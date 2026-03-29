import { Block, Transaction, Node } from '@/types'
import { createGenesisBlock } from './blockchain'
import { addLog } from './logger'

// In-memory state (persisted to Supabase separately)
class NodeStore {
  private chain: Block[] = []
  private pendingTransactions: Transaction[] = []
  private registeredNodes: Map<string, Node> = new Map()
  private initialized = false

  async initialize() {
    if (this.initialized) return
    this.initialized = true

    // Create genesis block if chain is empty
    if (this.chain.length === 0) {
      const genesis = createGenesisBlock()
      this.chain.push(genesis)
      addLog('info', 'Genesis block created', { hash: genesis.hash_actual })
    }

    addLog('info', `Node ${process.env.NEXT_PUBLIC_NODE_ID} initialized`, {
      chainLength: this.chain.length,
    })
  }

  getChain(): Block[] {
    return [...this.chain]
  }

  setChain(chain: Block[]) {
    this.chain = [...chain]
  }

  getLastBlock(): Block {
    return this.chain[this.chain.length - 1]
  }

  addBlock(block: Block) {
    this.chain.push(block)
  }

  getPendingTransactions(): Transaction[] {
    return [...this.pendingTransactions]
  }

  addPendingTransaction(tx: Transaction) {
    // Avoid duplicates
    const exists = this.pendingTransactions.find((t) => t.id === tx.id)
    if (!exists) {
      this.pendingTransactions.push(tx)
      addLog('info', `Transaction added to mempool: ${tx.titulo_obtenido}`, { id: tx.id })
    }
  }

  clearPendingTransactions() {
    const count = this.pendingTransactions.length
    this.pendingTransactions = []
    addLog('info', `Cleared ${count} pending transactions after mining`)
  }

  getNodes(): Node[] {
    return Array.from(this.registeredNodes.values())
  }

  registerNode(node: Node) {
    this.registeredNodes.set(node.url, node)
    addLog('info', `Node registered: ${node.name} at ${node.url}`)
  }

  updateNodeStatus(url: string, status: Node['status'], chainLength?: number) {
    const node = this.registeredNodes.get(url)
    if (node) {
      node.status = status
      node.last_seen = status === 'online' ? new Date().toISOString() : node.last_seen
      if (chainLength !== undefined) node.chain_length = chainLength
      this.registeredNodes.set(url, node)
    }
  }

  removeNode(url: string) {
    this.registeredNodes.delete(url)
  }
}

// Singleton
const store = new NodeStore()
export default store
