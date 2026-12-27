"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.previewDropshipProductSchema = exports.importShopProductsSchema = exports.updateShopSupplierSchema = exports.updateShopOrderSchema = exports.createShopOrderSchema = exports.updateShopProductSchema = exports.createShopProductSchema = exports.resetPasswordSchema = exports.changePasswordSchema = exports.registerSchema = exports.loginSchema = exports.createLocationSchema = exports.createEventSchema = exports.createProductionSchema = exports.createAnimalSchema = void 0;
const zod_1 = require("zod");
// Animal validation schemas
exports.createAnimalSchema = zod_1.z.object({
    tagNumber: zod_1.z.string().min(1, 'Tag number is required'),
    breed: zod_1.z.string().min(1, 'Breed is required'),
    type: zod_1.z.string().min(1, 'Type is required'),
    birthDate: zod_1.z.string().transform((str) => new Date(str)),
    gender: zod_1.z.enum(['male', 'female']),
    location: zod_1.z.string().optional(),
    healthStatus: zod_1.z.enum(['healthy', 'sick', 'injured', 'deceased']).optional(),
    weight: zod_1.z.number().positive().optional(),
    notes: zod_1.z.string().optional(),
});
// Production validation schemas
exports.createProductionSchema = zod_1.z.object({
    date: zod_1.z.string().transform((str) => new Date(str)),
    totalEggs: zod_1.z.number().int().min(0),
    gradeBreakdown: zod_1.z.object({
        gradeA: zod_1.z.number().int().min(0),
        gradeB: zod_1.z.number().int().min(0),
        gradeC: zod_1.z.number().int().min(0),
        broken: zod_1.z.number().int().min(0),
    }),
    notes: zod_1.z.string().optional(),
});
// Event validation schemas
exports.createEventSchema = zod_1.z.object({
    eventType: zod_1.z.enum(['birth', 'death', 'vet_visit', 'vaccination', 'other']),
    date: zod_1.z.string().transform((str) => new Date(str)),
    animalId: zod_1.z.string().optional(),
    count: zod_1.z.number().int().min(1).optional(),
    description: zod_1.z.string().optional(),
    cost: zod_1.z.number().positive().optional(),
});
// Location validation schemas
exports.createLocationSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, 'Name is required'),
    type: zod_1.z.enum(['barn', 'pen', 'field', 'coop', 'stable'], { required_error: 'Invalid location type' }),
    capacity: zod_1.z.number().int().positive('Capacity must be a positive number'),
    description: zod_1.z.string().optional(),
});
// Auth validation schemas
exports.loginSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(6),
});
exports.registerSchema = zod_1.z.object({
    farmName: zod_1.z.string().min(1),
    ownerName: zod_1.z.string().min(1),
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(6),
    phone: zod_1.z.string().optional(),
    address: zod_1.z.string().optional(),
});
exports.changePasswordSchema = zod_1.z.object({
    currentPassword: zod_1.z.string().min(1),
    newPassword: zod_1.z.string().min(6),
});
exports.resetPasswordSchema = zod_1.z.object({
    token: zod_1.z.string().min(1),
    newPassword: zod_1.z.string().min(6),
});
// Shop validation schemas
const shopCategoryEnum = zod_1.z.enum([
    'feed',
    'health',
    'equipment',
    'poultry',
    'seeds',
    'tools',
    'produce',
]);
const shopSupplierPlatformEnum = zod_1.z.enum([
    'farmflow',
    'local',
    'aliexpress',
    'alibaba',
    'cjdropshipping',
]);
const dropshipSupplierPlatformEnum = zod_1.z.enum(['aliexpress', 'alibaba', 'cjdropshipping']);
const httpUrlSchema = zod_1.z
    .string()
    .url('Enter a valid URL')
    .refine((value) => /^https?:\/\//i.test(value), 'Only HTTP(S) URLs are allowed');
const httpsUrlSchema = zod_1.z
    .string()
    .url('Paste a valid product URL')
    .refine((value) => value.startsWith('https://'), 'Supplier links must use HTTPS');
exports.createShopProductSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, 'Name is required'),
    sku: zod_1.z.string().min(1, 'SKU is required'),
    category: shopCategoryEnum,
    description: zod_1.z.string().min(1, 'Description is required'),
    price: zod_1.z.number().min(0),
    compareAtPrice: zod_1.z.number().min(0).optional(),
    cost: zod_1.z.number().min(0).default(0),
    stock: zod_1.z.number().int().min(0).default(0),
    lowStockThreshold: zod_1.z.number().int().min(0).default(10),
    unit: zod_1.z.string().min(1).default('unit'),
    imageUrl: httpUrlSchema.optional().or(zod_1.z.literal('')),
    supplierPlatform: shopSupplierPlatformEnum.default('farmflow'),
    supplierName: zod_1.z.string().min(1).default('FarmFlow Supply Co.'),
    supplierUrl: httpUrlSchema.optional().or(zod_1.z.literal('')),
    dropshipped: zod_1.z.boolean().default(false),
    status: zod_1.z.enum(['active', 'draft', 'archived']).default('active'),
    featured: zod_1.z.boolean().default(false),
    tags: zod_1.z.array(zod_1.z.string()).default([]),
});
exports.updateShopProductSchema = exports.createShopProductSchema.partial();
exports.createShopOrderSchema = zod_1.z.object({
    items: zod_1.z
        .array(zod_1.z.object({
        productId: zod_1.z.string().min(1),
        quantity: zod_1.z.number().int().min(1),
    }))
        .min(1, 'At least one item is required'),
    customerName: zod_1.z.string().min(1),
    customerEmail: zod_1.z.string().email(),
    customerPhone: zod_1.z.string().min(1),
    shippingAddress: zod_1.z.string().min(1),
    deliveryMethod: zod_1.z.enum(['courier', 'local_delivery', 'pickup', 'dropship']),
    paymentMethod: zod_1.z.enum(['card', 'cash_on_delivery', 'bank_transfer']),
    notes: zod_1.z.string().max(500).optional(),
});
exports.updateShopOrderSchema = zod_1.z.object({
    paymentStatus: zod_1.z.enum(['paid', 'pending', 'refunded', 'failed']).optional(),
    fulfillmentStatus: zod_1.z
        .enum(['pending', 'processing', 'packed', 'shipped', 'delivered', 'cancelled', 'returned'])
        .optional(),
    carrier: zod_1.z.string().optional(),
    trackingNumber: zod_1.z.string().optional(),
    notes: zod_1.z.string().max(500).optional(),
    deliveryMethod: zod_1.z.enum(['courier', 'local_delivery', 'pickup', 'dropship']).optional(),
});
exports.updateShopSupplierSchema = zod_1.z.object({
    connected: zod_1.z.boolean().optional(),
    defaultMarkup: zod_1.z.number().min(0).max(300).optional(),
    productCount: zod_1.z.number().int().min(0).optional(),
});
exports.importShopProductsSchema = zod_1.z.object({
    products: zod_1.z
        .array(exports.createShopProductSchema)
        .min(1, 'Select at least one product to import'),
});
exports.previewDropshipProductSchema = zod_1.z.object({
    platform: dropshipSupplierPlatformEnum,
    url: httpsUrlSchema,
});
//# sourceMappingURL=validators.js.map