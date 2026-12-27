import { BaseRepository } from '../repositories/BaseRepository';
import { AuditService } from './audit.service';
import { IShopProduct } from '../models/ShopProduct.model';
import { IShopOrder } from '../models/ShopOrder.model';
import { IShopSupplier } from '../models/ShopSupplier.model';
interface ShopActor {
    userId: string;
    tenantId: string;
    role: string;
}
export declare class ShopService {
    private productRepository;
    private orderRepository;
    private supplierRepository;
    private auditService;
    constructor(productRepository: BaseRepository<IShopProduct>, orderRepository: BaseRepository<IShopOrder>, supplierRepository: BaseRepository<IShopSupplier>, auditService: AuditService);
    private isSuperAdmin;
    getProducts(query: Record<string, any>, includeAll: boolean): Promise<IShopProduct[]>;
    getProductById(id: string): Promise<IShopProduct>;
    getPublicProducts(query: Record<string, any>): Promise<any[]>;
    getPublicProductById(id: string): Promise<any>;
    importProducts(drafts: Record<string, any>[], actor: ShopActor): Promise<IShopProduct[]>;
    private normalizeSupplierUrl;
    previewDropshipProduct(platform: string, url: string): Promise<any>;
    private supplierDomains;
    private parseSupplierUrl;
    private fetchSupplierMetadata;
    private readHtml;
    private resolveImageUrl;
    private parsePrice;
    private extractMeta;
    private extractTitle;
    private decodeHtml;
    private inferCategory;
    createProduct(data: Record<string, any>, actor: ShopActor): Promise<IShopProduct>;
    updateProduct(id: string, data: Record<string, any>, actor: ShopActor): Promise<IShopProduct>;
    deleteProduct(id: string, actor: ShopActor): Promise<void>;
    duplicateProduct(id: string, actor: ShopActor): Promise<IShopProduct>;
    getOrders(query: Record<string, any>, actor: ShopActor): Promise<IShopOrder[]>;
    getOrderById(id: string, actor: ShopActor): Promise<IShopOrder>;
    createOrder(data: Record<string, any>, actor: ShopActor): Promise<IShopOrder>;
    updateOrder(id: string, data: Record<string, any>, actor: ShopActor): Promise<IShopOrder>;
    private ensureSuppliers;
    getSuppliers(): Promise<IShopSupplier[]>;
    getPublicSuppliers(): Promise<any[]>;
    getSupplierById(id: string): Promise<IShopSupplier>;
    updateSupplier(id: string, data: Record<string, any>, actor: ShopActor): Promise<IShopSupplier>;
    syncSupplier(id: string, actor: ShopActor): Promise<IShopSupplier>;
    getCatalog(platform?: string): any[];
    getOverviewStats(actor: ShopActor): Promise<{
        totalProducts: number;
        activeListings: number;
        lowStockProducts: number;
        dropshipProducts: number;
        totalOrders: number;
        openOrders: number;
        pendingDeliveries: number;
        deliveredOrders: number;
        revenue: number;
        dropshipRevenue: number;
        connectedSuppliers: number;
        totalSuppliers: number;
    }>;
    private assertObjectId;
}
export {};
//# sourceMappingURL=shop.service.d.ts.map