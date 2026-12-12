import mongoose, { Document, Schema } from 'mongoose';

export type ShopSupplierPlatform =
  | 'farmflow'
  | 'local'
  | 'aliexpress'
  | 'alibaba'
  | 'cjdropshipping';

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

const shopSupplierSchema = new Schema<IShopSupplier>(
  {
    platform: {
      type: String,
      enum: ['farmflow', 'local', 'aliexpress', 'alibaba', 'cjdropshipping'],
      required: true,
      unique: true,
    },
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    connected: { type: Boolean, default: false },
    lastSync: { type: Date },
    productCount: { type: Number, min: 0, default: 0 },
    defaultMarkup: { type: Number, min: 0, default: 30 },
    website: { type: String, required: true, trim: true },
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

const ShopSupplier = mongoose.model<IShopSupplier>('ShopSupplier', shopSupplierSchema);

export default ShopSupplier;
