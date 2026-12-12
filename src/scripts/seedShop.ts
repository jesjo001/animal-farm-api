import 'reflect-metadata';
import mongoose from 'mongoose';
import connectDB from '../config/database';
import Tenant from '../models/Tenant.model';
import User from '../models/User.model';
import ShopProduct from '../models/ShopProduct.model';
import ShopSupplier from '../models/ShopSupplier.model';
import { hashPassword } from '../utils/password.util';
import { defaultShopProducts, defaultShopSuppliers } from '../data/shopSeedData';

const SUPER_ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || 'admin@farmflow.com';
const SUPER_ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'FarmFlow123!';

const seed = async () => {
  await connectDB();

  // 1. Marketplace tenant + super admin account
  const tenant = await Tenant.findOneAndUpdate(
    { email: SUPER_ADMIN_EMAIL },
    {
      $setOnInsert: {
        name: 'FarmFlow Marketplace',
        ownerName: 'FarmFlow Admin',
        email: SUPER_ADMIN_EMAIL,
        currency: 'USD',
        isActive: true,
        subscriptionPlan: 'business',
      },
    },
    { new: true, upsert: true }
  );

  const existingAdmin = await User.findOne({ email: SUPER_ADMIN_EMAIL });
  if (!existingAdmin) {
    await User.create({
      tenantId: tenant!._id,
      name: 'FarmFlow Admin',
      email: SUPER_ADMIN_EMAIL,
      password: await hashPassword(SUPER_ADMIN_PASSWORD),
      role: 'superadmin',
      isActive: true,
    });
    console.log(`Created super admin ${SUPER_ADMIN_EMAIL} / ${SUPER_ADMIN_PASSWORD}`);
  }

  // 2. Dropshipping suppliers
  for (const supplier of defaultShopSuppliers) {
    await ShopSupplier.findOneAndUpdate(
      { platform: supplier.platform },
      {
        $setOnInsert: {
          ...supplier,
          lastSync: supplier.connected ? new Date() : undefined,
        },
      },
      { new: true, upsert: true }
    );
  }
  console.log(`Seeded ${defaultShopSuppliers.length} suppliers`);

  // 3. Marketplace products
  for (const product of defaultShopProducts) {
    await ShopProduct.findOneAndUpdate(
      { sku: product.sku },
      { $setOnInsert: product },
      { new: true, upsert: true }
    );
  }
  console.log(`Seeded ${defaultShopProducts.length} products`);

  await mongoose.connection.close();
  console.log('Shop seed complete');
  process.exit(0);
};

seed().catch(async (error) => {
  console.error('Shop seed failed:', error);
  await mongoose.connection.close().catch(() => undefined);
  process.exit(1);
});
