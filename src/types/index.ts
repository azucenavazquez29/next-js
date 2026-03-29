export interface Block {
  id: string
  index: number
  timestamp: string
  transactions: Transaction[]
  proof: number
  hash_actual: string
  hash_anterior: string
  nonce: number
  mined_by: string
  created_at?: string
}

export interface Transaction {
  id: string
  persona_id: string
  institucion_id: string
  programa_id: string
  titulo_obtenido: string
  fecha_inicio: string
  fecha_fin: string
  numero_cedula?: string
  titulo_tesis?: string
  menciones?: string
  status: 'pending' | 'mined'
  node_origin: string
  created_at?: string
}

export interface Node {
  id: string
  url: string
  name: string
  port: number
  zerotier_ip: string
  status: 'online' | 'offline' | 'unknown'
  last_seen?: string
  chain_length?: number
}

export interface Persona {
  id: string
  nombre: string
  apellido_paterno: string
  apellido_materno?: string
  curp?: string
  correo?: string
}

export interface Institucion {
  id: string
  nombre: string
  pais?: string
  estado?: string
}

export interface Programa {
  id: string
  nombre: string
  nivel_grado_id: number
  nivel?: string
}

export interface NivelGrado {
  id: number
  nombre: string
}

export interface Grado {
  id: string
  persona_id: string
  institucion_id: string
  programa_id: string
  fecha_inicio?: string
  fecha_fin?: string
  titulo_obtenido: string
  numero_cedula?: string
  titulo_tesis?: string
  menciones?: string
  hash_actual: string
  hash_anterior?: string
  nonce: number
  firmado_por?: string
  created_at?: string
  personas?: Persona
  instituciones?: Institucion
  programas?: Programa & { niveles_grado?: NivelGrado }
}

export interface ChainResponse {
  chain: Block[]
  length: number
  node_id: string
}

export interface NodeRegisterRequest {
  url: string
  name?: string
}

export interface MineResponse {
  message: string
  block: Block
  node_id: string
}

export interface TransactionRequest {
  persona_id: string
  institucion_id: string
  programa_id: string
  titulo_obtenido: string
  fecha_inicio: string
  fecha_fin: string
  numero_cedula?: string
  titulo_tesis?: string
  menciones?: string
}

export interface Log {
  id: string
  timestamp: string
  level: 'info' | 'warn' | 'error' | 'success'
  message: string
  data?: Record<string, unknown>
}
