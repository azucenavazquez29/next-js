'use client'

import { Pickaxe } from 'lucide-react'

interface Props {
  onMine: () => void
  mining: boolean
  pendingCount: number
}

export default function MineButton({ onMine, mining, pendingCount }: Props) {
  return (
    <button
      onClick={onMine}
      disabled={mining || pendingCount === 0}
      className="btn-primary flex items-center gap-2 text-sm relative"
    >
      <Pickaxe size={15} className={mining ? 'mining-spin' : ''} />
      {mining ? 'Minando...' : 'Minar Bloque'}
      {pendingCount > 0 && !mining && (
        <span className="absolute -top-1.5 -right-1.5 text-xs bg-warning text-bg rounded-full w-5 h-5 flex items-center justify-center font-bold">
          {pendingCount}
        </span>
      )}
    </button>
  )
}
