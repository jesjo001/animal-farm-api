import { singleton, inject } from 'tsyringe';
import mongoose from 'mongoose';
import { BaseRepository } from '../repositories/BaseRepository';
import { AuditService } from './audit.service';
import { IShopProduct } from '../models/ShopProduct.model';
import { IShopOrder } from '../models/ShopOrder.model';
import { IShopSupplier } from '../models/ShopSupplier.model';
import { createShopOrderSchema } from '../utils/validators';
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from '../utils/errors';
import { defaultShopSuppliers, dropshipCatalog } from '../data/shopSeedData';

const FREE_SHIPPING_THRESHOLD = 50;
const FLAT_SHIPPING_RATE = 5.99;

const roundCurrency = (value: number) => Math.round(value * 100) / 100;

interface ShopActor {
  userId: string;
  tenantId: string;
  role: string;
}

@singleton()
export class ShopService {
  constructor(
    @inject('ShopProductRepository') private productRepository: BaseRepository<IShopProduct>,
    @inject('ShopOrderRepository') private orderRepository: BaseRepository<IShopOrder>,
    @inject('ShopSupplierRepository') private supplierRepository: BaseRepository<IShopSupplier>,
    @inject(AuditService) private auditService: AuditService
  ) {}

  private isSuperAdmin(role: string) {
    return role === 'superadmin';
  }

  // ---------------------------------------------------------------- products

  async getProducts(query: Record<string, any>, includeAll: boolean): Promise<IShopProduct[]> {
    const filters: Record<string, any> = {};

    if (includeAll) {
      if (query.status && query.status !== 'all') filters.status = query.status;
    } else {
      filters.status = 'active';
    }

    if (query.category && query.category !== 'all') filters.category = query.category;
    if (query.supplierPlatform) filters.supplierPlatform = query.supplierPlatform;
    if (query.featured === 'true') filters.featured = true;
    if (query.search) {
      filters.$or = [
        { name: { $regex: query.search, $options: 'i' } },
        { sku: { $regex: query.search, $options: 'i' } },
        { supplierName: { $regex: query.search, $options: 'i' } },
        { tags: { $regex: query.search, $options: 'i' } },
      ];
    }

    const sort: Record<string, 1 | -1> =
      query.sort === 'price_asc'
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

  async getProductById(id: string): Promise<IShopProduct> {
    this.assertObjectId(id);
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new NotFoundError('Product not found');
    }
    return product;
  }

  async getPublicProducts(query: Record<string, any>): Promise<any[]> {
    const products = await this.getProducts(query, false);
    return products.map((product) => ({
      ...product.toJSON(),
      // Never expose internal margin data on the public storefront.
      cost: 0,
    }));
  }

  async getPublicProductById(id: string): Promise<any> {
    const product = await this.getProductById(id);
    if (product.status !== 'active') {
      throw new NotFoundError('Product not found');
    }
    return {
      ...product.toJSON(),
      cost: 0,
    };
  }

  async createProduct(
    data: Record<string, any>,
    actor: ShopActor
  ): Promise<IShopProduct> {
    const sku = String(data.sku).trim().toUpperCase();
    const existing = await this.productRepository.findOne({ sku });
    if (existing) {
      throw new ConflictError('A product with this SKU already exists');
    }

    const product = await this.productRepository.create({
      ...data,
      sku,
      createdBy: new mongoose.Types.ObjectId(actor.userId),
      updatedBy: new mongoose.Types.ObjectId(actor.userId),
    });

    await this.auditService.logActivity(
      actor.tenantId,
      actor.userId,
      'create',
      'shop_product',
      product._id.toString(),
      undefined,
      data
    );

    return product;
  }

  async updateProduct(
    id: string,
    data: Record<string, any>,
    actor: ShopActor
  ): Promise<IShopProduct> {
    const product = await this.getProductById(id);

    if (data.sku && String(data.sku).toUpperCase() !== product.sku) {
      const sku = String(data.sku).trim().toUpperCase();
      const existing = await this.productRepository.findOne({ sku });
      if (existing && existing._id.toString() !== id) {
        throw new ConflictError('A product with this SKU already exists');
      }
      data.sku = sku;
    }

    const oldValues = product.toObject();
    const updated = await this.productRepository.updateById(id, {
      ...data,
      updatedBy: new mongoose.Types.ObjectId(actor.userId),
    });

    if (!updated) {
      throw new NotFoundError('Product not found');
    }

    await this.auditService.logActivity(
      actor.tenantId,
      actor.userId,
      'update',
      'shop_product',
      id,
      oldValues,
      data
    );

    return updated;
  }

  async deleteProduct(id: string, actor: ShopActor): Promise<void> {
    const product = await this.getProductById(id);
    await this.productRepository.deleteById(id);

    await this.auditService.logActivity(
      actor.tenantId,
      actor.userId,
      'delete',
      'shop_product',
      id,
      product.toObject()
    );
  }

  async duplicateProduct(id: string, actor: ShopActor): Promise<IShopProduct> {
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
      createdBy: new mongoose.Types.ObjectId(actor.userId),
      updatedBy: new mongoose.Types.ObjectId(actor.userId),
    });

    await this.auditService.logActivity(
      actor.tenantId,
      actor.userId,
      'create',
      'shop_product',
      copy._id.toString(),
      undefined,
      { duplicatedFrom: id }
    );

    return copy;
  }

  // ------------------------------------------------------------------ orders

  async getOrders(
    query: Record<string, any>,
    actor: ShopActor
  ): Promise<IShopOrder[]> {
    const filters: Record<string, any> = {};

    if (!this.isSuperAdmin(actor.role)) {
      filters.tenantId = actor.tenantId;
    } else if (query.tenantId) {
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

  async getOrderById(id: string, actor: ShopActor): Promise<IShopOrder> {
    this.assertObjectId(id);
    const order = await this.orderRepository.findById(id);
    if (!order) {
      throw new NotFoundError('Order not found');
    }
    if (
      !this.isSuperAdmin(actor.role) &&
      order.tenantId.toString() !== actor.tenantId
    ) {
      throw new ForbiddenError('You do not have access to this order');
    }
    return order;
  }

  async createOrder(data: Record<string, any>, actor: ShopActor): Promise<IShopOrder> {
    const parsed = createShopOrderSchema.parse(data);
    const year = new Date().getFullYear();
    const startOfYear = new Date(year, 0, 1);

    const orderItems = [];
    let subtotal = 0;
    let dropshipped = false;

    for (const item of parsed.items) {
      this.assertObjectId(item.productId);
      const product = await this.productRepository.findById(item.productId);
      if (!product || product.status !== 'active') {
        throw new NotFoundError(`Product ${item.productId} is not available`);
      }
      if (product.stock < item.quantity) {
        throw new ConflictError(
          `Only ${product.stock} ${product.unit}(s) of ${product.name} left in stock`
        );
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
    const shipping =
      parsed.deliveryMethod === 'pickup' || subtotal >= FREE_SHIPPING_THRESHOLD
        ? 0
        : FLAT_SHIPPING_RATE;
    const total = roundCurrency(subtotal + shipping);

    let sequence =
      1049 +
      (await this.orderRepository.count({ createdAt: { $gte: startOfYear } }));
    let orderNumber = `ORD-${year}-${sequence}`;
    while (await this.orderRepository.exists({ orderNumber })) {
      sequence += 1;
      orderNumber = `ORD-${year}-${sequence}`;
    }

    const order = await this.orderRepository.create({
      tenantId: new mongoose.Types.ObjectId(actor.tenantId),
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
      createdBy: new mongoose.Types.ObjectId(actor.userId),
    });

    // Decrement stock and grow sales counters for each purchased product.
    await Promise.all(
      orderItems.map((item) =>
        this.productRepository.updateById(item.productId.toString(), {
          $inc: { stock: -item.quantity, salesCount: item.quantity },
        })
      )
    );

    await this.auditService.logActivity(
      actor.tenantId,
      actor.userId,
      'create',
      'shop_order',
      order._id.toString(),
      undefined,
      { orderNumber, total }
    );

    return order;
  }

  async updateOrder(
    id: string,
    data: Record<string, any>,
    actor: ShopActor
  ): Promise<IShopOrder> {
    const order = await this.getOrderById(id, actor);

    const allowed = [
      'paymentStatus',
      'fulfillmentStatus',
      'carrier',
      'trackingNumber',
      'notes',
      'deliveryMethod',
    ];
    const updates: Record<string, any> = {};
    for (const key of allowed) {
      if (data[key] !== undefined) updates[key] = data[key];
    }

    if (Object.keys(updates).length === 0) {
      throw new BadRequestError('No supported order fields were provided');
    }

    const oldValues = order.toObject();
    const updated = await this.orderRepository.updateById(id, updates);
    if (!updated) {
      throw new NotFoundError('Order not found');
    }

    await this.auditService.logActivity(
      actor.tenantId,
      actor.userId,
      'update',
      'shop_order',
      id,
      oldValues,
      updates
    );

    return updated;
  }

  // --------------------------------------------------------------- suppliers

  private async ensureSuppliers(): Promise<void> {
    const count = await this.supplierRepository.count();
    if (count > 0) return;

    await Promise.all(
      defaultShopSuppliers.map(async (supplier) => {
        try {
          await this.supplierRepository.create({
            ...supplier,
            lastSync: supplier.connected ? new Date() : undefined,
          });
        } catch {
          // Another request may have bootstrapped the supplier concurrently.
        }
      })
    );
  }

  async getSuppliers(): Promise<IShopSupplier[]> {
    await this.ensureSuppliers();
    return this.supplierRepository.find({}, { sort: { createdAt: 1 } });
  }

  async getPublicSuppliers(): Promise<any[]> {
    await this.ensureSuppliers();
    const suppliers = await this.supplierRepository.find(
      { connected: true },
      { sort: { createdAt: 1 } }
    );
    return suppliers.map((supplier) => ({
      ...supplier.toJSON(),
      // Public visitors do not need to see the configured margin.
      defaultMarkup: 0,
    }));
  }

  async getSupplierById(id: string): Promise<IShopSupplier> {
    this.assertObjectId(id);
    const supplier = await this.supplierRepository.findById(id);
    if (!supplier) {
      throw new NotFoundError('Supplier not found');
    }
    return supplier;
  }

  async updateSupplier(
    id: string,
    data: Record<string, any>,
    actor: ShopActor
  ): Promise<IShopSupplier> {
    const supplier = await this.getSupplierById(id);
    const updates: Record<string, any> = {};

    if (data.connected !== undefined) {
      updates.connected = data.connected;
      if (data.connected) updates.lastSync = new Date();
    }
    if (data.defaultMarkup !== undefined) updates.defaultMarkup = data.defaultMarkup;
    if (data.productCount !== undefined) updates.productCount = data.productCount;

    const updated = await this.supplierRepository.updateById(id, updates);
    if (!updated) {
      throw new NotFoundError('Supplier not found');
    }

    await this.auditService.logActivity(
      actor.tenantId,
      actor.userId,
      'update',
      'shop_supplier',
      id,
      { connected: supplier.connected },
      updates
    );

    return updated;
  }

  async syncSupplier(id: string, actor: ShopActor): Promise<IShopSupplier> {
    const supplier = await this.getSupplierById(id);
    const updated = await this.supplierRepository.updateById(id, {
      connected: true,
      lastSync: new Date(),
      productCount:
        supplier.productCount > 0
          ? supplier.productCount
          : dropshipCatalog.filter((item) => item.platform === supplier.platform).length,
    });

    if (!updated) {
      throw new NotFoundError('Supplier not found');
    }

    await this.auditService.logActivity(
      actor.tenantId,
      actor.userId,
      'sync',
      'shop_supplier',
      id
    );

    return updated;
  }

  getCatalog(platform?: string): any[] {
    if (!platform || platform === 'all') return dropshipCatalog;
    return dropshipCatalog.filter((item) => item.platform === platform);
  }

  // ------------------------------------------------------------------- stats

  async getOverviewStats(actor: ShopActor) {
    const orderFilter = this.isSuperAdmin(actor.role)
      ? {}
      : { tenantId: new mongoose.Types.ObjectId(actor.tenantId) };

    const [products, orders, suppliers] = await Promise.all([
      this.productRepository.find({}),
      this.orderRepository.find(orderFilter),
      this.supplierRepository.find({}),
    ]);

    const paidOrders = orders.filter((order) => order.paymentStatus === 'paid');
    const revenue = roundCurrency(
      paidOrders.reduce((total, order) => total + order.total, 0)
    );
    const dropshipRevenue = roundCurrency(
      paidOrders
        .filter((order) => order.dropshipped)
        .reduce((total, order) => total + order.total, 0)
    );

    return {
      totalProducts: products.length,
      activeListings: products.filter((product) => product.status === 'active').length,
      lowStockProducts: products.filter(
        (product) => product.status !== 'archived' && product.stock <= product.lowStockThreshold
      ).length,
      dropshipProducts: products.filter((product) => product.dropshipped).length,
      totalOrders: orders.length,
      openOrders: orders.filter(
        (order) => !['delivered', 'cancelled', 'returned'].includes(order.fulfillmentStatus)
      ).length,
      pendingDeliveries: orders.filter((order) =>
        ['pending', 'processing', 'packed', 'shipped'].includes(order.fulfillmentStatus)
      ).length,
      deliveredOrders: orders.filter((order) => order.fulfillmentStatus === 'delivered').length,
      revenue,
      dropshipRevenue,
      connectedSuppliers: suppliers.filter((supplier) => supplier.connected).length,
      totalSuppliers: suppliers.length,
    };
  }

  private assertObjectId(id: string): void {
    if (!mongoose.isValidObjectId(id)) {
      throw new BadRequestError('Invalid identifier');
    }
  }
}
