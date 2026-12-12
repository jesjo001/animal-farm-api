import mongoose, { Document } from 'mongoose';
export type ShopCategory = 'feed' | 'health' | 'equipment' | 'poultry' | 'seeds' | 'tools' | 'produce';
export type ShopProductStatus = 'active' | 'draft' | 'archived';
export type ShopSupplierPlatform = 'farmflow' | 'local' | 'aliexpress' | 'alibaba' | 'cjdropshipping';
export interface IShopProduct extends Document {
    _id: mongoose.Types.ObjectId;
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
    imageUrl?: string;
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
    createdBy?: mongoose.Types.ObjectId;
    updatedBy?: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}
declare const ShopProduct: mongoose.Model<IShopProduct, {}, {}, {}, mongoose.Document<unknown, {}, IShopProduct, {}, {}> & IShopProduct & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default ShopProduct;
//# sourceMappingURL=ShopProduct.model.d.ts.map