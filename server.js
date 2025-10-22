const express = require('express');
const Database = require('better-sqlite3');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// DB setup
const dbFile = path.join(__dirname, 'database.db');
const db = new Database(dbFile);

// Create tables
db.prepare(`
  CREATE TABLE IF NOT EXISTS estudiantes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    correo TEXT,
    grado TEXT,
    fecha_registro TEXT DEFAULT CURRENT_TIMESTAMP
  )
`).run();

db.prepare(`
  CREATE TABLE IF NOT EXISTS notas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    estudiante_id INTEGER NOT NULL,
    valor REAL NOT NULL,
    tipo_evaluacion TEXT,
    fecha TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(estudiante_id) REFERENCES estudiantes(id) ON DELETE CASCADE
  )
`).run();

/* ---------- Estudiantes ---------- */
// Crear
app.post('/api/estudiantes', (req, res) => {
  const { nombre, correo, grado } = req.body;
  if (!nombre || nombre.trim() === '') return res.status(400).json({ error: 'Nombre obligatorio' });
  const info = db.prepare('INSERT INTO estudiantes (nombre, correo, grado) VALUES (?, ?, ?)').run(nombre.trim(), correo || null, grado || null);
  const estudiante = db.prepare('SELECT * FROM estudiantes WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(estudiante);
});

// Listar (con búsqueda opcional por nombre o grado)
app.get('/api/estudiantes', (req, res) => {
  const { q, grado } = req.query;
  if (q) {
    const rows = db.prepare('SELECT * FROM estudiantes WHERE nombre LIKE ? ORDER BY fecha_registro DESC').all(`%${q}%`);
    return res.json(rows);
  }
  if (grado) {
    const rows = db.prepare('SELECT * FROM estudiantes WHERE grado = ? ORDER BY fecha_registro DESC').all(grado);
    return res.json(rows);
  }
  const rows = db.prepare('SELECT * FROM estudiantes ORDER BY fecha_registro DESC').all();
  res.json(rows);
});

// Obtener por id
app.get('/api/estudiantes/:id', (req, res) => {
  const e = db.prepare('SELECT * FROM estudiantes WHERE id = ?').get(req.params.id);
  if (!e) return res.status(404).json({ error: 'Estudiante no encontrado' });
  res.json(e);
});

// Editar
app.put('/api/estudiantes/:id', (req, res) => {
  const { nombre, correo, grado } = req.body;
  const id = req.params.id;
  const existe = db.prepare('SELECT id FROM estudiantes WHERE id = ?').get(id);
  if (!existe) return res.status(404).json({ error: 'Estudiante no encontrado' });
  db.prepare('UPDATE estudiantes SET nombre = ?, correo = ?, grado = ? WHERE id = ?').run(nombre, correo, grado, id);
  const actualizado = db.prepare('SELECT * FROM estudiantes WHERE id = ?').get(id);
  res.json(actualizado);
});

// Eliminar
app.delete('/api/estudiantes/:id', (req, res) => {
  const id = req.params.id;
  db.prepare('DELETE FROM notas WHERE estudiante_id = ?').run(id);
  db.prepare('DELETE FROM estudiantes WHERE id = ?').run(id);
  res.json({ ok: true });
});

/* ---------- Notas ---------- */
// Crear nota
app.post('/api/notas', (req, res) => {
  const { estudiante_id, valor, tipo_evaluacion } = req.body;
  const v = Number(valor);
  if (!estudiante_id) return res.status(400).json({ error: 'estudiante_id obligatorio' });
  if (Number.isNaN(v) || v < 0 || v > 5) return res.status(400).json({ error: 'valor debe ser número entre 0 y 5' });
  const existe = db.prepare('SELECT id FROM estudiantes WHERE id = ?').get(estudiante_id);
  if (!existe) return res.status(404).json({ error: 'Estudiante no encontrado' });
  const info = db.prepare('INSERT INTO notas (estudiante_id, valor, tipo_evaluacion) VALUES (?, ?, ?)').run(estudiante_id, v, tipo_evaluacion || null);
  const nota = db.prepare('SELECT n.*, e.nombre as estudiante_nombre FROM notas n JOIN estudiantes e ON n.estudiante_id = e.id WHERE n.id = ?').get(info.lastInsertRowid);
  res.status(201).json(nota);
});

// Listar notas (opcional: ?estudiante_id=)
app.get('/api/notas', (req, res) => {
  const { estudiante_id } = req.query;
  if (estudiante_id) {
    const rows = db.prepare('SELECT * FROM notas WHERE estudiante_id = ? ORDER BY fecha DESC').all(estudiante_id);
    return res.json(rows);
  }
  const rows = db.prepare('SELECT n.*, e.nombre as estudiante_nombre FROM notas n JOIN estudiantes e ON n.estudiante_id = e.id ORDER BY n.fecha DESC').all();
  res.json(rows);
});

// Promedio por estudiante
app.get('/api/estudiantes/:id/promedio', (req, res) => {
  const id = req.params.id;
  const row = db.prepare('SELECT AVG(valor) as promedio FROM notas WHERE estudiante_id = ?').get(id);
  res.json({ promedio: row ? row.promedio : null });
});

// Eliminar nota
app.delete('/api/notas/:id', (req, res) => {
  db.prepare('DELETE FROM notas WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// Ruta de salud
app.get('/api/ping', (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Backend: http://localhost:${PORT}`));
