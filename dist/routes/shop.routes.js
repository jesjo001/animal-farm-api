"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const shop_controller_1 = require("../controllers/shop.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const tenantContext_middleware_1 = require("../middlewares/tenantContext.middleware");
const router = (0, express_1.Router)();
// Public storefront: visitors can browse active listings and suppliers without an account.
router.get('/storefront/products', shop_controller_1.getPublicProducts);
router.get('/storefront/products/:id', shop_controller_1.getPublicProduct);
router.get('/storefront/suppliers', shop_controller_1.getPublicSuppliers);
// All other shop routes require authentication and tenant context
router.use(auth_middleware_1.authenticate);
router.use(tenantContext_middleware_1.tenantContext);
// Storefront + listings
router.get('/products', shop_controller_1.getProducts);
router.get('/products/:id', shop_controller_1.getProduct);
router.post('/products', (0, auth_middleware_1.authorize)('superadmin'), shop_controller_1.createProduct);
router.post('/products/:id/duplicate', (0, auth_middleware_1.authorize)('superadmin'), shop_controller_1.duplicateProduct);
router.put('/products/:id', (0, auth_middleware_1.authorize)('superadmin'), shop_controller_1.updateProduct);
router.delete('/products/:id', (0, auth_middleware_1.authorize)('superadmin'), shop_controller_1.deleteProduct);
// Orders, sales, and delivery management
router.get('/orders', shop_controller_1.getOrders);
router.get('/orders/:id', shop_controller_1.getOrder);
router.post('/orders', shop_controller_1.createOrder);
router.patch('/orders/:id', (0, auth_middleware_1.authorize)('superadmin', 'tenant_admin', 'manager'), shop_controller_1.updateOrder);
// Dropshipping suppliers
router.get('/suppliers', shop_controller_1.getSuppliers);
router.get('/suppliers/catalog', (0, auth_middleware_1.authorize)('superadmin'), shop_controller_1.getSupplierCatalog);
router.post('/suppliers/import/preview', (0, auth_middleware_1.authorize)('superadmin'), shop_controller_1.previewDropshipImport);
router.post('/suppliers/import', (0, auth_middleware_1.authorize)('superadmin'), shop_controller_1.importDropshipProducts);
router.patch('/suppliers/:id', (0, auth_middleware_1.authorize)('superadmin'), shop_controller_1.updateSupplier);
router.post('/suppliers/:id/sync', (0, auth_middleware_1.authorize)('superadmin'), shop_controller_1.syncSupplier);
// Console overview
router.get('/stats/overview', (0, auth_middleware_1.authorize)('superadmin'), shop_controller_1.getOverviewStats);
exports.default = router;
//# sourceMappingURL=shop.routes.js.map