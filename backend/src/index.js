require('dotenv').config();
const express = require('express');
const cors = require('cors');
const loyaltyRoutes = require('./routes/loyalty');

const app = express();
const PORT = process.env.PORT || 4000;

const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(null, true); // Ajusta esto en producción estricta si deseas bloquear otros orígenes
    }
  },
  credentials: true
}));

app.use(express.json());

// Ruta de salud para Render (Keep-alive / Health check)
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'EcoPatitas API',
    timestamp: new Date().toISOString()
  });
});

app.use('/api/loyalty', loyaltyRoutes);

app.listen(PORT, () => {
  console.log(`🐾 EcoPatitas Backend corriendo en http://localhost:${PORT}`);
});
