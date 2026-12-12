"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importStar(require("mongoose"));
const shopProductSchema = new mongoose_1.Schema({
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
    createdBy: { type: mongoose_1.Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: mongoose_1.Schema.Types.ObjectId, ref: 'User' },
}, {
    timestamps: true,
    toJSON: {
        virtuals: true,
        transform: (_doc, ret) => {
            ret.id = ret._id.toString();
            delete ret._id;
            delete ret.__v;
            return ret;
        },
    },
});
shopProductSchema.index({ status: 1, category: 1 });
shopProductSchema.index({ featured: -1, salesCount: -1 });
shopProductSchema.index({ name: 'text', description: 'text', tags: 'text' });
const ShopProduct = mongoose_1.default.model('ShopProduct', shopProductSchema);
exports.default = ShopProduct;
//# sourceMappingURL=ShopProduct.model.js.map