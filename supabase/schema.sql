-- =============================================
-- SCHEMA BLOCKCHAIN ACADÉMICO — Supabase
-- Ejecuta este script en el SQL Editor de Supabase
-- =============================================

-- 1. Personas
CREATE TABLE IF NOT EXISTS personas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre VARCHAR(100) NOT NULL,
  apellido_paterno VARCHAR(100) NOT NULL,
  apellido_materno VARCHAR(100),
  curp VARCHAR(18) UNIQUE,
  correo VARCHAR(150),
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Instituciones
CREATE TABLE IF NOT EXISTS instituciones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre VARCHAR(255) NOT NULL,
  pais VARCHAR(100),
  estado VARCHAR(100),
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Niveles de grado
CREATE TABLE IF NOT EXISTS niveles_grado (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(50) NOT NULL
);

INSERT INTO niveles_grado (nombre) VALUES
  ('Técnico'),
  ('Licenciatura'),
  ('Maestría'),
  ('Doctorado'),
  ('Especialidad')
ON CONFLICT DO NOTHING;

-- 4. Programas académicos
CREATE TABLE IF NOT EXISTS programas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre VARCHAR(255) NOT NULL,
  nivel_grado_id INT REFERENCES niveles_grado(id),
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Grados (tabla principal blockchain)
CREATE TABLE IF NOT EXISTS grados (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  persona_id UUID REFERENCES personas(id) ON DELETE CASCADE,
  institucion_id UUID REFERENCES instituciones(id),
  programa_id UUID REFERENCES programas(id),
  fecha_inicio DATE,
  fecha_fin DATE,
  titulo_obtenido VARCHAR(255) NOT NULL,
  numero_cedula VARCHAR(50),
  titulo_tesis TEXT,
  menciones VARCHAR(100),
  -- Campos blockchain
  hash_actual TEXT NOT NULL,
  hash_anterior TEXT,
  nonce INTEGER,
  firmado_por VARCHAR(255),
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. Bloques minados
CREATE TABLE IF NOT EXISTS bloques (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bloque_index INTEGER NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL,
  hash_actual TEXT NOT NULL UNIQUE,
  hash_anterior TEXT NOT NULL,
  nonce INTEGER NOT NULL,
  mined_by VARCHAR(100),
  transactions JSONB,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 7. Transacciones pendientes
CREATE TABLE IF NOT EXISTS transacciones_pendientes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  persona_id UUID,
  institucion_id UUID,
  programa_id UUID,
  titulo_obtenido VARCHAR(255) NOT NULL,
  fecha_inicio DATE,
  fecha_fin DATE,
  numero_cedula VARCHAR(50),
  titulo_tesis TEXT,
  menciones VARCHAR(100),
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'mined')),
  node_origin VARCHAR(100),
  bloque_id UUID REFERENCES bloques(id),
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- DATOS DE EJEMPLO (opcional)
-- =============================================

INSERT INTO instituciones (nombre, pais, estado) VALUES
  ('Universidad Nacional Autónoma de México', 'México', 'Ciudad de México'),
  ('Instituto Tecnológico de Monterrey', 'México', 'Nuevo León'),
  ('Universidad de Guadalajara', 'México', 'Jalisco')
ON CONFLICT DO NOTHING;

INSERT INTO programas (nombre, nivel_grado_id) VALUES
  ('Ingeniería en Sistemas Computacionales', 2),
  ('Licenciatura en Informática', 2),
  ('Maestría en Ciencias de la Computación', 3),
  ('Doctorado en Inteligencia Artificial', 4)
ON CONFLICT DO NOTHING;

-- =============================================
-- RLS (Row Level Security) — Habilitar acceso público para el nodo
-- =============================================
ALTER TABLE personas ENABLE ROW LEVEL SECURITY;
ALTER TABLE instituciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE niveles_grado ENABLE ROW LEVEL SECURITY;
ALTER TABLE programas ENABLE ROW LEVEL SECURITY;
ALTER TABLE grados ENABLE ROW LEVEL SECURITY;
ALTER TABLE bloques ENABLE ROW LEVEL SECURITY;
ALTER TABLE transacciones_pendientes ENABLE ROW LEVEL SECURITY;

-- Políticas permisivas para el nodo (en producción, restringir por rol)
CREATE POLICY "allow_all_personas" ON personas FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all_instituciones" ON instituciones FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all_niveles" ON niveles_grado FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all_programas" ON programas FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all_grados" ON grados FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all_bloques" ON bloques FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all_transacciones" ON transacciones_pendientes FOR ALL USING (true) WITH CHECK (true);
