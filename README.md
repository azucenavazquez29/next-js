# 🔗 Blockchain Node — Red Académica

Nodo completo de blockchain en **Next.js 14** para gestión de grados académicos distribuidos. Cada integrante del equipo corre su propia instancia conectada via **ZeroTier**.

---

## 🚀 Setup Rápido

### 1. Instalar dependencias
```bash
npm install
```

### 2. Configurar el nodo
Edita `.env.local` con tus datos:

```env
# Cambia por cada nodo del equipo:
NEXT_PUBLIC_NODE_ID=nodo-1          # nodo-1, nodo-2, nodo-3
NEXT_PUBLIC_NODE_PORT=8001          # 8001, 8002, 8003
NEXT_PUBLIC_NODE_NAME="Nodo 1"

# Pon tu IP de ZeroTier:
NEXT_PUBLIC_ZEROTIER_IP=192.168.191.XXX
NEXT_PUBLIC_NODE_URL=http://192.168.191.XXX:8001
```

### 3. Ejecutar el schema en Supabase
- Ve a tu proyecto Supabase → **SQL Editor**
- Copia y ejecuta el contenido de `supabase/schema.sql`

### 4. Levantar el servidor
```bash
npm run dev -- -p 8001   # Nodo 1
npm run dev -- -p 8002   # Nodo 2
npm run dev -- -p 8003   # Nodo 3
```

---

## 🌐 ZeroTier — Conectar nodos

```bash
# Instalar ZeroTier
curl -s https://install.zerotier.com | sudo bash

# Unirse a la red del equipo
sudo zerotier-cli join <NETWORK_ID>

# Ver tu IP de ZeroTier
zerotier-cli listnetworks
```

---

## 📡 API REST — Endpoints

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/chain` | Obtener cadena completa |
| POST | `/api/mine` | Minar bloque con transacciones pendientes |
| GET | `/api/transactions` | Listar mempool |
| POST | `/api/transactions` | Nueva transacción (auto-propagada) |
| GET | `/api/nodes` | Listar nodos registrados |
| POST | `/api/nodes` | Registrar nuevo nodo |
| GET | `/api/nodes/resolve` | Consenso (cadena más larga) |
| POST | `/api/blocks/receive` | Recibir bloque propagado |
| GET | `/api/ping` | Health check |
| GET | `/api/docs` | Spec OpenAPI JSON |

### Documentación interactiva (Swagger)
Visita: `http://localhost:8001/api/docs/ui`

---

## 🔄 Flujo de trabajo (Fases del proyecto)

### Fase 1 — Setup
```bash
# Cada integrante levanta su nodo en su puerto
npm run dev -- -p 800X
```

### Fase 2 — Registro de nodos
Desde el dashboard → **Red P2P** → Registrar:
```
http://192.168.191.102:8002   # IP ZeroTier del compañero
```
O via API:
```bash
curl -X POST http://localhost:8001/api/nodes \
  -H "Content-Type: application/json" \
  -d '{"url": "http://192.168.191.102:8002", "name": "Nodo 2"}'
```

### Fase 3 — Pruebas de red
```bash
# Crear transacción en Nodo A (se propaga automáticamente)
curl -X POST http://localhost:8001/api/transactions \
  -H "Content-Type: application/json" \
  -d '{
    "persona_id": "uuid-persona",
    "institucion_id": "uuid-inst",
    "titulo_obtenido": "Ingeniero en Sistemas",
    "fecha_fin": "2024-06-01"
  }'

# Minar en Nodo A (el bloque se propaga a Nodo B y C)
curl -X POST http://localhost:8001/api/mine

# Verificar en Nodo B
curl http://localhost:8002/api/chain
```

### Fase 4 — Consenso
```bash
# Provocar conflicto: minar en dos nodos simultáneamente
# Luego resolver con:
curl http://localhost:8001/api/nodes/resolve
```

---

## 🏗️ Estructura del Proyecto

```
src/
├── app/
│   ├── api/
│   │   ├── chain/          # GET  /api/chain
│   │   ├── mine/           # POST /api/mine
│   │   ├── transactions/   # GET/POST /api/transactions
│   │   ├── nodes/          # GET/POST /api/nodes
│   │   │   └── resolve/    # GET /api/nodes/resolve
│   │   ├── blocks/
│   │   │   └── receive/    # POST /api/blocks/receive
│   │   ├── data/           # Catálogos Supabase
│   │   ├── logs/           # Logs del nodo
│   │   ├── ping/           # Health check
│   │   └── docs/           # OpenAPI spec + Swagger UI
│   └── dashboard/          # Frontend
│       ├── page.tsx         # Dashboard principal
│       ├── transactions/    # Crear transacciones
│       ├── grados/          # Ver grados minados
│       ├── network/         # Gestión de nodos
│       └── data/            # Catálogos
├── components/
│   ├── blockchain/          # BlockCard, MineButton
│   ├── network/             # NodeStatusBadge
│   └── ui/                  # Sidebar, LogViewer, StatCard
├── lib/
│   ├── blockchain.ts        # SHA256, PoW, validación
│   ├── store.ts             # Estado en memoria del nodo
│   ├── supabase.ts          # Cliente Supabase
│   └── logger.ts            # Sistema de logs
└── types/                   # TypeScript types
```

---

## 🔐 Lógica Blockchain

### Cálculo de Hash
```
hash = SHA256(index + timestamp + transactions + previousHash + nonce)
```

### Proof of Work
El hash debe iniciar con N ceros (configurable con `NEXT_PUBLIC_DIFFICULTY`):
```
"000abc123..." ✅  (difficulty=3)
"00abc1234..." ❌
```

### Hash de Grado Académico
```
hash = SHA256(persona_id + institucion_id + titulo_obtenido + fecha_fin + hash_anterior + nonce)
```

---

## 📊 Base de Datos (Supabase)

Las tablas ya están configuradas. El schema está en `supabase/schema.sql`.

| Tabla | Descripción |
|-------|-------------|
| `personas` | Datos de los graduados |
| `instituciones` | Universidades/escuelas |
| `niveles_grado` | Técnico, Licenciatura, etc. |
| `programas` | Carreras con nivel |
| `grados` | **Bloques blockchain** (tabla principal) |
| `bloques` | Bloques minados persistidos |
| `transacciones_pendientes` | Mempool persistido |

---

## 🛠️ Stack Tecnológico

- **Framework**: Next.js 14 (App Router)
- **Lenguaje**: TypeScript
- **Base de datos**: Supabase (PostgreSQL)
- **Criptografía**: crypto-js (SHA256)
- **Red P2P**: ZeroTier
- **UI**: Tailwind CSS + Lucide icons
- **HTTP**: Axios
- **Documentación**: OpenAPI 3.0 + Swagger UI

---

## 🔧 Variables de Entorno

| Variable | Descripción | Ejemplo |
|----------|-------------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto Supabase | `https://xxx.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clave anónima de Supabase | `sb_publishable_...` |
| `SUPABASE_SERVICE_ROLE_KEY` | Clave de servicio (server-side) | `eyJh...` |
| `NEXT_PUBLIC_NODE_ID` | ID único del nodo | `nodo-1` |
| `NEXT_PUBLIC_NODE_PORT` | Puerto del servidor | `8001` |
| `NEXT_PUBLIC_NODE_NAME` | Nombre descriptivo | `"Nodo 1 - Juan"` |
| `NEXT_PUBLIC_ZEROTIER_IP` | IP en la red ZeroTier | `192.168.191.100` |
| `NEXT_PUBLIC_NODE_URL` | URL pública del nodo | `http://192.168.191.100:8001` |
| `NEXT_PUBLIC_DIFFICULTY` | Ceros del PoW | `3` |
# next-js
