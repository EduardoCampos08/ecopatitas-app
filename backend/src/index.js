require('dotenv').config();
const express = require('express');
const cors = require('cors');
const loyaltyRoutes = require('./routes/loyalty');

const app = express();
const PORT = process.env.PORT || 4000;

const normalizeOrigin = (url) => String(url || '').trim().replace(/\/+$/, '');

// Soporta una o varias URLs en FRONTEND_URL separadas por coma (ej. dominio propio + Vercel)
const envOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map(normalizeOrigin)
  .filter(Boolean);

const localOrigins =
  process.env.NODE_ENV === 'production'
    ? []
    : ['http://localhost:5173', 'http://127.0.0.1:5173'];

const allowedOrigins = Array.from(new Set([...localOrigins, ...envOrigins]));

if (process.env.NODE_ENV === 'production' && envOrigins.length === 0) {
  console.warn(
    'AVISO: FRONTEND_URL no esta definida en produccion. Las peticiones desde el navegador seran bloqueadas por CORS.'
  );
}

app.use(
  cors({
    origin: (origin, callback) => {
      // Permite peticiones sin cabecera Origin (health checks de Render, curl, servidor a servidor)
      if (!origin) return callback(null, true);

      const cleanOrigin = normalizeOrigin(origin);
      if (allowedOrigins.includes(cleanOrigin)) {
        return callback(null, true);
      }

      console.warn(`CORS bloqueado para origen no permitido: ${origin}`);
      return callback(null, false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json());

// Ruta de salud para Render (Keep-alive / Health check)
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'EcoPatitas API',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/loyalty', loyaltyRoutes);

app.listen(PORT, () => {
  console.log(`EcoPatitas Backend corriendo en http://localhost:${PORT}`);
  console.log(`Origenes CORS permitidos: ${allowedOrigins.join(', ') || '(ninguno)'}`);
});
