import mongoose, { Document } from 'mongoose';
export type ShopSupplierPlatform = 'farmflow' | 'local' | 'aliexpress' | 'alibaba' | 'cjdropshipping';
export interface IShopSupplier extends Document {
    _id: mongoose.Types.ObjectId;
    platform: ShopSupplierPlatform;
    name: string;
    description: string;
    connected: boolean;
    lastSync?: Date;
    productCount: number;
    defaultMarkup: number;
    website: string;
    createdAt: Date;
    updatedAt: Date;
}
declare const ShopSupplier: mongoose.Model<IShopSupplier, {}, {}, {}, mongoose.Document<unknown, {}, IShopSupplier, {}, {}> & IShopSupplier & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default ShopSupplier;
//# sourceMappingURL=ShopSupplier.model.d.ts.map