import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  getDatabaseStatus,
  initializeDatabase,
  isDatabaseConnected,
} from './config/database.js';

dotenv.config();

import applicationRoutes from './routes/applicationRoutes.js';
import authRoutes from './routes/authRoutes.js';
import jobRoutes from './routes/jobRoutes.js';
import userRoutes from './routes/userRoutes.js';

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDirectory = path.resolve(__dirname, '../uploads');

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/api/uploads', express.static(uploadDirectory));
app.use('/uploads', express.static(uploadDirectory));

initializeDatabase();

app.use('/api', async (req, res, next) => {
  if (req.path === '/health') {
    return next();
  }

  if (!isDatabaseConnected()) {
    await initializeDatabase();
  }

  if (!isDatabaseConnected()) {
    return res.status(503).json({
      error: 'Database is not connected. Start MySQL or update MYSQL_* settings before using the API.',
      database: getDatabaseStatus(),
    });
  }

  next();
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);

app.get('/api/health', async (req, res) => {
  if (!isDatabaseConnected()) {
    await initializeDatabase();
  }

  const database = getDatabaseStatus();
  const statusCode = database === 'connected' ? 200 : 503;

  res.status(statusCode).json({
    status: database === 'connected' ? 'Server is running' : 'Server is running without a database connection',
    database,
    timestamp: new Date(),
  });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

export default app;
