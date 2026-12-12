import mongoose, { Document } from 'mongoose';
export type ShopPaymentStatus = 'paid' | 'pending' | 'refunded' | 'failed';
export type ShopFulfillmentStatus = 'pending' | 'processing' | 'packed' | 'shipped' | 'delivered' | 'cancelled' | 'returned';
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
declare const ShopOrder: mongoose.Model<IShopOrder, {}, {}, {}, mongoose.Document<unknown, {}, IShopOrder, {}, {}> & IShopOrder & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default ShopOrder;
//# sourceMappingURL=ShopOrder.model.d.ts.map