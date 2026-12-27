import { Router } from 'express';
import {
  getProducts,
  getProduct,
  getPublicProducts,
  getPublicProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  duplicateProduct,
  getOrders,
  getOrder,
  createOrder,
  updateOrder,
  getSuppliers,
  getPublicSuppliers,
  updateSupplier,
  syncSupplier,
  getSupplierCatalog,
  previewDropshipImport,
  importDropshipProducts,
  getOverviewStats,
} from '../controllers/shop.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { tenantContext } from '../middlewares/tenantContext.middleware';

const router = Router();

// Public storefront: visitors can browse active listings and suppliers without an account.
router.get('/storefront/products', getPublicProducts);
router.get('/storefront/products/:id', getPublicProduct);
router.get('/storefront/suppliers', getPublicSuppliers);

// All other shop routes require authentication and tenant context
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
router.post('/suppliers/import/preview', authorize('superadmin'), previewDropshipImport);
router.post('/suppliers/import', authorize('superadmin'), importDropshipProducts);
router.patch('/suppliers/:id', authorize('superadmin'), updateSupplier);
router.post('/suppliers/:id/sync', authorize('superadmin'), syncSupplier);

// Console overview
router.get('/stats/overview', authorize('superadmin'), getOverviewStats);

export default router;
