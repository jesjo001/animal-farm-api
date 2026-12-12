import { Router } from 'express';
import {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  duplicateProduct,
  getOrders,
  getOrder,
  createOrder,
  updateOrder,
  getSuppliers,
  updateSupplier,
  syncSupplier,
  getSupplierCatalog,
  getOverviewStats,
} from '../controllers/shop.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { tenantContext } from '../middlewares/tenantContext.middleware';

const router = Router();

// All shop routes require authentication and tenant context
router.use(authenticate);
router.use(tenantContext);

// Storefront + listings
router.get('/products', getProducts);
router.get('/products/:id', getProduct);
router.post('/products', authorize('superadmin'), createProduct);
router.post('/products/:id/duplicate', authorize('superadmin'), duplicateProduct);
router.put('/products/:id', authorize('superadmin'), updateProduct);
router.delete('/products/:id', authorize('superadmin'), deleteProduct);

// Orders, sales, and delivery management
router.get('/orders', getOrders);
router.get('/orders/:id', getOrder);
router.post('/orders', createOrder);
router.patch(
  '/orders/:id',
  authorize('superadmin', 'tenant_admin', 'manager'),
  updateOrder
);

// Dropshipping suppliers
router.get('/suppliers', getSuppliers);
router.get('/suppliers/catalog', authorize('superadmin'), getSupplierCatalog);
router.patch('/suppliers/:id', authorize('superadmin'), updateSupplier);
router.post('/suppliers/:id/sync', authorize('superadmin'), syncSupplier);

// Console overview
router.get('/stats/overview', authorize('superadmin'), getOverviewStats);

export default router;
