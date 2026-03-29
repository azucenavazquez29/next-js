'use client'

import { useEffect, useState, useCallback } from 'react'
import { Activity, Cpu, Database, GitBranch, Network, Zap } from 'lucide-react'
import BlockCard from '@/components/blockchain/BlockCard'
import MineButton from '@/components/blockchain/MineButton'
import NodeStatusBadge from '@/components/network/NodeStatusBadge'
import LogViewer from '@/components/ui/LogViewer'
import StatCard from '@/components/ui/StatCard'
import { Block, Node, Transaction } from '@/types'

export default function DashboardPage() {
  const [chain, setChain] = useState<Block[]>([])
  const [nodes, setNodes] = useState<Node[]>([])
  const [pending, setPending] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [mining, setMining] = useState(false)
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())

  const fetchData = useCallback(async () => {
    try {
      const [chainRes, nodesRes, txRes] = await Promise.all([
        fetch('/api/chain'),
        fetch('/api/nodes'),
        fetch('/api/transactions'),
      ])
      const chainData = await chainRes.json()
      const nodesData = await nodesRes.json()
      const txData = await txRes.json()
      setChain(chainData.chain || [])
      setNodes(nodesData.nodes || [])
      setPending(txData.transactions || [])
      setLastUpdate(new Date())
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 5000)
    return () => clearInterval(interval)
  }, [fetchData])

  const handleMine = async () => {
    setMining(true)
    try {
      const res = await fetch('/api/mine', { method: 'POST' })
      const data = await res.json()
      if (res.ok) {
        await fetchData()
      } else {
        alert(data.error || 'Mining failed')
      }
    } finally {
      setMining(false)
    }
  }

  const handleResolve = async () => {
    const res = await fetch('/api/nodes/resolve')
    const data = await res.json()
    alert(data.message)
    await fetchData()
  }

  const nodeName = process.env.NEXT_PUBLIC_NODE_NAME || 'Nodo Blockchain'
  const nodeId = process.env.NEXT_PUBLIC_NODE_ID || 'nodo-1'
  const onlineNodes = nodes.filter((n) => n.status === 'online').length

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-mono text-accent uppercase tracking-widest mb-1">
            {nodeId}
          </p>
          <h1 className="text-3xl font-display font-bold text-white">
            Red Blockchain Académica
          </h1>
          <p className="text-sm text-text-secondary mt-1">
            Actualizado: {lastUpdate.toLocaleTimeString('es-MX')}
          </p>
        </div>
        <div className="flex gap-3">
          <button onClick={handleResolve} className="btn-ghost flex items-center gap-2 text-sm">
            <GitBranch size={14} />
            Consenso
          </button>
          <MineButton
            onMine={handleMine}
            mining={mining}
            pendingCount={pending.length}
          />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard
          icon={<Database size={18} />}
          label="Bloques"
          value={chain.length}
          color="accent"
        />
        <StatCard
          icon={<Zap size={18} />}
          label="Pendientes"
          value={pending.length}
          color="warning"
        />
        <StatCard
          icon={<Network size={18} />}
          label="Nodos Online"
          value={`${onlineNodes}/${nodes.length}`}
          color="success"
        />
        <StatCard
          icon={<Activity size={18} />}
          label="Dificultad PoW"
          value={`${process.env.NEXT_PUBLIC_DIFFICULTY || 3} ceros`}
          color="accent2"
        />
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Chain */}
        <div className="col-span-2 space-y-3">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-display font-semibold text-white flex items-center gap-2">
              <Cpu size={16} className="text-accent" />
              Cadena Local
            </h2>
            <span className="text-xs font-mono text-text-secondary">
              {chain.length} bloques
            </span>
          </div>

          {loading ? (
            <div className="card p-8 text-center text-text-secondary text-sm">
              Cargando cadena...
            </div>
          ) : chain.length === 0 ? (
            <div className="card p-8 text-center text-text-secondary text-sm">
              Sin bloques en la cadena
            </div>
          ) : (
            <div className="space-y-1 max-h-[520px] overflow-y-auto pr-1">
              {[...chain].reverse().map((block, i) => (
                <div key={block.hash_actual}>
                  <BlockCard block={block} isLatest={i === 0} />
                  {i < chain.length - 1 && <div className="chain-link" />}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Side panel */}
        <div className="space-y-4">
          {/* Nodes */}
          <div className="card p-4">
            <h3 className="font-display font-semibold text-sm text-white mb-3 flex items-center gap-2">
              <Network size={14} className="text-accent" />
              Nodos Registrados
            </h3>
            {nodes.length === 0 ? (
              <p className="text-xs text-text-secondary text-center py-4">
                Sin nodos registrados.<br />
                <span className="text-accent">Ve a Red → Registrar</span>
              </p>
            ) : (
              <div className="space-y-2">
                {nodes.map((node) => (
                  <NodeStatusBadge key={node.id} node={node} />
                ))}
              </div>
            )}
          </div>

          {/* Pending transactions */}
          <div className="card p-4">
            <h3 className="font-display font-semibold text-sm text-white mb-3 flex items-center gap-2">
              <Zap size={14} className="text-warning" />
              Mempool ({pending.length})
            </h3>
            {pending.length === 0 ? (
              <p className="text-xs text-text-secondary text-center py-4">
                Sin transacciones pendientes
              </p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {pending.map((tx) => (
                  <div key={tx.id} className="text-xs p-2 rounded bg-bg border border-border">
                    <p className="text-white font-medium truncate">{tx.titulo_obtenido}</p>
                    <p className="text-text-secondary mt-0.5 font-mono truncate">{tx.id.substring(0, 16)}...</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Logs */}
      <div className="card p-4">
        <LogViewer />
      </div>
    </div>
  )
}
