'use client'

import { useEffect, useState, useCallback } from 'react'
import { Network, Plus, RefreshCw, Trash2, GitBranch, CheckCircle, XCircle } from 'lucide-react'
import { Node } from '@/types'

export default function NetworkPage() {
  const [nodes, setNodes] = useState<Node[]>([])
  const [url, setUrl] = useState('')
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [resolving, setResolving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const fetchNodes = useCallback(async () => {
    const res = await fetch('/api/nodes')
    const data = await res.json()
    setNodes(data.nodes || [])
  }, [])

  useEffect(() => {
    fetchNodes()
    const interval = setInterval(fetchNodes, 6000)
    return () => clearInterval(interval)
  }, [fetchNodes])

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text })
    setTimeout(() => setMessage(null), 4000)
  }

  const handleRegister = async () => {
    if (!url) return
    setLoading(true)
    try {
      const res = await fetch('/api/nodes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim(), name: name.trim() || undefined }),
      })
      const data = await res.json()
      if (res.ok) {
        showMessage('success', `Nodo registrado: ${data.node?.name}`)
        setUrl('')
        setName('')
        fetchNodes()
      } else {
        showMessage('error', data.error || 'Error al registrar nodo')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleResolve = async () => {
    setResolving(true)
    try {
      const res = await fetch('/api/nodes/resolve')
      const data = await res.json()
      showMessage(data.replaced ? 'success' : 'success', data.message)
      fetchNodes()
    } finally {
      setResolving(false)
    }
  }

  const statusColor: Record<string, string> = {
    online: '#00ff88',
    offline: '#ff3366',
    unknown: '#ffaa00',
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">Red P2P</h1>
          <p className="text-sm text-text-secondary mt-1">Gestión de nodos ZeroTier</p>
        </div>
        <button
          onClick={handleResolve}
          disabled={resolving}
          className="btn-ghost flex items-center gap-2 text-sm"
        >
          <GitBranch size={14} className={resolving ? 'mining-spin' : ''} />
          {resolving ? 'Resolviendo...' : 'Ejecutar Consenso'}
        </button>
      </div>

      {message && (
        <div
          className={`slide-in p-3 rounded-lg text-sm font-medium border flex items-center gap-2 ${
            message.type === 'success'
              ? 'bg-success/10 border-success/30 text-success'
              : 'bg-danger/10 border-danger/30 text-danger'
          }`}
        >
          {message.type === 'success' ? <CheckCircle size={14} /> : <XCircle size={14} />}
          {message.text}
        </div>
      )}

      {/* Register form */}
      <div className="card p-5">
        <h2 className="font-display font-semibold text-white mb-4 flex items-center gap-2">
          <Plus size={16} className="text-accent" />
          Registrar Nuevo Nodo
        </h2>
        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className="text-xs text-text-secondary mb-1.5 block">URL del Nodo (ZeroTier IP)</label>
            <input
              className="input"
              placeholder="http://192.168.191.XXX:8002"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </div>
          <div>
            <label className="text-xs text-text-secondary mb-1.5 block">Nombre (opcional)</label>
            <input
              className="input"
              placeholder="Nodo 2 - Compañero"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        </div>
        <div className="bg-bg border border-border rounded-lg p-3 mb-3 text-xs text-text-secondary font-mono">
          <span className="text-accent">💡 Tip ZeroTier:</span> Obtén tu IP con{' '}
          <code className="text-warning">zerotier-cli listnetworks</code>
        </div>
        <button
          onClick={handleRegister}
          disabled={loading || !url}
          className="btn-primary text-sm"
        >
          {loading ? 'Registrando...' : 'Registrar Nodo'}
        </button>
      </div>

      {/* Nodes list */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-semibold text-white flex items-center gap-2">
            <Network size={16} className="text-accent" />
            Nodos en la Red ({nodes.length})
          </h2>
          <button onClick={fetchNodes} className="btn-ghost p-2 text-xs">
            <RefreshCw size={13} />
          </button>
        </div>

        {nodes.length === 0 ? (
          <div className="text-center py-12 text-text-secondary">
            <Network size={32} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm">Sin nodos registrados</p>
            <p className="text-xs mt-1">Registra los nodos de tu equipo arriba</p>
          </div>
        ) : (
          <div className="space-y-3">
            {nodes.map((node) => (
              <div key={node.id} className="bg-bg border border-border rounded-lg p-4 slide-in">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <span
                      className="status-dot"
                      style={{ background: statusColor[node.status] }}
                    />
                    <div>
                      <p className="font-display font-semibold text-white text-sm">{node.name}</p>
                      <p className="text-xs text-text-secondary font-mono mt-0.5">{node.url}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-right">
                    <div>
                      <p className="text-xs text-text-secondary">Cadena</p>
                      <p className="text-sm font-mono text-accent font-semibold">
                        {node.chain_length ?? '?'} bloques
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-text-secondary">Estado</p>
                      <p
                        className="text-xs font-semibold uppercase tracking-wide"
                        style={{ color: statusColor[node.status] }}
                      >
                        {node.status}
                      </p>
                    </div>
                  </div>
                </div>
                {node.last_seen && (
                  <p className="text-xs text-text-muted mt-2 font-mono">
                    Último contacto: {new Date(node.last_seen).toLocaleString('es-MX')}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* My node info */}
      <div className="card p-5 border-accent/20">
        <h2 className="font-display font-semibold text-white mb-3 text-sm">Mi Nodo</h2>
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div>
            <p className="text-xs text-text-secondary mb-1">ID</p>
            <p className="font-mono text-accent">{process.env.NEXT_PUBLIC_NODE_ID || 'nodo-1'}</p>
          </div>
          <div>
            <p className="text-xs text-text-secondary mb-1">Puerto</p>
            <p className="font-mono text-white">{process.env.NEXT_PUBLIC_NODE_PORT || '8001'}</p>
          </div>
          <div>
            <p className="text-xs text-text-secondary mb-1">IP ZeroTier</p>
            <p className="font-mono text-white">{process.env.NEXT_PUBLIC_ZEROTIER_IP || 'No configurado'}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
