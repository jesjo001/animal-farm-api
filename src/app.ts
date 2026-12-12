import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env';
import routes from './routes';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.middleware';
import { apiRateLimiter } from './middlewares/rateLimiter.middleware'; // Re-add apiRateLimiter import
import logger from './config/logger';

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || [
    'http://localhost:3000',
    'http://localhost:5173',
    'http://localhost:5178',
    'http://localhost:8080',
    'http://localhost:8081',
    'http://127.0.0.1:8080',
  ],
  credentials: true,
}));

// Rate limiting
app.use(apiRateLimiter); // Directly use apiRateLimiter

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Compression
app.use(compression() as any);

// Logging
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get('User-Agent'),
  });
  next();
});

// API documentation
if (env.API_DOCS_ENABLED) {
  // Swagger setup would go here
  app.use('/api-docs', swaggerUi.serve as any, swaggerUi.setup({}) as any);
}

// Routes
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'FarmFlow API is running',
    version: '1.0.0',
  });
});

app.use('/api', routes);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;