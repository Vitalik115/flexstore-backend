import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import os from 'os';
import { initializeDatabase } from './database.js';
import productRoutes from './routes/products.js';
import orderRoutes from './routes/orders.js';
import userRoutes from './routes/users.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// CORS Configuration - Allow all network interfaces for multi-user access
const corsOptions = {
  origin: '*', // Allow all origins for local network development
  credentials: false,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 200
};

// Middleware
app.use(cors(corsOptions));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Request logging
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/users', userRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// Initialize database and start server
(async () => {
  try {
    await initializeDatabase();
    app.listen(PORT, '0.0.0.0', () => {
      const osNetworkInterfaces = os.networkInterfaces();
      const ipAddress = Object.values(osNetworkInterfaces)
        .flat()
        .find(addr => addr.family === 'IPv4' && !addr.internal)?.address || 'localhost';
      console.log(`\n🚀 FlexStore Backend running!`);
      console.log(`📍 Local: http://localhost:${PORT}/api`);
      console.log(`📱 Network: http://${ipAddress}:${PORT}/api`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
})();
