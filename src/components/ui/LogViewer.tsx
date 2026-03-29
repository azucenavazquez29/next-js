'use client'

import { useEffect, useState, useCallback } from 'react'
import { Terminal, Trash2 } from 'lucide-react'
import { Log } from '@/types'

const levelColors: Record<Log['level'], string> = {
  info: '#00d4ff',
  warn: '#ffaa00',
  error: '#ff3366',
  success: '#00ff88',
}

const levelLabels: Record<Log['level'], string> = {
  info: 'INFO',
  warn: 'WARN',
  error: 'ERR ',
  success: 'OK  ',
}

export default function LogViewer() {
  const [logs, setLogs] = useState<Log[]>([])

  const fetchLogs = useCallback(async () => {
    try {
      const res = await fetch('/api/logs')
      const data = await res.json()
      setLogs(data.logs || [])
    } catch {}
  }, [])

  useEffect(() => {
    fetchLogs()
    const interval = setInterval(fetchLogs, 2000)
    return () => clearInterval(interval)
  }, [fetchLogs])

  const clearLogs = async () => {
    await fetch('/api/logs', { method: 'DELETE' })
    setLogs([])
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-display font-semibold text-white flex items-center gap-2 text-sm">
          <Terminal size={14} className="text-accent" />
          Logs del Nodo
        </h3>
        <button onClick={clearLogs} className="btn-ghost p-1.5 text-xs flex items-center gap-1">
          <Trash2 size={12} />
          Limpiar
        </button>
      </div>
      <div className="bg-bg border border-border rounded-lg p-3 h-40 overflow-y-auto font-mono text-xs space-y-0.5">
        {logs.length === 0 ? (
          <p className="text-text-muted">Sin logs...</p>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="flex items-start gap-2 leading-relaxed">
              <span className="text-text-muted shrink-0">
                {new Date(log.timestamp).toLocaleTimeString('es-MX', { hour12: false })}
              </span>
              <span className="shrink-0 font-semibold" style={{ color: levelColors[log.level] }}>
                [{levelLabels[log.level]}]
              </span>
              <span className="text-text-secondary">{log.message}</span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
