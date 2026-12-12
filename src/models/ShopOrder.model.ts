import mongoose, { Document, Schema } from 'mongoose';

export type ShopPaymentStatus = 'paid' | 'pending' | 'refunded' | 'failed';

export type ShopFulfillmentStatus =
  | 'pending'
  | 'processing'
  | 'packed'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'returned';

export type ShopDeliveryMethod = 'courier' | 'local_delivery' | 'pickup' | 'dropship';

export interface IShopOrderItem {
  productId: mongoose.Types.ObjectId;
  name: string;
  sku: string;
  quantity: number;
  unitPrice: number;
}

export interface IShopOrder extends Document {
  _id: mongoose.Types.ObjectId;
  tenantId: mongoose.Types.ObjectId;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  items: IShopOrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  paymentStatus: ShopPaymentStatus;
  fulfillmentStatus: ShopFulfillmentStatus;
  deliveryMethod: ShopDeliveryMethod;
  shippingAddress: string;
  carrier?: string;
  trackingNumber?: string;
  dropshipped: boolean;
  notes?: string;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const shopOrderItemSchema = new Schema<IShopOrderItem>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'ShopProduct', required: true },
    name: { type: String, required: true },
    sku: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const shopOrderSchema = new Schema<IShopOrder>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true },
    orderNumber: { type: String, required: true, unique: true, trim: true },
    customerName: { type: String, required: true, trim: true },
    customerEmail: { type: String, required: true, lowercase: true, trim: true },
    customerPhone: { type: String, required: true, trim: true },
    items: { type: [shopOrderItemSchema], required: true },
    subtotal: { type: Number, required: true, min: 0 },
    shipping: { type: Number, required: true, min: 0, default: 0 },
    total: { type: Number, required: true, min: 0 },
    paymentStatus: {
      type: String,
      enum: ['paid', 'pending', 'refunded', 'failed'],
      default: 'pending',
    },
    fulfillmentStatus: {
      type: String,
      enum: ['pending', 'processing', 'packed', 'shipped', 'delivered', 'cancelled', 'returned'],
      default: 'pending',
    },
    deliveryMethod: {
      type: String,
      enum: ['courier', 'local_delivery', 'pickup', 'dropship'],
      default: 'local_delivery',
    },
    shippingAddress: { type: String, required: true, trim: true },
    carrier: { type: String, trim: true },
    trackingNumber: { type: String, trim: true },
    dropshipped: { type: Boolean, default: false },
    notes: { type: String, trim: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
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

shopOrderSchema.index({ tenantId: 1, createdAt: -1 });
shopOrderSchema.index({ fulfillmentStatus: 1 });
shopOrderSchema.index({ paymentStatus: 1 });

const ShopOrder = mongoose.model<IShopOrder>('ShopOrder', shopOrderSchema);

export default ShopOrder;
