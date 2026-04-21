import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import parseRoute from './src/routes/parse.js';

const app = express();
const PORT = process.env.PORT || 3001;

// ─── CORS origin resolution ────────────────────────────────────────────────────
function getAllowedOrigins() {
  const raw = process.env.ALLOWED_ORIGINS || '*';
  if (raw === '*') return '*';
  return raw.split(',').map(o => o.trim()).filter(Boolean);
}

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(express.json());
app.use(
  cors({
    origin: getAllowedOrigins(),
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
  })
);

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/parse', parseRoute);

// Health check — Render pings this to confirm service is alive
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Root — friendly message for anyone visiting the backend URL directly
app.get('/', (_req, res) => {
  res.json({
    name: 'AI Animation Engine API',
    version: '1.0.0',
    endpoints: { parse: 'POST /parse', health: 'GET /health' },
  });
});

// 404 catch-all
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// ─── Start ────────────────────────────────────────────────────────────────────
// Bind to 0.0.0.0 — required for Render (and Docker) to route traffic correctly
app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🚀 AI Animation Engine backend running on port ${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/health`);
  console.log(`   Parse:  POST http://localhost:${PORT}/parse\n`);
});
