import { Node } from '@/types'

interface Props {
  node: Node
}

export default function NodeStatusBadge({ node }: Props) {
  const statusColor: Record<string, string> = {
    online: '#00ff88',
    offline: '#ff3366',
    unknown: '#ffaa00',
  }

  return (
    <div className="flex items-center justify-between bg-bg border border-border rounded-lg p-2.5">
      <div className="flex items-center gap-2 min-w-0">
        <span
          className="status-dot shrink-0"
          style={{ background: statusColor[node.status] }}
        />
        <div className="min-w-0">
          <p className="text-xs text-white font-medium truncate">{node.name}</p>
          <p className="text-xs text-text-secondary font-mono truncate">{node.zerotier_ip}:{node.port}</p>
        </div>
      </div>
      <span className="text-xs font-mono text-accent shrink-0 ml-2">
        {node.chain_length ?? '?'}b
      </span>
    </div>
  )
}
