'use client'

import { useEffect, useState, useCallback } from 'react'
import { Plus, Zap, CheckCircle, XCircle } from 'lucide-react'
import { Transaction, Persona, Institucion, Programa } from '@/types'

export default function TransactionsPage() {
  const [pending, setPending] = useState<Transaction[]>([])
  const [personas, setPersonas] = useState<Persona[]>([])
  const [instituciones, setInstituciones] = useState<Institucion[]>([])
  const [programas, setProgramas] = useState<Programa[]>([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const [form, setForm] = useState({
    persona_id: '',
    institucion_id: '',
    programa_id: '',
    titulo_obtenido: '',
    fecha_inicio: '',
    fecha_fin: '',
    numero_cedula: '',
    titulo_tesis: '',
    menciones: '',
  })

  const fetchAll = useCallback(async () => {
    const [txRes, pRes, iRes, prRes] = await Promise.all([
      fetch('/api/transactions'),
      fetch('/api/data/personas'),
      fetch('/api/data/instituciones'),
      fetch('/api/data/programas'),
    ])
    const txData = await txRes.json()
    const pData = await pRes.json()
    const iData = await iRes.json()
    const prData = await prRes.json()
    setPending(txData.transactions || [])
    setPersonas(pData.data || [])
    setInstituciones(iData.data || [])
    setProgramas(prData.data || [])
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text })
    setTimeout(() => setMessage(null), 4000)
  }

  const handleSubmit = async () => {
    if (!form.persona_id || !form.institucion_id || !form.titulo_obtenido) {
      showMessage('error', 'Persona, Institución y Título son requeridos')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (res.ok) {
        showMessage('success', 'Transacción creada y propagada a la red')
        setForm({
          persona_id: '', institucion_id: '', programa_id: '',
          titulo_obtenido: '', fecha_inicio: '', fecha_fin: '',
          numero_cedula: '', titulo_tesis: '', menciones: '',
        })
        fetchAll()
      } else {
        showMessage('error', data.error || 'Error al crear transacción')
      }
    } finally {
      setLoading(false)
    }
  }

  const field = (key: keyof typeof form, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl">
      <div>
        <h1 className="text-2xl font-display font-bold text-white">Transacciones</h1>
        <p className="text-sm text-text-secondary mt-1">Grados académicos pendientes de minado</p>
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

      <div className="grid grid-cols-5 gap-6">
        {/* Form */}
        <div className="col-span-3 card p-5 space-y-4">
          <h2 className="font-display font-semibold text-white flex items-center gap-2">
            <Plus size={16} className="text-accent" />
            Nueva Transacción
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-text-secondary mb-1.5 block">Persona *</label>
              <select className="input" value={form.persona_id} onChange={(e) => field('persona_id', e.target.value)}>
                <option value="">Seleccionar persona...</option>
                {personas.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre} {p.apellido_paterno}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-text-secondary mb-1.5 block">Institución *</label>
              <select className="input" value={form.institucion_id} onChange={(e) => field('institucion_id', e.target.value)}>
                <option value="">Seleccionar institución...</option>
                {instituciones.map((i) => (
                  <option key={i.id} value={i.id}>{i.nombre}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-text-secondary mb-1.5 block">Programa</label>
              <select className="input" value={form.programa_id} onChange={(e) => field('programa_id', e.target.value)}>
                <option value="">Seleccionar programa...</option>
                {programas.map((p) => (
                  <option key={p.id} value={p.id}>{p.nombre}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-text-secondary mb-1.5 block">Título Obtenido *</label>
              <input
                className="input"
                placeholder="Ej: Ingeniero en Sistemas"
                value={form.titulo_obtenido}
                onChange={(e) => field('titulo_obtenido', e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-text-secondary mb-1.5 block">Fecha Inicio</label>
              <input type="date" className="input" value={form.fecha_inicio} onChange={(e) => field('fecha_inicio', e.target.value)} />
            </div>
            <div>
              <label className="text-xs text-text-secondary mb-1.5 block">Fecha Fin</label>
              <input type="date" className="input" value={form.fecha_fin} onChange={(e) => field('fecha_fin', e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-text-secondary mb-1.5 block">Número de Cédula</label>
              <input className="input" placeholder="12345678" value={form.numero_cedula} onChange={(e) => field('numero_cedula', e.target.value)} />
            </div>
            <div>
              <label className="text-xs text-text-secondary mb-1.5 block">Menciones</label>
              <input className="input" placeholder="Ej: Cum Laude" value={form.menciones} onChange={(e) => field('menciones', e.target.value)} />
            </div>
          </div>

          <div>
            <label className="text-xs text-text-secondary mb-1.5 block">Título de Tesis</label>
            <input className="input" placeholder="Título de tesis (opcional)" value={form.titulo_tesis} onChange={(e) => field('titulo_tesis', e.target.value)} />
          </div>

          <button onClick={handleSubmit} disabled={loading} className="btn-primary w-full">
            {loading ? 'Creando y propagando...' : 'Crear Transacción'}
          </button>
        </div>

        {/* Pending list */}
        <div className="col-span-2 card p-5">
          <h2 className="font-display font-semibold text-white mb-4 flex items-center gap-2">
            <Zap size={16} className="text-warning" />
            Mempool ({pending.length})
          </h2>
          {pending.length === 0 ? (
            <div className="text-center py-8 text-text-secondary">
              <Zap size={28} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm">Sin transacciones pendientes</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
              {pending.map((tx) => (
                <div key={tx.id} className="bg-bg border border-border rounded-lg p-3 slide-in">
                  <p className="text-sm font-semibold text-white truncate">{tx.titulo_obtenido}</p>
                  <p className="text-xs text-text-secondary mt-1">
                    Origen: <span className="text-accent font-mono">{tx.node_origin}</span>
                  </p>
                  <p className="text-xs font-mono text-text-muted mt-1 truncate">{tx.id}</p>
                  {tx.fecha_fin && (
                    <p className="text-xs text-text-secondary mt-1">Egreso: {tx.fecha_fin}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
