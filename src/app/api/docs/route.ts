import { NextResponse } from 'next/server'

const spec = {
  openapi: '3.0.0',
  info: {
    title: 'Blockchain Node API',
    version: '1.0.0',
    description: 'API REST para nodo de la red blockchain académica. Gestiona la cadena de bloques, transacciones de grados académicos y comunicación entre nodos via ZeroTier.',
    contact: { name: 'Red Blockchain Académica' },
  },
  servers: [{ url: process.env.NEXT_PUBLIC_NODE_URL || 'http://localhost:8001', description: 'Este nodo' }],
  tags: [
    { name: 'Chain', description: 'Consulta de la cadena de bloques' },
    { name: 'Mine', description: 'Minado de bloques' },
    { name: 'Transactions', description: 'Gestión de transacciones pendientes' },
    { name: 'Nodes', description: 'Registro y gestión de nodos P2P' },
    { name: 'Blocks', description: 'Recepción de bloques propagados' },
    { name: 'Data', description: 'Catálogos de personas, instituciones y programas' },
  ],
  paths: {
    '/api/chain': {
      get: {
        tags: ['Chain'],
        summary: 'Obtener la cadena de bloques completa',
        responses: {
          200: {
            description: 'Cadena de bloques del nodo',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    chain: { type: 'array', items: { $ref: '#/components/schemas/Block' } },
                    length: { type: 'integer' },
                    node_id: { type: 'string' },
                    node_name: { type: 'string' },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/mine': {
      post: {
        tags: ['Mine'],
        summary: 'Minar un nuevo bloque con las transacciones pendientes',
        description: 'Ejecuta Proof of Work, genera un bloque, lo añade a la cadena y lo propaga a todos los nodos registrados.',
        responses: {
          200: {
            description: 'Bloque minado exitosamente',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: { type: 'string' },
                    block: { $ref: '#/components/schemas/Block' },
                    node_id: { type: 'string' },
                    propagation: { type: 'array' },
                  },
                },
              },
            },
          },
          400: { description: 'Sin transacciones pendientes' },
        },
      },
    },
    '/api/transactions': {
      get: {
        tags: ['Transactions'],
        summary: 'Listar transacciones pendientes (mempool)',
        responses: {
          200: {
            description: 'Lista de transacciones pendientes',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    transactions: { type: 'array', items: { $ref: '#/components/schemas/Transaction' } },
                    count: { type: 'integer' },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ['Transactions'],
        summary: 'Crear nueva transacción de grado académico',
        description: 'Crea una transacción, la persiste localmente y la propaga a todos los nodos registrados.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/TransactionRequest' },
            },
          },
        },
        responses: {
          200: { description: 'Transacción creada y propagada' },
          400: { description: 'Campos requeridos faltantes' },
        },
      },
    },
    '/api/nodes': {
      get: {
        tags: ['Nodes'],
        summary: 'Listar nodos registrados en la red',
        responses: {
          200: {
            description: 'Lista de nodos',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    nodes: { type: 'array', items: { $ref: '#/components/schemas/Node' } },
                    count: { type: 'integer' },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ['Nodes'],
        summary: 'Registrar un nuevo nodo en la red',
        description: 'Registra un nodo por URL (IP ZeroTier), verifica su disponibilidad y realiza registro mutuo.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['url'],
                properties: {
                  url: { type: 'string', example: 'http://192.168.191.100:8002' },
                  name: { type: 'string', example: 'Nodo 2 - Compañero' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Nodo registrado exitosamente' },
          400: { description: 'URL requerida' },
        },
      },
    },
    '/api/nodes/resolve': {
      get: {
        tags: ['Nodes'],
        summary: 'Resolver conflictos de consenso',
        description: 'Consulta las cadenas de todos los nodos y adopta la válida más larga (algoritmo de consenso).',
        responses: {
          200: {
            description: 'Resultado del consenso',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: { type: 'string' },
                    replaced: { type: 'boolean' },
                    chain_length: { type: 'integer' },
                    winner_node: { type: 'string' },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/blocks/receive': {
      post: {
        tags: ['Blocks'],
        summary: 'Recibir un bloque propagado por otro nodo',
        description: 'Valida el bloque (hash, hash_anterior, Proof of Work) y si es válido lo añade a la cadena local.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: { block: { $ref: '#/components/schemas/Block' } },
              },
            },
          },
        },
        responses: {
          200: { description: 'Bloque aceptado o rechazado' },
          400: { description: 'Bloque inválido' },
        },
      },
    },
    '/api/ping': {
      get: {
        tags: ['Nodes'],
        summary: 'Health check del nodo',
        responses: {
          200: {
            description: 'Estado del nodo',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string' },
                    node_id: { type: 'string' },
                    chain_length: { type: 'integer' },
                    pending_transactions: { type: 'integer' },
                    registered_nodes: { type: 'integer' },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/data/personas': {
      get: { tags: ['Data'], summary: 'Listar personas', responses: { 200: { description: 'Lista de personas' } } },
      post: { tags: ['Data'], summary: 'Crear persona', requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/PersonaRequest' } } } }, responses: { 200: { description: 'Persona creada' } } },
    },
    '/api/data/instituciones': {
      get: { tags: ['Data'], summary: 'Listar instituciones', responses: { 200: { description: 'Lista de instituciones' } } },
      post: { tags: ['Data'], summary: 'Crear institución', requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/InstitucionRequest' } } } }, responses: { 200: { description: 'Institución creada' } } },
    },
    '/api/data/programas': {
      get: { tags: ['Data'], summary: 'Listar programas académicos', responses: { 200: { description: 'Lista de programas' } } },
      post: { tags: ['Data'], summary: 'Crear programa', requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/ProgramaRequest' } } } }, responses: { 200: { description: 'Programa creado' } } },
    },
    '/api/data/grados': {
      get: { tags: ['Data'], summary: 'Listar grados académicos minados en la blockchain', responses: { 200: { description: 'Lista de grados con joins' } } },
    },
  },
  components: {
    schemas: {
      Block: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          index: { type: 'integer' },
          timestamp: { type: 'string', format: 'date-time' },
          transactions: { type: 'array' },
          proof: { type: 'integer' },
          hash_actual: { type: 'string', description: 'SHA256 del bloque' },
          hash_anterior: { type: 'string' },
          nonce: { type: 'integer' },
          mined_by: { type: 'string' },
        },
      },
      Transaction: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          persona_id: { type: 'string', format: 'uuid' },
          institucion_id: { type: 'string', format: 'uuid' },
          programa_id: { type: 'string', format: 'uuid' },
          titulo_obtenido: { type: 'string' },
          fecha_inicio: { type: 'string', format: 'date' },
          fecha_fin: { type: 'string', format: 'date' },
          numero_cedula: { type: 'string' },
          titulo_tesis: { type: 'string' },
          menciones: { type: 'string' },
          status: { type: 'string', enum: ['pending', 'mined'] },
          node_origin: { type: 'string' },
        },
      },
      Node: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          url: { type: 'string' },
          name: { type: 'string' },
          port: { type: 'integer' },
          zerotier_ip: { type: 'string' },
          status: { type: 'string', enum: ['online', 'offline', 'unknown'] },
          chain_length: { type: 'integer' },
          last_seen: { type: 'string', format: 'date-time' },
        },
      },
      TransactionRequest: {
        type: 'object',
        required: ['persona_id', 'institucion_id', 'titulo_obtenido'],
        properties: {
          persona_id: { type: 'string', format: 'uuid' },
          institucion_id: { type: 'string', format: 'uuid' },
          programa_id: { type: 'string', format: 'uuid' },
          titulo_obtenido: { type: 'string', example: 'Ingeniero en Sistemas' },
          fecha_inicio: { type: 'string', format: 'date' },
          fecha_fin: { type: 'string', format: 'date' },
          numero_cedula: { type: 'string' },
          titulo_tesis: { type: 'string' },
          menciones: { type: 'string' },
        },
      },
      PersonaRequest: {
        type: 'object',
        required: ['nombre', 'apellido_paterno'],
        properties: {
          nombre: { type: 'string' },
          apellido_paterno: { type: 'string' },
          apellido_materno: { type: 'string' },
          curp: { type: 'string' },
          correo: { type: 'string', format: 'email' },
        },
      },
      InstitucionRequest: {
        type: 'object',
        required: ['nombre'],
        properties: {
          nombre: { type: 'string' },
          pais: { type: 'string' },
          estado: { type: 'string' },
        },
      },
      ProgramaRequest: {
        type: 'object',
        required: ['nombre'],
        properties: {
          nombre: { type: 'string' },
          nivel_grado_id: { type: 'integer' },
        },
      },
    },
  },
}

export async function GET() {
  return NextResponse.json(spec)
}
