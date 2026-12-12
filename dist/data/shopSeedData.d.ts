import { ShopCategory, ShopProductStatus, ShopSupplierPlatform } from '../models/ShopProduct.model';
export interface DropshipCatalogItem {
    id: string;
    platform: ShopSupplierPlatform;
    name: string;
    category: ShopCategory;
    description: string;
    cost: number;
    suggestedPrice: number;
    unit: string;
    stock: number;
    supplierName: string;
    supplierUrl: string;
}
export declare const defaultShopSuppliers: {
    platform: ShopSupplierPlatform;
    name: string;
    description: string;
    connected: boolean;
    productCount: number;
    defaultMarkup: number;
    website: string;
}[];
export declare const dropshipCatalog: DropshipCatalogItem[];
export interface ShopProductSeed {
    name: string;
    sku: string;
    category: ShopCategory;
    description: string;
    price: number;
    compareAtPrice?: number;
    cost: number;
    stock: number;
    lowStockThreshold: number;
    unit: string;
    supplierPlatform: ShopSupplierPlatform;
    supplierName: string;
    supplierUrl?: string;
    dropshipped: boolean;
    status: ShopProductStatus;
    featured: boolean;
    rating: number;
    reviews: number;
    salesCount: number;
    tags: string[];
}
export declare const defaultShopProducts: ShopProductSeed[];
//# sourceMappingURL=shopSeedData.d.ts.map