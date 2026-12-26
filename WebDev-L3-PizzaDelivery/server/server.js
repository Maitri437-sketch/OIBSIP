import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import connectDB from './config/db.js';
import env from './config/env.js';
import errorHandler from './middleware/errorHandler.js';
import notFound from './middleware/notFound.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import authRoutes from './routes/authRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import customPizzaRoutes from './routes/customPizzaRoutes.js';
import healthRoutes from './routes/healthRoutes.js';
import pizzaRoutes from './routes/pizzaRoutes.js';

const app = express();

// Security headers
app.use(helmet());

// Strict CORS configuration allowing configured frontend origins
const allowedOrigins = env.clientUrl.split(',').map((origin) => origin.trim());
app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser tools (curl/Postman) and configured origins
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);

// Request logging and body parsing
if (!env.isProduction) {
  app.use(morgan('dev'));
}
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Apply baseline rate limiter to API endpoints
app.use('/api', apiLimiter);

// Root banner
app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to Crust & Craft – 3D Pizza Experience API',
    health: '/api/health',
    pizzas: '/api/pizzas',
  });
});

// Day 1 & Day 2 Routes
app.use('/api/health', healthRoutes);
app.use('/api/pizzas', pizzaRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/custom-pizzas', customPizzaRoutes);
app.use('/api/cart', cartRoutes);

// 404 & centralized error handler
app.use(notFound);
app.use(errorHandler);

// Start server after attempting DB connection
const startServer = async () => {
  await connectDB();

  app.listen(env.port, () => {
    console.log(`[Server] Crust & Craft API running at http://localhost:${env.port} (${env.nodeEnv})`);
    console.log(`[Server] Health check: http://localhost:${env.port}/api/health`);
  });
};

startServer();

export default app;
