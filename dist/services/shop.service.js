"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShopService = void 0;
const tsyringe_1 = require("tsyringe");
const mongoose_1 = __importDefault(require("mongoose"));
const BaseRepository_1 = require("../repositories/BaseRepository");
const audit_service_1 = require("./audit.service");
const validators_1 = require("../utils/validators");
const errors_1 = require("../utils/errors");
const shopSeedData_1 = require("../data/shopSeedData");
const FREE_SHIPPING_THRESHOLD = 50;
const FLAT_SHIPPING_RATE = 5.99;
const roundCurrency = (value) => Math.round(value * 100) / 100;
let ShopService = class ShopService {
    constructor(productRepository, orderRepository, supplierRepository, auditService) {
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.supplierRepository = supplierRepository;
        this.auditService = auditService;
    }
    isSuperAdmin(role) {
        return role === 'superadmin';
    }
    // ---------------------------------------------------------------- products
    async getProducts(query, includeAll) {
        const filters = {};
        if (includeAll) {
            if (query.status && query.status !== 'all')
                filters.status = query.status;
        }
        else {
            filters.status = 'active';
        }
        if (query.category && query.category !== 'all')
            filters.category = query.category;
        if (query.supplierPlatform)
            filters.supplierPlatform = query.supplierPlatform;
        if (query.featured === 'true')
            filters.featured = true;
        if (query.search) {
            filters.$or = [
                { name: { $regex: query.search, $options: 'i' } },
                { sku: { $regex: query.search, $options: 'i' } },
                { supplierName: { $regex: query.search, $options: 'i' } },
                { tags: { $regex: query.search, $options: 'i' } },
            ];
        }
        const sort = query.sort === 'price_asc'
            ? { price: 1 }
            : query.sort === 'price_desc'
                ? { price: -1 }
                : query.sort === 'popular'
                    ? { salesCount: -1 }
                    : query.sort === 'rating'
                        ? { rating: -1 }
                        : { featured: -1, createdAt: -1 };
        return this.productRepository.find(filters, { sort });
    }
    async getProductById(id) {
        this.assertObjectId(id);
        const product = await this.productRepository.findById(id);
        if (!product) {
            throw new errors_1.NotFoundError('Product not found');
        }
        return product;
    }
    async getPublicProducts(query) {
        const products = await this.getProducts(query, false);
        return products.map((product) => ({
            ...product.toJSON(),
            // Never expose internal margin data on the public storefront.
            cost: 0,
        }));
    }
    async getPublicProductById(id) {
        const product = await this.getProductById(id);
        if (product.status !== 'active') {
            throw new errors_1.NotFoundError('Product not found');
        }
        return {
            ...product.toJSON(),
            cost: 0,
        };
    }
    async createProduct(data, actor) {
        const sku = String(data.sku).trim().toUpperCase();
        const existing = await this.productRepository.findOne({ sku });
        if (existing) {
            throw new errors_1.ConflictError('A product with this SKU already exists');
        }
        const product = await this.productRepository.create({
            ...data,
            sku,
            createdBy: new mongoose_1.default.Types.ObjectId(actor.userId),
            updatedBy: new mongoose_1.default.Types.ObjectId(actor.userId),
        });
        await this.auditService.logActivity(actor.tenantId, actor.userId, 'create', 'shop_product', product._id.toString(), undefined, data);
        return product;
    }
    async updateProduct(id, data, actor) {
        const product = await this.getProductById(id);
        if (data.sku && String(data.sku).toUpperCase() !== product.sku) {
            const sku = String(data.sku).trim().toUpperCase();
            const existing = await this.productRepository.findOne({ sku });
            if (existing && existing._id.toString() !== id) {
                throw new errors_1.ConflictError('A product with this SKU already exists');
            }
            data.sku = sku;
        }
        const oldValues = product.toObject();
        const updated = await this.productRepository.updateById(id, {
            ...data,
            updatedBy: new mongoose_1.default.Types.ObjectId(actor.userId),
        });
        if (!updated) {
            throw new errors_1.NotFoundError('Product not found');
        }
        await this.auditService.logActivity(actor.tenantId, actor.userId, 'update', 'shop_product', id, oldValues, data);
        return updated;
    }
    async deleteProduct(id, actor) {
        const product = await this.getProductById(id);
        await this.productRepository.deleteById(id);
        await this.auditService.logActivity(actor.tenantId, actor.userId, 'delete', 'shop_product', id, product.toObject());
    }
    async duplicateProduct(id, actor) {
        const source = await this.getProductById(id);
        let sku = `${source.sku}-COPY`;
        let suffix = 2;
        while (await this.productRepository.exists({ sku })) {
            sku = `${source.sku}-COPY-${suffix}`;
            suffix += 1;
        }
        const copy = await this.productRepository.create({
            name: `${source.name} (Copy)`,
            sku,
            category: source.category,
            description: source.description,
            price: source.price,
            compareAtPrice: source.compareAtPrice,
            cost: source.cost,
            stock: source.stock,
            lowStockThreshold: source.lowStockThreshold,
            unit: source.unit,
            imageUrl: source.imageUrl,
            supplierPlatform: source.supplierPlatform,
            supplierName: source.supplierName,
            supplierUrl: source.supplierUrl,
            dropshipped: source.dropshipped,
            status: 'draft',
            featured: false,
            rating: 0,
            reviews: 0,
            salesCount: 0,
            tags: source.tags,
            createdBy: new mongoose_1.default.Types.ObjectId(actor.userId),
            updatedBy: new mongoose_1.default.Types.ObjectId(actor.userId),
        });
        await this.auditService.logActivity(actor.tenantId, actor.userId, 'create', 'shop_product', copy._id.toString(), undefined, { duplicatedFrom: id });
        return copy;
    }
    // ------------------------------------------------------------------ orders
    async getOrders(query, actor) {
        const filters = {};
        if (!this.isSuperAdmin(actor.role)) {
            filters.tenantId = actor.tenantId;
        }
        else if (query.tenantId) {
            filters.tenantId = query.tenantId;
        }
        if (query.fulfillmentStatus && query.fulfillmentStatus !== 'all') {
            filters.fulfillmentStatus = query.fulfillmentStatus;
        }
        if (query.paymentStatus && query.paymentStatus !== 'all') {
            filters.paymentStatus = query.paymentStatus;
        }
        if (query.search) {
            filters.$or = [
                { orderNumber: { $regex: query.search, $options: 'i' } },
                { customerName: { $regex: query.search, $options: 'i' } },
                { customerEmail: { $regex: query.search, $options: 'i' } },
            ];
        }
        return this.orderRepository.find(filters, { sort: { createdAt: -1 } });
    }
    async getOrderById(id, actor) {
        this.assertObjectId(id);
        const order = await this.orderRepository.findById(id);
        if (!order) {
            throw new errors_1.NotFoundError('Order not found');
        }
        if (!this.isSuperAdmin(actor.role) &&
            order.tenantId.toString() !== actor.tenantId) {
            throw new errors_1.ForbiddenError('You do not have access to this order');
        }
        return order;
    }
    async createOrder(data, actor) {
        const parsed = validators_1.createShopOrderSchema.parse(data);
        const year = new Date().getFullYear();
        const startOfYear = new Date(year, 0, 1);
        const orderItems = [];
        let subtotal = 0;
        let dropshipped = false;
        for (const item of parsed.items) {
            this.assertObjectId(item.productId);
            const product = await this.productRepository.findById(item.productId);
            if (!product || product.status !== 'active') {
                throw new errors_1.NotFoundError(`Product ${item.productId} is not available`);
            }
            if (product.stock < item.quantity) {
                throw new errors_1.ConflictError(`Only ${product.stock} ${product.unit}(s) of ${product.name} left in stock`);
            }
            subtotal += product.price * item.quantity;
            dropshipped = dropshipped || product.dropshipped;
            orderItems.push({
                productId: product._id,
                name: product.name,
                sku: product.sku,
                quantity: item.quantity,
                unitPrice: product.price,
            });
        }
        subtotal = roundCurrency(subtotal);
        const shipping = parsed.deliveryMethod === 'pickup' || subtotal >= FREE_SHIPPING_THRESHOLD
            ? 0
            : FLAT_SHIPPING_RATE;
        const total = roundCurrency(subtotal + shipping);
        let sequence = 1049 +
            (await this.orderRepository.count({ createdAt: { $gte: startOfYear } }));
        let orderNumber = `ORD-${year}-${sequence}`;
        while (await this.orderRepository.exists({ orderNumber })) {
            sequence += 1;
            orderNumber = `ORD-${year}-${sequence}`;
        }
        const order = await this.orderRepository.create({
            tenantId: new mongoose_1.default.Types.ObjectId(actor.tenantId),
            orderNumber,
            customerName: parsed.customerName,
            customerEmail: parsed.customerEmail,
            customerPhone: parsed.customerPhone,
            items: orderItems,
            subtotal,
            shipping,
            total,
            paymentStatus: parsed.paymentMethod === 'cash_on_delivery' ? 'pending' : 'paid',
            fulfillmentStatus: 'pending',
            deliveryMethod: parsed.deliveryMethod,
            shippingAddress: parsed.shippingAddress,
            dropshipped,
            notes: parsed.notes,
            createdBy: new mongoose_1.default.Types.ObjectId(actor.userId),
        });
        // Decrement stock and grow sales counters for each purchased product.
        await Promise.all(orderItems.map((item) => this.productRepository.updateById(item.productId.toString(), {
            $inc: { stock: -item.quantity, salesCount: item.quantity },
        })));
        await this.auditService.logActivity(actor.tenantId, actor.userId, 'create', 'shop_order', order._id.toString(), undefined, { orderNumber, total });
        return order;
    }
    async updateOrder(id, data, actor) {
        const order = await this.getOrderById(id, actor);
        const allowed = [
            'paymentStatus',
            'fulfillmentStatus',
            'carrier',
            'trackingNumber',
            'notes',
            'deliveryMethod',
        ];
        const updates = {};
        for (const key of allowed) {
            if (data[key] !== undefined)
                updates[key] = data[key];
        }
        if (Object.keys(updates).length === 0) {
            throw new errors_1.BadRequestError('No supported order fields were provided');
        }
        const oldValues = order.toObject();
        const updated = await this.orderRepository.updateById(id, updates);
        if (!updated) {
            throw new errors_1.NotFoundError('Order not found');
        }
        await this.auditService.logActivity(actor.tenantId, actor.userId, 'update', 'shop_order', id, oldValues, updates);
        return updated;
    }
    // --------------------------------------------------------------- suppliers
    async ensureSuppliers() {
        const count = await this.supplierRepository.count();
        if (count > 0)
            return;
        await Promise.all(shopSeedData_1.defaultShopSuppliers.map(async (supplier) => {
            try {
                await this.supplierRepository.create({
                    ...supplier,
                    lastSync: supplier.connected ? new Date() : undefined,
                });
            }
            catch {
                // Another request may have bootstrapped the supplier concurrently.
            }
        }));
    }
    async getSuppliers() {
        await this.ensureSuppliers();
        return this.supplierRepository.find({}, { sort: { createdAt: 1 } });
    }
    async getPublicSuppliers() {
        await this.ensureSuppliers();
        const suppliers = await this.supplierRepository.find({ connected: true }, { sort: { createdAt: 1 } });
        return suppliers.map((supplier) => ({
            ...supplier.toJSON(),
            // Public visitors do not need to see the configured margin.
            defaultMarkup: 0,
        }));
    }
    async getSupplierById(id) {
        this.assertObjectId(id);
        const supplier = await this.supplierRepository.findById(id);
        if (!supplier) {
            throw new errors_1.NotFoundError('Supplier not found');
        }
        return supplier;
    }
    async updateSupplier(id, data, actor) {
        const supplier = await this.getSupplierById(id);
        const updates = {};
        if (data.connected !== undefined) {
            updates.connected = data.connected;
            if (data.connected)
                updates.lastSync = new Date();
        }
        if (data.defaultMarkup !== undefined)
            updates.defaultMarkup = data.defaultMarkup;
        if (data.productCount !== undefined)
            updates.productCount = data.productCount;
        const updated = await this.supplierRepository.updateById(id, updates);
        if (!updated) {
            throw new errors_1.NotFoundError('Supplier not found');
        }
        await this.auditService.logActivity(actor.tenantId, actor.userId, 'update', 'shop_supplier', id, { connected: supplier.connected }, updates);
        return updated;
    }
    async syncSupplier(id, actor) {
        const supplier = await this.getSupplierById(id);
        const updated = await this.supplierRepository.updateById(id, {
            connected: true,
            lastSync: new Date(),
            productCount: supplier.productCount > 0
                ? supplier.productCount
                : shopSeedData_1.dropshipCatalog.filter((item) => item.platform === supplier.platform).length,
        });
        if (!updated) {
            throw new errors_1.NotFoundError('Supplier not found');
        }
        await this.auditService.logActivity(actor.tenantId, actor.userId, 'sync', 'shop_supplier', id);
        return updated;
    }
    getCatalog(platform) {
        if (!platform || platform === 'all')
            return shopSeedData_1.dropshipCatalog;
        return shopSeedData_1.dropshipCatalog.filter((item) => item.platform === platform);
    }
    // ------------------------------------------------------------------- stats
    async getOverviewStats(actor) {
        const orderFilter = this.isSuperAdmin(actor.role)
            ? {}
            : { tenantId: new mongoose_1.default.Types.ObjectId(actor.tenantId) };
        const [products, orders, suppliers] = await Promise.all([
            this.productRepository.find({}),
            this.orderRepository.find(orderFilter),
            this.supplierRepository.find({}),
        ]);
        const paidOrders = orders.filter((order) => order.paymentStatus === 'paid');
        const revenue = roundCurrency(paidOrders.reduce((total, order) => total + order.total, 0));
        const dropshipRevenue = roundCurrency(paidOrders
            .filter((order) => order.dropshipped)
            .reduce((total, order) => total + order.total, 0));
        return {
            totalProducts: products.length,
            activeListings: products.filter((product) => product.status === 'active').length,
            lowStockProducts: products.filter((product) => product.status !== 'archived' && product.stock <= product.lowStockThreshold).length,
            dropshipProducts: products.filter((product) => product.dropshipped).length,
            totalOrders: orders.length,
            openOrders: orders.filter((order) => !['delivered', 'cancelled', 'returned'].includes(order.fulfillmentStatus)).length,
            pendingDeliveries: orders.filter((order) => ['pending', 'processing', 'packed', 'shipped'].includes(order.fulfillmentStatus)).length,
            deliveredOrders: orders.filter((order) => order.fulfillmentStatus === 'delivered').length,
            revenue,
            dropshipRevenue,
            connectedSuppliers: suppliers.filter((supplier) => supplier.connected).length,
            totalSuppliers: suppliers.length,
        };
    }
    assertObjectId(id) {
        if (!mongoose_1.default.isValidObjectId(id)) {
            throw new errors_1.BadRequestError('Invalid identifier');
        }
    }
};
exports.ShopService = ShopService;
exports.ShopService = ShopService = __decorate([
    (0, tsyringe_1.singleton)(),
    __param(0, (0, tsyringe_1.inject)('ShopProductRepository')),
    __param(1, (0, tsyringe_1.inject)('ShopOrderRepository')),
    __param(2, (0, tsyringe_1.inject)('ShopSupplierRepository')),
    __param(3, (0, tsyringe_1.inject)(audit_service_1.AuditService)),
    __metadata("design:paramtypes", [BaseRepository_1.BaseRepository,
        BaseRepository_1.BaseRepository,
        BaseRepository_1.BaseRepository,
        audit_service_1.AuditService])
], ShopService);
//# sourceMappingURL=shop.service.js.map