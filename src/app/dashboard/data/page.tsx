'use client'

import { useEffect, useState, useCallback } from 'react'
import { Users, Building2, BookOpen, Plus, CheckCircle, XCircle } from 'lucide-react'
import { Persona, Institucion, Programa, NivelGrado } from '@/types'

type Tab = 'personas' | 'instituciones' | 'programas'

export default function DataPage() {
  const [tab, setTab] = useState<Tab>('personas')
  const [personas, setPersonas] = useState<Persona[]>([])
  const [instituciones, setInstituciones] = useState<Institucion[]>([])
  const [programas, setProgramas] = useState<Programa[]>([])
  const [niveles, setNiveles] = useState<NivelGrado[]>([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const [personaForm, setPersonaForm] = useState({ nombre: '', apellido_paterno: '', apellido_materno: '', curp: '', correo: '' })
  const [instForm, setInstForm] = useState({ nombre: '', pais: 'México', estado: '' })
  const [progForm, setProgForm] = useState({ nombre: '', nivel_grado_id: '' })

  const fetchAll = useCallback(async () => {
    const [pRes, iRes, prRes, nRes] = await Promise.all([
      fetch('/api/data/personas'),
      fetch('/api/data/instituciones'),
      fetch('/api/data/programas'),
      fetch('/api/data/niveles'),
    ])
    const pData = await pRes.json()
    const iData = await iRes.json()
    const prData = await prRes.json()
    const nData = await nRes.json()
    setPersonas(pData.data || [])
    setInstituciones(iData.data || [])
    setProgramas(prData.data || [])
    setNiveles(nData.data || [])
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text })
    setTimeout(() => setMessage(null), 3000)
  }

  const handlePersona = async () => {
    if (!personaForm.nombre || !personaForm.apellido_paterno) return
    setLoading(true)
    try {
      const res = await fetch('/api/data/personas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(personaForm),
      })
      const data = await res.json()
      if (res.ok) {
        showMessage('success', 'Persona creada')
        setPersonaForm({ nombre: '', apellido_paterno: '', apellido_materno: '', curp: '', correo: '' })
        fetchAll()
      } else { showMessage('error', data.error) }
    } finally { setLoading(false) }
  }

  const handleInst = async () => {
    if (!instForm.nombre) return
    setLoading(true)
    try {
      const res = await fetch('/api/data/instituciones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(instForm),
      })
      const data = await res.json()
      if (res.ok) {
        showMessage('success', 'Institución creada')
        setInstForm({ nombre: '', pais: 'México', estado: '' })
        fetchAll()
      } else { showMessage('error', data.error) }
    } finally { setLoading(false) }
  }

  const handleProg = async () => {
    if (!progForm.nombre) return
    setLoading(true)
    try {
      const res = await fetch('/api/data/programas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...progForm, nivel_grado_id: progForm.nivel_grado_id ? parseInt(progForm.nivel_grado_id) : null }),
      })
      const data = await res.json()
      if (res.ok) {
        showMessage('success', 'Programa creado')
        setProgForm({ nombre: '', nivel_grado_id: '' })
        fetchAll()
      } else { showMessage('error', data.error) }
    } finally { setLoading(false) }
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl">
      <div>
        <h1 className="text-2xl font-display font-bold text-white">Catálogos</h1>
        <p className="text-sm text-text-secondary mt-1">Personas, Instituciones y Programas</p>
      </div>

      {message && (
        <div className={`slide-in p-3 rounded-lg text-sm font-medium border flex items-center gap-2 ${
          message.type === 'success' ? 'bg-success/10 border-success/30 text-success' : 'bg-danger/10 border-danger/30 text-danger'
        }`}>
          {message.type === 'success' ? <CheckCircle size={14} /> : <XCircle size={14} />}
          {message.text}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2">
        {([
          { id: 'personas', icon: <Users size={13} />, label: `Personas (${personas.length})` },
          { id: 'instituciones', icon: <Building2 size={13} />, label: `Instituciones (${instituciones.length})` },
          { id: 'programas', icon: <BookOpen size={13} />, label: `Programas (${programas.length})` },
        ] as const).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`tab flex items-center gap-1.5 ${tab === t.id ? 'active' : ''}`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* Personas */}
      {tab === 'personas' && (
        <div className="grid grid-cols-2 gap-6">
          <div className="card p-5 space-y-3">
            <h2 className="font-display font-semibold text-white flex items-center gap-2 mb-2">
              <Plus size={14} className="text-accent" /> Nueva Persona
            </h2>
            {(['nombre', 'apellido_paterno', 'apellido_materno', 'curp', 'correo'] as const).map((f) => (
              <div key={f}>
                <label className="text-xs text-text-secondary mb-1 block capitalize">
                  {f.replace(/_/g, ' ')}{['nombre', 'apellido_paterno'].includes(f) ? ' *' : ''}
                </label>
                <input
                  className="input text-sm"
                  placeholder={f === 'curp' ? 'AABB000101HXXXXX00' : f === 'correo' ? 'correo@email.com' : ''}
                  value={personaForm[f]}
                  onChange={(e) => setPersonaForm(p => ({ ...p, [f]: e.target.value }))}
                />
              </div>
            ))}
            <button onClick={handlePersona} disabled={loading} className="btn-primary w-full text-sm mt-2">
              Crear Persona
            </button>
          </div>
          <div className="card p-5">
            <h2 className="font-display font-semibold text-white mb-4 flex items-center gap-2">
              <Users size={14} className="text-accent" /> Personas ({personas.length})
            </h2>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {personas.map((p) => (
                <div key={p.id} className="bg-bg border border-border rounded-lg p-3">
                  <p className="text-sm text-white font-medium">{p.nombre} {p.apellido_paterno} {p.apellido_materno}</p>
                  <p className="text-xs text-text-secondary font-mono mt-0.5">{p.curp || 'Sin CURP'} · {p.correo || 'Sin correo'}</p>
                </div>
              ))}
              {personas.length === 0 && <p className="text-xs text-text-secondary text-center py-6">Sin personas registradas</p>}
            </div>
          </div>
        </div>
      )}

      {/* Instituciones */}
      {tab === 'instituciones' && (
        <div className="grid grid-cols-2 gap-6">
          <div className="card p-5 space-y-3">
            <h2 className="font-display font-semibold text-white flex items-center gap-2 mb-2">
              <Plus size={14} className="text-accent" /> Nueva Institución
            </h2>
            {(['nombre', 'pais', 'estado'] as const).map((f) => (
              <div key={f}>
                <label className="text-xs text-text-secondary mb-1 block capitalize">
                  {f}{f === 'nombre' ? ' *' : ''}
                </label>
                <input
                  className="input text-sm"
                  value={instForm[f]}
                  onChange={(e) => setInstForm(p => ({ ...p, [f]: e.target.value }))}
                />
              </div>
            ))}
            <button onClick={handleInst} disabled={loading} className="btn-primary w-full text-sm mt-2">
              Crear Institución
            </button>
          </div>
          <div className="card p-5">
            <h2 className="font-display font-semibold text-white mb-4 flex items-center gap-2">
              <Building2 size={14} className="text-accent" /> Instituciones ({instituciones.length})
            </h2>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {instituciones.map((i) => (
                <div key={i.id} className="bg-bg border border-border rounded-lg p-3">
                  <p className="text-sm text-white font-medium">{i.nombre}</p>
                  <p className="text-xs text-text-secondary mt-0.5">{i.pais} · {i.estado}</p>
                </div>
              ))}
              {instituciones.length === 0 && <p className="text-xs text-text-secondary text-center py-6">Sin instituciones registradas</p>}
            </div>
          </div>
        </div>
      )}

      {/* Programas */}
      {tab === 'programas' && (
        <div className="grid grid-cols-2 gap-6">
          <div className="card p-5 space-y-3">
            <h2 className="font-display font-semibold text-white flex items-center gap-2 mb-2">
              <Plus size={14} className="text-accent" /> Nuevo Programa
            </h2>
            <div>
              <label className="text-xs text-text-secondary mb-1 block">Nombre *</label>
              <input className="input text-sm" value={progForm.nombre} onChange={(e) => setProgForm(p => ({ ...p, nombre: e.target.value }))} />
            </div>
            <div>
              <label className="text-xs text-text-secondary mb-1 block">Nivel</label>
              <select className="input text-sm" value={progForm.nivel_grado_id} onChange={(e) => setProgForm(p => ({ ...p, nivel_grado_id: e.target.value }))}>
                <option value="">Sin nivel</option>
                {niveles.map((n) => (
                  <option key={n.id} value={n.id}>{n.nombre}</option>
                ))}
              </select>
            </div>
            <button onClick={handleProg} disabled={loading} className="btn-primary w-full text-sm mt-2">
              Crear Programa
            </button>
          </div>
          <div className="card p-5">
            <h2 className="font-display font-semibold text-white mb-4 flex items-center gap-2">
              <BookOpen size={14} className="text-accent" /> Programas ({programas.length})
            </h2>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {programas.map((p) => (
                <div key={p.id} className="bg-bg border border-border rounded-lg p-3">
                  <p className="text-sm text-white font-medium">{p.nombre}</p>
                  <p className="text-xs text-text-secondary mt-0.5">{p.nivel || 'Sin nivel'}</p>
                </div>
              ))}
              {programas.length === 0 && <p className="text-xs text-text-secondary text-center py-6">Sin programas registrados</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
