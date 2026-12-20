import 'dotenv/config';
import dns from 'node:dns';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import authRoutes from './routes/auth.js';
import transactionRoutes from './routes/transactions.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDistDir = path.resolve(__dirname, '../frontend/dist');
const frontendIndexHtml = path.join(frontendDistDir, 'index.html');

const app = express();

const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow same-origin, server-to-server, and configured frontend origins (including *.vercel.app previews when configured)
      if (
        !origin ||
        allowedOrigins.includes('*') ||
        allowedOrigins.includes(origin) ||
        /\.vercel\.app$/.test(origin) ||
        /\.onrender\.com$/.test(origin)
      ) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS'));
    }
  })
);
app.use(express.json({ limit: '20kb' }));

const globalCache = globalThis.__spendwiseMongo || (globalThis.__spendwiseMongo = { conn: null, promise: null });

export async function connectDB() {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not configured.');
  }
  if (!globalCache.promise) {
    globalCache.promise = mongoose
      .connect(process.env.MONGODB_URI, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 8000
      })
      .catch(async error => {
        if (/querySrv ECONNREFUSED|ENOTFOUND/i.test(error?.message || '')) {
          dns.setServers(['8.8.8.8', '1.1.1.1']);
          return mongoose.connect(process.env.MONGODB_URI, {
            bufferCommands: false,
            serverSelectionTimeoutMS: 8000
          });
        }
        throw error;
      });
  }
  try {
    globalCache.conn = await globalCache.promise;
  } catch (error) {
    globalCache.promise = null;
    throw error;
  }
  return globalCache.conn;
}

app.get('/api/health', async (_req, res) => {
  if (!process.env.MONGODB_URI) {
    return res.json({
      status: 'ok',
      database: 'not_configured',
      demoModeAvailable: true,
      timestamp: new Date().toISOString()
    });
  }
  try {
    await connectDB();
    return res.json({
      status: 'ok',
      database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
      demoModeAvailable: true,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return res.json({
      status: 'ok',
      database: 'degraded',
      demoModeAvailable: true,
      message: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

app.use('/api', async (_req, res, next) => {
  if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
    return res.status(503).json({
      message: 'Backend environment variables (MONGODB_URI, JWT_SECRET) are not configured on this server.'
    });
  }
  try {
    await connectDB();
    return next();
  } catch (error) {
    return next(error);
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);

if (!process.env.VERCEL && fs.existsSync(frontendIndexHtml)) {
  app.use(express.static(frontendDistDir));
  app.get(/^\/(?!api(?:\/|$)).*/, (_req, res) => res.sendFile(frontendIndexHtml));
}

app.use('/api', (req, res) => res.status(404).json({ message: `Route not found: ${req.method} ${req.path}` }));
app.use((req, res) => res.status(404).json({ message: `Route not found: ${req.method} ${req.path}` }));
app.use((error, _req, res, _next) => {
  if (error?.code === 11000) return res.status(409).json({ message: 'An account with this email already exists.' });
  if (error?.name === 'ValidationError') return res.status(400).json({ message: error.message });
  console.error(error);
  return res.status(500).json({ message: 'Unexpected server error.' });
});

export default app;
