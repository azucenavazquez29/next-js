import CryptoJS from 'crypto-js'
import { Block, Transaction } from '@/types'

const DIFFICULTY = parseInt(process.env.NEXT_PUBLIC_DIFFICULTY || '3')
const NODE_ID = process.env.NEXT_PUBLIC_NODE_ID || 'nodo-1'

export function calculateHash(
  index: number,
  timestamp: string,
  transactions: Transaction[],
  previousHash: string,
  nonce: number
): string {
  const data = `${index}${timestamp}${JSON.stringify(transactions)}${previousHash}${nonce}`
  return CryptoJS.SHA256(data).toString()
}

export function calculateGradoHash(
  personaId: string,
  institucionId: string,
  tituloObtenido: string,
  fechaFin: string,
  hashAnterior: string,
  nonce: number
): string {
  const data = `${personaId}${institucionId}${tituloObtenido}${fechaFin}${hashAnterior}${nonce}`
  return CryptoJS.SHA256(data).toString()
}

export function proofOfWork(
  index: number,
  timestamp: string,
  transactions: Transaction[],
  previousHash: string
): { nonce: number; hash: string } {
  let nonce = 0
  let hash = ''
  const target = '0'.repeat(DIFFICULTY)

  while (true) {
    hash = calculateHash(index, timestamp, transactions, previousHash, nonce)
    if (hash.startsWith(target)) break
    nonce++
  }

  return { nonce, hash }
}

export function isValidProof(
  index: number,
  timestamp: string,
  transactions: Transaction[],
  previousHash: string,
  nonce: number,
  hash: string
): boolean {
  const target = '0'.repeat(DIFFICULTY)
  const recalculated = calculateHash(index, timestamp, transactions, previousHash, nonce)
  return recalculated === hash && hash.startsWith(target)
}

export function createGenesisBlock(): Block {
  const timestamp = new Date().toISOString()
  const transactions: Transaction[] = []
  const previousHash = '0000000000000000000000000000000000000000000000000000000000000000'
  const { nonce, hash } = proofOfWork(0, timestamp, transactions, previousHash)

  return {
    id: `genesis-${NODE_ID}`,
    index: 0,
    timestamp,
    transactions,
    proof: nonce,
    hash_actual: hash,
    hash_anterior: previousHash,
    nonce,
    mined_by: NODE_ID,
  }
}

export function isValidChain(chain: Block[]): boolean {
  if (chain.length === 0) return false

  for (let i = 1; i < chain.length; i++) {
    const current = chain[i]
    const previous = chain[i - 1]

    // Verify hash linkage
    if (current.hash_anterior !== previous.hash_actual) return false

    // Verify proof of work
    if (
      !isValidProof(
        current.index,
        current.timestamp,
        current.transactions,
        current.hash_anterior,
        current.nonce,
        current.hash_actual
      )
    ) {
      return false
    }
  }
  return true
}

export function isValidBlock(block: Block, previousBlock: Block): boolean {
  if (block.hash_anterior !== previousBlock.hash_actual) return false
  if (block.index !== previousBlock.index + 1) return false
  return isValidProof(
    block.index,
    block.timestamp,
    block.transactions,
    block.hash_anterior,
    block.nonce,
    block.hash_actual
  )
}
