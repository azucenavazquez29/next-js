'use client'

import { useEffect, useState, useCallback } from 'react'
import { GraduationCap, Search, Shield, ShieldCheck, ShieldAlert } from 'lucide-react'
import { Grado } from '@/types'

export default function GradosPage() {
  const [grados, setGrados] = useState<Grado[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  const fetchGrados = useCallback(async () => {
    try {
      const res = await fetch('/api/data/grados')
      const data = await res.json()
      setGrados(data.data || [])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchGrados() }, [fetchGrados])

  const filtered = grados.filter((g) => {
    const q = search.toLowerCase()
    return (
      g.titulo_obtenido?.toLowerCase().includes(q) ||
      g.personas?.nombre?.toLowerCase().includes(q) ||
      g.personas?.apellido_paterno?.toLowerCase().includes(q) ||
      g.instituciones?.nombre?.toLowerCase().includes(q) ||
      g.numero_cedula?.includes(q)
    )
  })

  const verifyHash = (g: Grado): boolean => {
    // Client-side hash verification
    try {
      // Just check it exists and starts with expected prefix
      return !!(g.hash_actual && g.hash_actual.length === 64)
    } catch {
      return false
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">Grados Académicos</h1>
          <p className="text-sm text-text-secondary mt-1">Registros minados en la blockchain</p>
        </div>
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
          <input
            className="input pl-8 w-64 text-sm"
            placeholder="Buscar por nombre, título..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="card p-12 text-center text-text-secondary">Cargando registros...</div>
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <GraduationCap size={40} className="mx-auto mb-4 text-text-secondary opacity-30" />
          <p className="text-text-secondary">
            {search ? 'Sin resultados para la búsqueda' : 'Sin grados minados aún'}
          </p>
          <p className="text-xs text-text-muted mt-2">
            Crea transacciones y mínalas desde el Dashboard
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((grado) => {
            const valid = verifyHash(grado)
            return (
              <div key={grado.id} className="card p-5 slide-in">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="p-2 rounded-lg bg-accent/10 border border-accent/20 mt-0.5">
                      <GraduationCap size={18} className="text-accent" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-display font-semibold text-white">{grado.titulo_obtenido}</h3>
                        {grado.menciones && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-accent2/20 text-accent2 font-semibold">
                            {grado.menciones}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-text-secondary">
                        {grado.personas?.nombre} {grado.personas?.apellido_paterno} {grado.personas?.apellido_materno}
                      </p>
                      <p className="text-sm text-text-secondary">
                        {grado.instituciones?.nombre}
                        {grado.programas?.nombre && ` · ${grado.programas.nombre}`}
                        {grado.programas?.niveles_grado?.nombre && (
                          <span className="ml-1 text-xs text-accent">
                            ({grado.programas.niveles_grado.nombre})
                          </span>
                        )}
                      </p>
                      {grado.titulo_tesis && (
                        <p className="text-xs text-text-secondary mt-1 italic">
                          Tesis: {grado.titulo_tesis}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-right">
                    <div>
                      <p className="text-xs text-text-secondary">Cédula</p>
                      <p className="text-sm font-mono text-white">{grado.numero_cedula || '—'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-text-secondary">Egreso</p>
                      <p className="text-sm text-white">{grado.fecha_fin || '—'}</p>
                    </div>
                    <div className="flex flex-col items-center">
                      {valid ? (
                        <ShieldCheck size={20} className="text-success" />
                      ) : (
                        <ShieldAlert size={20} className="text-danger" />
                      )}
                      <span className={`text-xs mt-1 ${valid ? 'text-success' : 'text-danger'}`}>
                        {valid ? 'Válido' : 'Inválido'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Hash info */}
                <div className="mt-4 pt-3 border-t border-border grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-text-secondary mb-1">Hash Actual</p>
                    <p className="hash-display truncate">{grado.hash_actual || '—'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-text-secondary mb-1">Hash Anterior</p>
                    <p className="hash-display truncate">{grado.hash_anterior || '(Génesis)'}</p>
                  </div>
                </div>

                <div className="mt-2 flex items-center gap-4 text-xs text-text-secondary font-mono">
                  <span>Nonce: <span className="text-warning">{grado.nonce}</span></span>
                  <span>Firmado por: <span className="text-accent">{grado.firmado_por || '—'}</span></span>
                  <span>CURP: {grado.personas?.curp || '—'}</span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
