import mongoose, { Document, Schema } from 'mongoose';

export type ShopCategory =
  | 'feed'
  | 'health'
  | 'equipment'
  | 'poultry'
  | 'seeds'
  | 'tools'
  | 'produce';

export type ShopProductStatus = 'active' | 'draft' | 'archived';

export type ShopSupplierPlatform =
  | 'farmflow'
  | 'local'
  | 'aliexpress'
  | 'alibaba'
  | 'cjdropshipping';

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

const shopProductSchema = new Schema<IShopProduct>(
  {
    name: { type: String, required: true, trim: true },
    sku: { type: String, required: true, trim: true, unique: true, uppercase: true },
    category: {
      type: String,
      enum: ['feed', 'health', 'equipment', 'poultry', 'seeds', 'tools', 'produce'],
      required: true,
    },
    description: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, min: 0 },
    cost: { type: Number, required: true, min: 0, default: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    lowStockThreshold: { type: Number, min: 0, default: 10 },
    unit: { type: String, required: true, trim: true, default: 'unit' },
    imageUrl: { type: String, trim: true },
    supplierPlatform: {
      type: String,
      enum: ['farmflow', 'local', 'aliexpress', 'alibaba', 'cjdropshipping'],
      required: true,
      default: 'farmflow',
    },
    supplierName: { type: String, required: true, trim: true },
    supplierUrl: { type: String, trim: true },
    dropshipped: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ['active', 'draft', 'archived'],
      default: 'active',
    },
    featured: { type: Boolean, default: false },
    rating: { type: Number, min: 0, max: 5, default: 0 },
    reviews: { type: Number, min: 0, default: 0 },
    salesCount: { type: Number, min: 0, default: 0 },
    tags: { type: [String], default: [] },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: any) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

shopProductSchema.index({ status: 1, category: 1 });
shopProductSchema.index({ featured: -1, salesCount: -1 });
shopProductSchema.index({ name: 'text', description: 'text', tags: 'text' });

const ShopProduct = mongoose.model<IShopProduct>('ShopProduct', shopProductSchema);

export default ShopProduct;
