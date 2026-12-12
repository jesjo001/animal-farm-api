"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const mongoose_1 = __importDefault(require("mongoose"));
const database_1 = __importDefault(require("../config/database"));
const Tenant_model_1 = __importDefault(require("../models/Tenant.model"));
const User_model_1 = __importDefault(require("../models/User.model"));
const ShopProduct_model_1 = __importDefault(require("../models/ShopProduct.model"));
const ShopSupplier_model_1 = __importDefault(require("../models/ShopSupplier.model"));
const password_util_1 = require("../utils/password.util");
const shopSeedData_1 = require("../data/shopSeedData");
const SUPER_ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || 'admin@farmflow.com';
const SUPER_ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'FarmFlow123!';
const seed = async () => {
    await (0, database_1.default)();
    // 1. Marketplace tenant + super admin account
    const tenant = await Tenant_model_1.default.findOneAndUpdate({ email: SUPER_ADMIN_EMAIL }, {
        $setOnInsert: {
            name: 'FarmFlow Marketplace',
            ownerName: 'FarmFlow Admin',
            email: SUPER_ADMIN_EMAIL,
            currency: 'USD',
            isActive: true,
            subscriptionPlan: 'business',
        },
    }, { new: true, upsert: true });
    const existingAdmin = await User_model_1.default.findOne({ email: SUPER_ADMIN_EMAIL });
    if (!existingAdmin) {
        await User_model_1.default.create({
            tenantId: tenant._id,
            name: 'FarmFlow Admin',
            email: SUPER_ADMIN_EMAIL,
            password: await (0, password_util_1.hashPassword)(SUPER_ADMIN_PASSWORD),
            role: 'superadmin',
            isActive: true,
        });
        console.log(`Created super admin ${SUPER_ADMIN_EMAIL} / ${SUPER_ADMIN_PASSWORD}`);
    }
    // 2. Dropshipping suppliers
    for (const supplier of shopSeedData_1.defaultShopSuppliers) {
        await ShopSupplier_model_1.default.findOneAndUpdate({ platform: supplier.platform }, {
            $setOnInsert: {
                ...supplier,
                lastSync: supplier.connected ? new Date() : undefined,
            },
        }, { new: true, upsert: true });
    }
    console.log(`Seeded ${shopSeedData_1.defaultShopSuppliers.length} suppliers`);
    // 3. Marketplace products
    for (const product of shopSeedData_1.defaultShopProducts) {
        await ShopProduct_model_1.default.findOneAndUpdate({ sku: product.sku }, { $setOnInsert: product }, { new: true, upsert: true });
    }
    console.log(`Seeded ${shopSeedData_1.defaultShopProducts.length} products`);
    await mongoose_1.default.connection.close();
    console.log('Shop seed complete');
    process.exit(0);
};
seed().catch(async (error) => {
    console.error('Shop seed failed:', error);
    await mongoose_1.default.connection.close().catch(() => undefined);
    process.exit(1);
});
//# sourceMappingURL=seedShop.js.map