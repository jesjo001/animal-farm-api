import { z } from 'zod';

// Animal validation schemas
export const createAnimalSchema = z.object({
  tagNumber: z.string().min(1, 'Tag number is required'),
  breed: z.string().min(1, 'Breed is required'),
  type: z.string().min(1, 'Type is required'),
  birthDate: z.string().transform((str) => new Date(str)),
  gender: z.enum(['male', 'female']),
  location: z.string().optional(),
  healthStatus: z.enum(['healthy', 'sick', 'injured', 'deceased']).optional(),
  weight: z.number().positive().optional(),
  notes: z.string().optional(),
});

// Production validation schemas
export const createProductionSchema = z.object({
  date: z.string().transform((str) => new Date(str)),
  totalEggs: z.number().int().min(0),
  gradeBreakdown: z.object({
    gradeA: z.number().int().min(0),
    gradeB: z.number().int().min(0),
    gradeC: z.number().int().min(0),
    broken: z.number().int().min(0),
  }),
  notes: z.string().optional(),
});

// Event validation schemas
export const createEventSchema = z.object({
  eventType: z.enum(['birth', 'death', 'vet_visit', 'vaccination', 'other']),
  date: z.string().transform((str) => new Date(str)),
  animalId: z.string().optional(),
  count: z.number().int().min(1).optional(),
  description: z.string().optional(),
  cost: z.number().positive().optional(),
});

// Location validation schemas
export const createLocationSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  type: z.enum(['barn', 'pen', 'field', 'coop', 'stable'], { required_error: 'Invalid location type' }),
  capacity: z.number().int().positive('Capacity must be a positive number'),
  description: z.string().optional(),
});

// Auth validation schemas
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const registerSchema = z.object({
  farmName: z.string().min(1),
  ownerName: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
  phone: z.string().optional(),
  address: z.string().optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  newPassword: z.string().min(6),
});

// Shop validation schemas
const shopCategoryEnum = z.enum([
  'feed',
  'health',
  'equipment',
  'poultry',
  'seeds',
  'tools',
  'produce',
]);

const shopSupplierPlatformEnum = z.enum([
  'farmflow',
  'local',
  'aliexpress',
  'alibaba',
  'cjdropshipping',
]);

const dropshipSupplierPlatformEnum = z.enum(['aliexpress', 'alibaba', 'cjdropshipping']);

const httpUrlSchema = z
  .string()
  .url('Enter a valid URL')
  .refine((value) => /^https?:\/\//i.test(value), 'Only HTTP(S) URLs are allowed');

const httpsUrlSchema = z
  .string()
  .url('Paste a valid product URL')
  .refine((value) => value.startsWith('https://'), 'Supplier links must use HTTPS');

export const createShopProductSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  sku: z.string().min(1, 'SKU is required'),
  category: shopCategoryEnum,
  description: z.string().min(1, 'Description is required'),
  price: z.number().min(0),
  compareAtPrice: z.number().min(0).optional(),
  cost: z.number().min(0).default(0),
  stock: z.number().int().min(0).default(0),
  lowStockThreshold: z.number().int().min(0).default(10),
  unit: z.string().min(1).default('unit'),
  imageUrl: httpUrlSchema.optional().or(z.literal('')),
  supplierPlatform: shopSupplierPlatformEnum.default('farmflow'),
  supplierName: z.string().min(1).default('FarmFlow Supply Co.'),
  supplierUrl: httpUrlSchema.optional().or(z.literal('')),
  dropshipped: z.boolean().default(false),
  status: z.enum(['active', 'draft', 'archived']).default('active'),
  featured: z.boolean().default(false),
  tags: z.array(z.string()).default([]),
});

export const updateShopProductSchema = createShopProductSchema.partial();

export const createShopOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1),
      })
    )
    .min(1, 'At least one item is required'),
  customerName: z.string().min(1),
  customerEmail: z.string().email(),
  customerPhone: z.string().min(1),
  shippingAddress: z.string().min(1),
  deliveryMethod: z.enum(['courier', 'local_delivery', 'pickup', 'dropship']),
  paymentMethod: z.enum(['card', 'cash_on_delivery', 'bank_transfer']),
  notes: z.string().max(500).optional(),
});

export const updateShopOrderSchema = z.object({
  paymentStatus: z.enum(['paid', 'pending', 'refunded', 'failed']).optional(),
  fulfillmentStatus: z
    .enum(['pending', 'processing', 'packed', 'shipped', 'delivered', 'cancelled', 'returned'])
    .optional(),
  carrier: z.string().optional(),
  trackingNumber: z.string().optional(),
  notes: z.string().max(500).optional(),
  deliveryMethod: z.enum(['courier', 'local_delivery', 'pickup', 'dropship']).optional(),
});

export const updateShopSupplierSchema = z.object({
  connected: z.boolean().optional(),
  defaultMarkup: z.number().min(0).max(300).optional(),
  productCount: z.number().int().min(0).optional(),
});

export const importShopProductsSchema = z.object({
  products: z
    .array(createShopProductSchema)
    .min(1, 'Select at least one product to import'),
});

export const previewDropshipProductSchema = z.object({
  platform: dropshipSupplierPlatformEnum,
  url: httpsUrlSchema,
});
