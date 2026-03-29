import { ReactNode } from 'react'

interface Props {
  icon: ReactNode
  label: string
  value: string | number
  color: 'accent' | 'warning' | 'success' | 'accent2'
}

const colorMap = {
  accent: { bg: 'rgba(0,212,255,0.08)', border: 'rgba(0,212,255,0.2)', icon: '#00d4ff', value: '#00d4ff' },
  warning: { bg: 'rgba(255,170,0,0.08)', border: 'rgba(255,170,0,0.2)', icon: '#ffaa00', value: '#ffaa00' },
  success: { bg: 'rgba(0,255,136,0.08)', border: 'rgba(0,255,136,0.2)', icon: '#00ff88', value: '#00ff88' },
  accent2: { bg: 'rgba(124,58,237,0.08)', border: 'rgba(124,58,237,0.2)', icon: '#7c3aed', value: '#a78bfa' },
}

export default function StatCard({ icon, label, value, color }: Props) {
  const c = colorMap[color]
  return (
    <div
      className="rounded-xl p-4 border"
      style={{ background: c.bg, borderColor: c.border }}
    >
      <div className="flex items-start justify-between mb-3">
        <span style={{ color: c.icon }}>{icon}</span>
      </div>
      <p className="text-2xl font-display font-bold" style={{ color: c.value }}>
        {value}
      </p>
      <p className="text-xs text-text-secondary mt-1">{label}</p>
    </div>
  )
}
