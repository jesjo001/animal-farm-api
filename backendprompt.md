# Build a Scalable Node.js + TypeScript + MongoDB Backend for Agriculture Farm Management SaaS

## Project Overview
Create a **secure, scalable, and well-architected** RESTful API backend for FarmFlow - an agriculture inventory and accounting management system. This is a **multi-tenant SaaS application** where each farm is a separate tenant with isolated data.

## Technology Stack
- **Runtime**: Node.js 20+ LTS
- **Framework**: Express.js 4.x
- **Language**: TypeScript 5.x
- **Database**: MongoDB 7.x with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Express-validator or Zod
- **Logging**: Winston
- **Environment Management**: dotenv
- **API Documentation**: Swagger/OpenAPI (using swagger-jsdoc and swagger-ui-express)
- **Testing**: Jest + Supertest (for integration tests)
- **Code Quality**: ESLint + Prettier

## Architecture Patterns
- **Layered Architecture**:
  - Routes → Controllers → Services → Repositories (Data Access) → Database
- **Dependency Injection**: Use tsyringe or manual DI for testability
- **Repository Pattern**: Abstract database operations
- **Service Layer**: Business logic separated from controllers
- **Middleware-based**: Authentication, validation, error handling, logging

## Project Structure
```
backend/
├── src/
│   ├── config/
│   │   ├── database.ts (MongoDB connection)
│   │   ├── env.ts (Environment variables validation)
│   │   └── logger.ts (Winston logger setup)
│   ├── middlewares/
│   │   ├── auth.middleware.ts (JWT verification)
│   │   ├── tenantContext.middleware.ts (Inject tenantId)
│   │   ├── validation.middleware.ts (Request validation)
│   │   ├── errorHandler.middleware.ts (Global error handling)
│   │   ├── rateLimiter.middleware.ts (Rate limiting)
│   │   └── upload.middleware.ts (File upload with Multer)
│   ├── models/
│   │   ├── Tenant.model.ts
│   │   ├── User.model.ts
│   │   ├── Animal.model.ts
│   │   ├── Production.model.ts
│   │   ├── Event.model.ts
│   │   ├── Transaction.model.ts
│   │   ├── FeedInventory.model.ts
│   │   ├── Notification.model.ts
│   │   └── AuditLog.model.ts
│   ├── repositories/
│   │   ├── BaseRepository.ts (Generic CRUD operations)
│   │   ├── AnimalRepository.ts
│   │   ├── ProductionRepository.ts
│   │   ├── TransactionRepository.ts
│   │   └── ... (one per model)
│   ├── services/
│   │   ├── auth.service.ts (Login, register, JWT generation)
│   │   ├── tenant.service.ts (Tenant management)
│   │   ├── animal.service.ts (Animal CRUD, business logic)
│   │   ├── production.service.ts
│   │   ├── event.service.ts
│   │   ├── transaction.service.ts
│   │   ├── analytics.service.ts (KPI calculations, aggregations)
│   │   ├── notification.service.ts (Send notifications)
│   │   ├── report.service.ts (Generate reports)
│   │   └── upload.service.ts (Cloudinary integration)
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── dashboard.controller.ts
│   │   ├── animal.controller.ts
│   │   ├── production.controller.ts
│   │   ├── event.controller.ts
│   │   ├── transaction.controller.ts
│   │   ├── analytics.controller.ts
│   │   └── user.controller.ts
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   ├── dashboard.routes.ts
│   │   ├── animal.routes.ts
│   │   ├── production.routes.ts
│   │   ├── event.routes.ts
│   │   ├── transaction.routes.ts
│   │   ├── analytics.routes.ts
│   │   └── index.ts (Aggregate all routes)
│   ├── utils/
│   │   ├── jwt.util.ts (Sign and verify JWT)
│   │   ├── password.util.ts (Bcrypt hash and compare)
│   │   ├── validators.ts (Custom validators)
│   │   ├── pagination.util.ts (Pagination helper)
│   │   └── errors.ts (Custom error classes)
│   ├── types/
│   │   ├── express.d.ts (Extend Express types)
│   │   └── index.ts (Shared TypeScript interfaces)
│   ├── app.ts (Express app setup)
│   └── server.ts (Start server)
├── tests/
│   ├── unit/
│   └── integration/
├── .env.example
├── .eslintrc.js
├── .prettierrc
├── tsconfig.json
├── package.json
└── README.md
```

## Core Features to Implement

### 1. Authentication & Authorization

#### Auth Routes:
```typescript
POST /api/auth/register - Register new farm (tenant + owner user)
POST /api/auth/login - Login (email + password)
POST /api/auth/logout - Logout (invalidate token)
POST /api/auth/refresh-token - Refresh JWT
POST /api/auth/forgot-password - Send password reset email
POST /api/auth/reset-password - Reset password with token
GET /api/auth/me - Get current user profile
```

#### Authentication Middleware:
```typescript
// src/middlewares/auth.middleware.ts
export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]; // Bearer TOKEN
    if (!token) {
      throw new UnauthorizedError('No token provided');
    }
    
    const decoded = verifyJWT(token);
    const user = await UserRepository.findById(decoded.userId);
    
    if (!user || !user.isActive) {
      throw new UnauthorizedError('Invalid token');
    }
    
    req.user = user; // Attach user to request
    req.tenantId = user.tenantId; // Attach tenantId
    next();
  } catch (error) {
    next(error);
  }
};
```

#### Authorization Middleware (Role-Based):
```typescript
export const authorize = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new ForbiddenError('Insufficient permissions');
    }
    next();
  };
};

// Usage in routes:
router.delete('/animals/:id', authenticate, authorize('tenant_admin', 'manager'), deleteAnimal);
```

### 2. Tenant Isolation Middleware
```typescript
// src/middlewares/tenantContext.middleware.ts
export const tenantContext = (req: Request, res: Response, next: NextFunction) => {
  // Ensure all DB queries are scoped to the authenticated user's tenant
  // This is already set in `authenticate` middleware via req.tenantId
  if (!req.tenantId) {
    throw new UnauthorizedError('Tenant context missing');
  }
  next();
};
```

### 3. Animal Management API

#### Routes:
```typescript
GET /api/animals - List all animals (with pagination, filters)
POST /api/animals - Create new animal
GET /api/animals/:id - Get animal details
PUT /api/animals/:id - Update animal
DELETE /api/animals/:id - Delete animal (soft delete)
GET /api/animals/:id/weight-history - Get weight history
POST /api/animals/:id/weight - Add weight record
GET /api/animals/stats - Get animal statistics
```

#### Example Controller:
```typescript
// src/controllers/animal.controller.ts
export const getAnimals = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 50, type, location, healthStatus, search } = req.query;
    const tenantId = req.tenantId!;
    
    const filters: any = { tenantId, isActive: true };
    if (type) filters.type = type;
    if (location) filters.location = location;
    if (healthStatus) filters.healthStatus = healthStatus;
    if (search) {
      filters.$or = [
        { tagNumber: { $regex: search, $options: 'i' } },
        { breed: { $regex: search, $options: 'i' } }
      ];
    }
    
    const animals = await AnimalService.getAnimals(filters, {
      page: Number(page),
      limit: Number(limit)
    });
    
    res.json({
      success: true,
      data: animals.data,
      pagination: animals.pagination
    });
  } catch (error) {
    next(error);
  }
};
```

#### Example Service:
```typescript
// src/services/animal.service.ts
export class AnimalService {
  static async getAnimals(filters: any, options: PaginationOptions) {
    const { page, limit } = options;
    const skip = (page - 1) * limit;
    
    const [animals, total] = await Promise.all([
      AnimalRepository.find(filters, { skip, limit, sort: { createdAt: -1 } }),
      AnimalRepository.count(filters)
    ]);
    
    return {
      data: animals,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }
  
  static async createAnimal(data: CreateAnimalDTO, tenantId: string, userId: string) {
    // Validate data
    // Business logic (e.g., check if tag number is unique within tenant)
    const existingAnimal = await AnimalRepository.findOne({ 
      tenantId, 
      tagNumber: data.tagNumber 
    });
    if (existingAnimal) {
      throw new ConflictError('Tag number already exists');
    }
    
    const animal = await AnimalRepository.create({
      ...data,
      tenantId,
      createdBy: userId
    });
    
    // Create audit log
    await AuditLogService.log({
      tenantId,
      userId,
      action: 'create',
      resource: 'animal',
      resourceId: animal._id
    });
    
    return animal;
  }
  
  // ... more methods (update, delete, getById, etc.)
}
```

### 4. Production Tracking API

#### Routes:
```typescript
GET /api/productions - List production records
POST /api/productions - Create production record (daily egg collection)
GET /api/productions/:id - Get production detail
PUT /api/productions/:id - Update production record
DELETE /api/productions/:id - Delete production record
GET /api/productions/stats - Get production statistics
GET /api/productions/chart - Get chart data (for trends)
```

#### Production Statistics Example:
```typescript
// src/services/production.service.ts
static async getStats(tenantId: string, startDate: Date, endDate: Date) {
  const stats = await ProductionModel.aggregate([
    {
      $match: {
        tenantId: new Types.ObjectId(tenantId),
        date: { $gte: startDate, $lte: endDate }
      }
    },
    {
      $group: {
        _id: null,
        totalEggs: { $sum: '$totalEggs' },
        avgDailyProduction: { $avg: '$totalEggs' },
        gradeACount: { $sum: '$gradeBreakdown.gradeA' },
        gradeBCount: { $sum: '$gradeBreakdown.gradeB' },
        gradeCCount: { $sum: '$gradeBreakdown.gradeC' },
        brokenCount: { $sum: '$gradeBreakdown.broken' }
      }
    }
  ]);
  
  return stats[0] || {};
}
```

### 5. Events API (Mortality, Births, Vet Visits)

#### Routes:
```typescript
GET /api/events - List all events (with filters)
POST /api/events - Create event
GET /api/events/:id - Get event details
PUT /api/events/:id - Update event
DELETE /api/events/:id - Delete event
GET /api/events/timeline - Get timeline view
GET /api/events/stats - Get event statistics (mortality rate, etc.)
```

#### Mortality Rate Calculation:
```typescript
static async getMortalityRate(tenantId: string, period: 'daily' | 'weekly' | 'monthly') {
  const now = new Date();
  let startDate: Date;
  
  if (period === 'daily') {
    startDate = new Date(now.setDate(now.getDate() - 1));
  } else if (period === 'weekly') {
    startDate = new Date(now.setDate(now.getDate() - 7));
  } else {
    startDate = new Date(now.setMonth(now.getMonth() - 1));
  }
  
  const [totalAnimals, deaths] = await Promise.all([
    AnimalModel.countDocuments({ tenantId, isActive: true }),
    EventModel.aggregate([
      {
        $match: {
          tenantId: new Types.ObjectId(tenantId),
          eventType: 'death',
          date: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: null,
          totalDeaths: { $sum: '$count' }
        }
      }
    ])
  ]);
  
  const mortalityRate = totalAnimals > 0 
    ? (deaths[0]?.totalDeaths || 0) / totalAnimals * 100 
    : 0;
  
  return {
    mortalityRate: mortalityRate.toFixed(2),
    totalAnimals,
    deaths: deaths[0]?.totalDeaths || 0,
    period
  };
}
```

### 6. Accounting API (Transactions)

#### Routes:
```typescript
GET /api/transactions - List transactions (income/expenses)
POST /api/transactions - Create transaction
GET /api/transactions/:id - Get transaction details
PUT /api/transactions/:id - Update transaction
DELETE /api/transactions/:id - Delete transaction
GET /api/transactions/summary - Get financial summary
GET /api/transactions/reports/profit-loss - Generate P&L report
GET /api/transactions/reports/cash-flow - Generate cash flow report
```

#### Financial Summary Service:
```typescript
static async getFinancialSummary(tenantId: string, startDate: Date, endDate: Date) {
  const [income, expenses] = await Promise.all([
    TransactionModel.aggregate([
      {
        $match: {
          tenantId: new Types.ObjectId(tenantId),
          transactionType: 'income',
          date: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: '$productType',
          total: { $sum: '$amount' }
        }
      }
    ]),
    TransactionModel.aggregate([
      {
        $match: {
          tenantId: new Types.ObjectId(tenantId),
          transactionType: 'expense',
          date: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' }
        }
      }
    ])
  ]);
  
  const totalIncome = income.reduce((sum, item) => sum + item.total, 0);
  const totalExpenses = expenses.reduce((sum, item) => sum + item.total, 0);
  const netProfit = totalIncome - totalExpenses;
  
  return {
    totalIncome,
    totalExpenses,
    netProfit,
    profitMargin: totalIncome > 0 ? (netProfit / totalIncome * 100).toFixed(2) : 0,
    incomeBreakdown: income,
    expenseBreakdown: expenses
  };
}
```

### 7. Dashboard API

#### Routes:
```typescript
GET /api/dashboard/stats - Get all dashboard KPIs
GET /api/dashboard/recent-activity - Get recent events/transactions
GET /api/dashboard/production-chart - Get production chart data
```

#### Dashboard Stats Service:
```typescript
static async getDashboardStats(tenantId: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  
  const [
    totalAnimals,
    todayProduction,
    yesterdayProduction,
    monthRevenue,
    lastMonthRevenue,
    mortalityRate,
    feedStock
  ] = await Promise.all([
    AnimalModel.countDocuments({ tenantId, isActive: true }),
    ProductionService.getTotalEggs(tenantId, today, today),
    ProductionService.getTotalEggs(tenantId, yesterday, yesterday),
    TransactionService.getTotalIncome(tenantId, startOfMonth, today),
    TransactionService.getTotalIncome(tenantId, 
      new Date(startOfMonth.getFullYear(), startOfMonth.getMonth() - 1, 1),
      startOfMonth
    ),
    EventService.getMortalityRate(tenantId, 'monthly'),
    FeedInventoryService.getLowStockCount(tenantId)
  ]);
  
  return {
    totalAnimals,
    eggProductionToday: {
      value: todayProduction,
      change: calculatePercentageChange(todayProduction, yesterdayProduction)
    },
    revenueThisMonth: {
      value: monthRevenue,
      change: calculatePercentageChange(monthRevenue, lastMonthRevenue)
    },
    mortalityRate: {
      value: mortalityRate.mortalityRate,
      trend: 'down' // Good if going down
    },
    lowFeedStockAlerts: feedStock
  };
}
```

### 8. Analytics API

#### Routes:
```typescript
GET /api/analytics/kpis - Get all K
GET /api/analytics/production-efficiency - Feed conversion ratio, eggs per hen day
GET /api/analytics/cost-analysis - Cost per egg, cost per animal
GET /api/analytics/trends - Production trends, mortality trends
GET /api/analytics/forecast - Simple forecasting (linear regression)

#### Feed Conversion Ratio (FCR) Example:
```typescript
static async getFeedConversionRatio(tenantId: string, startDate: Date, endDate: Date) {
  const [totalFeedConsumed, totalProduction, totalAnimals] = await Promise.all([
    FeedConsumptionModel.aggregate([
      {
        $match: {
          tenantId: new Types.ObjectId(tenantId),
          date: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$quantity' }
        }
      }
    ]),
    ProductionModel.aggregate([
      {
        $match: {
          tenantId: new Types.ObjectId(tenantId),
          date: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$totalEggs' }
        }
      }
    ]),
    AnimalModel.countDocuments({ tenantId, isActive: true })
  ]);
  
  const feedKg = totalFeedConsumed[0]?.total || 0;
  const eggsProduced = totalProduction[0]?.total || 0;
  
  // FCR = Feed consumed (kg) / Production (kg of eggs)
  // Assuming 1 egg = 60g on average
  const productionKg = eggsProduced * 0.06;
  const fcr = productionKg > 0 ? (feedKg / productionKg).toFixed(2) : 0;
  
  return {
    fcr,
    feedConsumed: feedKg,
    eggsProduced,
    averageAnimals: totalAnimals
  };
}
```

### 9. Notification System

#### Notification Service:
```typescript
// src/services/notification.service.ts
export class NotificationService {
  static async createNotification(data: {
    tenantId: string;
    userId: string;
    type: 'alert' | 'reminder' | 'info' | 'warning';
    title: string;
    message: string;
    priority?: 'low' | 'medium' | 'high';
    actionUrl?: string;
  }) {
    const notification = await NotificationModel.create(data);
    
    // Send email if enabled for user
    const user = await UserModel.findById(data.userId);
    if (user?.settings?.notifications?.email) {
      await this.sendEmail(user.email, data.title, data.message);
    }
    
    return notification;
  }
  
  static async sendEmail(to: string, subject: string, body: string) {
    // Use Nodemailer or SendGrid
    // Implementation here
  }
  
  // Scheduled task to check and send alerts
  static async checkAlerts(tenantId: string) {
    // Check for low feed stock
    const lowStock = await FeedInventoryModel.find({
      tenantId,
      $expr: { $lte: ['$currentStock', '$reorderLevel'] }
    });
    
    if (lowStock.length > 0) {
      const tenantUsers = await UserModel.find({ 
        tenantId, 
        role: { $in: ['tenant_admin', 'manager'] } 
      });
      
      for (const user of tenantUsers) {
        await this.createNotification({
          tenantId,
          userId: user._id.toString(),
          type: 'alert',
          title: 'Low Feed Stock Alert',
          message: `${lowStock.length} feed types are below reorder level`,
          priority: 'high',
          actionUrl: '/inventory/feed'
        });
      }
    }
    
    // Check for high mortality rate
    const mortalityRate = await EventService.getMortalityRate(tenantId, 'weekly');
    if (parseFloat(mortalityRate.mortalityRate) > 5) { // > 5% is concerning
      // Send alert...
    }
  }
}
```

### 10. File Upload (Images, Receipts, Documents)

#### Upload Middleware (Multer + Cloudinary):
```typescript
// src/middlewares/upload.middleware.ts
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => ({
    folder: `farmflow/${req.tenantId}`,
    allowed_formats: ['jpg', 'jpeg', 'png', 'pdf'],
    transformation: file.mimetype.startsWith('image/') 
      ? [{ width: 1000, quality: 'auto' }] 
      : undefined
  })
});

export const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Usage in routes:
router.post('/animals/:id/photos', authenticate, upload.single('photo'), uploadAnimalPhoto);
router.post('/transactions/:id/receipts', authenticate, upload.array('receipts', 5), uploadReceipts);
```

### 11. Error Handling

#### Custom Error Classes:
```typescript
// src/utils/errors.ts
export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public isOperational: boolean = true
  ) {
    super(message);
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export class BadRequestError extends AppError {
  constructor(message: string = 'Bad Request') {
    super(400, message);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized') {
    super(401, message);
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = 'Forbidden') {
    super(403, message);
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found') {
    super(404, message);
  }
}

export class ConflictError extends AppError {
  constructor(message: string = 'Conflict') {
    super(409, message);
  }
}
```

#### Global Error Handler Middleware:
```typescript
// src/middlewares/errorHandler.middleware.ts
export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  logger.error(err);
  
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message
    });
  }
  
  // Mongoose validation error
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors: Object.values((err as any).errors).map((e: any) => e.message)
    });
  }
  
  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: 'Invalid token'
    });
  }
  
  // Default error
  res.status(500).json({
    success: false,
    message: 'Internal Server Error'
  });
};
```

### 12. Logging

#### Winston Logger Setup:
```typescript
// src/config/logger.ts
import winston from 'winston';

export const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' })
  ]
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    )
  }));
}
```

### 13. Request Validation

#### Using Express-Validator:
```typescript
// src/middlewares/validation.middleware.ts
import { validationResult } from 'express-validator';

export const validate = (req: Request, res: Response, next: NextFunction) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// Usage in routes:
import { body } from 'express-validator';

router.post('/animals',
  authenticate,
  [
    body('type').notEmpty().withMessage('Animal type is required'),
    body('gender').isIn(['male', 'female']).withMessage('Invalid gender'),
    body('acquisitionDate').isISO8601().withMessage('Invalid date'),
    body('acquisitionCost').optional().isFloat({ min: 0 })
  ],
  validate,
  createAnimal
);
```

### 14. API Documentation (Swagger)
```typescript
// src/app.ts
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'FarmFlow API',
      version: '1.0.0',
      description: 'Agriculture Farm Management System API'
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Development server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      }
    }
  },
  apis: ['./src/routes/*.ts'] // Path to route files for JSDoc comments
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// In route files, add JSDoc comments:
/**
 * @swagger
 * /api/animals:
 *   get:
 *     summary: Get all animals
 *     tags: [Animals]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of animals
 */
```

### 15. Rate Limiting
```typescript
// src/middlewares/rateLimiter.middleware.ts
import rateLimit from 'express-rate-limit';

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later'
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // Limit auth attempts
  message: 'Too many login attempts, please try again later'
});

// Usage:
app.use('/api/', apiLimiter);
app.use('/api/auth/login', authLimiter);
```

### 16. Scheduled Tasks (Cron Jobs)
```typescript
// src/services/scheduler.service.ts
import cron from 'node-cron';

export class SchedulerService {
  static start() {
    // Check for alerts every hour
    cron.schedule('0 * * * *', async () => {
      logger.info('Running hourly alert check');
      const tenants = await TenantModel.find({ isActive: true });
      
      for (const tenant of tenants) {
        await NotificationService.checkAlerts(tenant._id.toString());
      }
    });
    
    // Send daily production summary every day at 8 PM
    cron.schedule('0 20 * * *', async () => {
      logger.info('Sending daily production summary');
      // Implementation here
    });
    
    // Clean up old notifications every week
    cron.schedule('0 0 * * 0', async () => {
      logger.info('Cleaning up old notifications');
      await NotificationModel.deleteMany({
        createdAt: { $lt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }, // 30 days old
        isRead: true
      });
    });
  }
}

// In server.ts:
SchedulerService.start();
```

### 17. Environment Variables
```bash
# .env.example
NODE_ENV=development
PORT=5000

# Database
MONGODB_URI=mongodb://localhost:27017/farmflow
MONGODB_TEST_URI=mongodb://localhost:27017/farmflow-test

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=your-refresh-token-secret
JWT_REFRESH_EXPIRES_IN=30d

# Cloudinary
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Email (Nodemailer)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000

# Logging
LOG_LEVEL=debug
```

### 18. Database Connection
```typescript
// src/config/database.ts
import mongoose from 'mongoose';
import { logger } from './logger';

export const connectDatabase = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI!);
    logger.info(`MongoDB Connected: ${conn.connection.host}`);
    
    mongoose.connection.on('error', (err) => {
      logger.error('MongoDB connection error:', err);
    });
    
    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected');
    });
    
  } catch (error) {
    logger.error('MongoDB connection failed:', error);
    process.exit(1);
  }
};
```

### 19. Server Entry Point
```typescript
// src/server.ts
import app from './app';
import { connectDatabase } from './config/database';
import { logger } from './config/logger';
import { SchedulerService } from './services/scheduler.service';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Connect to database
    await connectDatabase();
    
    // Start scheduled tasks
    SchedulerService.start();
    
    // Start server
    app.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
      logger.info(`Environment: ${process.env.NODE_ENV}`);
      logger.info(`API Docs: http://localhost:${PORT}/api-docs`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

// Handle unhandled promise rejections
process.on('unhandledRejection', (err: Error) => {
  logger.error('Unhandled Rejection:', err);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err: Error) => {
  logger.error('Uncaught Exception:', err);
  process.exit(1);
});
```

### 20. App Setup
```typescript
// src/app.ts
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import routes from './routes';
import { errorHandler } from './middlewares/errorHandler.middleware';
import { logger } from './config/logger';

const app = express();

// Security middleware
app.use(helmet());

// CORS
app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true
}));

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// HTTP request logger
app.use(morgan('combined', {
  stream: { write: (message) => logger.info(message.trim()) }
}));

// Routes
app.use('/api', routes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Global error handler (must be last)
app.use(errorHandler);

export default app;
```

## Testing

### Example Integration Test:
```typescript
// tests/integration/auth.test.ts
import request from 'supertest';
import app from '../../src/app';
import { connectDatabase } from '../../src/config/database';
import mongoose from 'mongoose';

beforeAll(async () => {
  await connectDatabase();
});

afterAll(async () => {
  await mongoose.connection.close();
});

describe('Authentication', () => {
  describe('POST /api/auth/register', () => {
    it('should register a new tenant and user', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          farmName: 'Test Farm',
          ownerEmail: 'test@example.com',
          password: 'Password123!',
          firstName: 'John',
          lastName: 'Doe',
          farmType: ['poultry']
        });
      
      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('token');
      expect(response.body.data.user).toHaveProperty('email', 'test@example.com');
    });
    
    it('should return 400 for invalid email', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          farmName: 'Test Farm',
          ownerEmail: 'invalid-email',
          password: 'Password123!',
          firstName: 'John',
          lastName: 'Doe'
        });
      
      expect(response.status).toBe(400);
    });
  });
  
  describe('POST /api/auth/login', () => {
    it('should login with valid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'Password123!'
        });
      
      expect(response.status).toBe(200);
      expect(response.body.data).toHaveProperty('token');
    });
  });
});
```

## Final Checklist

### Security:
- ✅ JWT authentication implemented
- ✅ Password hashing with bcrypt
- ✅ HTTPS enforced in production
- ✅ Rate limiting on sensitive endpoints
- ✅ Input validation and sanitization
- ✅ CORS configured properly
- ✅ Helmet.js for security headers
- ✅ SQL injection prevention (using Mongoose)
- ✅ XSS prevention (sanitize inputs)

### Performance:
- ✅ Database indexes created
- ✅ Pagination implemented
- ✅ Efficient aggregation queries
- ✅ Caching strategy (consider Redis for future)
- ✅ Connection pooling (Mongoose default)

### Monitoring & Logging:
- ✅ Winston logger configured
- ✅ Error tracking (consider Sentry in production)
- ✅ Audit logs for critical operations
- ✅ Health check endpoint

### Documentation:
- ✅ Swagger/OpenAPI documentation
- ✅ README with setup instructions
- ✅ Code comments for complex logic
- ✅ API examples in documentation

### Testing:
- ✅ Unit tests for services
- ✅ Integration tests for API endpoints
- ✅ Test coverage > 80%

### Deployment:
- ✅ Environment variables properly configured
- ✅ Production-ready error handling
- ✅ Graceful shutdown implemented
- ✅ Docker-ready (optional Dockerfile)
- ✅ CI/CD pipeline (GitHub Actions)

Deliver a **production-ready, scalable, secure, and well-documented** backend that integrates seamlessly with the frontend!