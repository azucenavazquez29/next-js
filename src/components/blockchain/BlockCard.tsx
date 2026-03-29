import { Block } from '@/types'
import { Shield, Zap } from 'lucide-react'

interface Props {
  block: Block
  isLatest?: boolean
}

export default function BlockCard({ block, isLatest }: Props) {
  const isGenesis = block.index === 0
  return (
    <div
      className={`card p-4 slide-in relative overflow-hidden transition-all ${
        isLatest ? 'border-accent/40' : ''
      }`}
    >
      {isLatest && (
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-accent to-transparent" />
      )}

      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          {isGenesis ? (
            <span className="text-xs px-2 py-0.5 rounded-full bg-accent2/20 text-accent2 font-semibold font-display">
              GÉNESIS
            </span>
          ) : (
            <span className="text-xs px-2 py-0.5 rounded-full bg-bg border border-border text-text-secondary font-mono">
              #{block.index}
            </span>
          )}
          {isLatest && !isGenesis && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-success/20 text-success font-semibold font-display">
              ÚLTIMO
            </span>
          )}
        </div>
        <div className="flex items-center gap-3 text-xs text-text-secondary">
          <span className="flex items-center gap-1">
            <Zap size={11} className="text-warning" />
            {block.transactions.length} tx
          </span>
          <span className="flex items-center gap-1">
            <Shield size={11} className="text-success" />
            nonce: {block.nonce}
          </span>
        </div>
      </div>

      <div className="space-y-2">
        <div>
          <p className="text-xs text-text-secondary mb-0.5">Hash Actual</p>
          <p className="hash-display text-success">{block.hash_actual}</p>
        </div>
        <div>
          <p className="text-xs text-text-secondary mb-0.5">Hash Anterior</p>
          <p className="hash-display">{block.hash_anterior}</p>
        </div>
      </div>

      <div className="flex items-center justify-between mt-3 pt-2 border-t border-border text-xs text-text-secondary">
        <span>Minado por: <span className="text-accent font-mono">{block.mined_by}</span></span>
        <span>{new Date(block.timestamp).toLocaleString('es-MX')}</span>
      </div>
    </div>
  )
}
