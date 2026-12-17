"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getOverviewStats = exports.importDropshipProducts = exports.previewDropshipImport = exports.getSupplierCatalog = exports.syncSupplier = exports.updateSupplier = exports.getPublicSuppliers = exports.getSuppliers = exports.updateOrder = exports.createOrder = exports.getOrder = exports.getOrders = exports.duplicateProduct = exports.deleteProduct = exports.updateProduct = exports.createProduct = exports.getPublicProduct = exports.getPublicProducts = exports.getProduct = exports.getProducts = void 0;
const tsyringe_1 = require("tsyringe");
const shop_service_1 = require("../services/shop.service");
const validators_1 = require("../utils/validators");
const shopService = tsyringe_1.container.resolve(shop_service_1.ShopService);
const getActor = (req) => ({
    userId: req.user._id.toString(),
    tenantId: req.tenantId,
    role: req.user.role,
});
// ------------------------------------------------------------------ products
const getProducts = async (req, res, next) => {
    try {
        const includeAll = req.user.role === 'superadmin';
        const products = await shopService.getProducts(req.query, includeAll);
        res.json({
            success: true,
            data: products,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getProducts = getProducts;
const getProduct = async (req, res, next) => {
    try {
        const product = await shopService.getProductById(req.params.id);
        res.json({
            success: true,
            data: product,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getProduct = getProduct;
const getPublicProducts = async (req, res, next) => {
    try {
        const products = await shopService.getPublicProducts(req.query);
        res.json({
            success: true,
            data: products,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getPublicProducts = getPublicProducts;
const getPublicProduct = async (req, res, next) => {
    try {
        const product = await shopService.getPublicProductById(req.params.id);
        res.json({
            success: true,
            data: product,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getPublicProduct = getPublicProduct;
const createProduct = async (req, res, next) => {
    try {
        const data = validators_1.createShopProductSchema.parse(req.body);
        const product = await shopService.createProduct(data, getActor(req));
        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            data: product,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.createProduct = createProduct;
const updateProduct = async (req, res, next) => {
    try {
        const data = validators_1.updateShopProductSchema.parse(req.body);
        const product = await shopService.updateProduct(req.params.id, data, getActor(req));
        res.json({
            success: true,
            message: 'Product updated successfully',
            data: product,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.updateProduct = updateProduct;
const deleteProduct = async (req, res, next) => {
    try {
        await shopService.deleteProduct(req.params.id, getActor(req));
        res.json({
            success: true,
            message: 'Product deleted successfully',
        });
    }
    catch (error) {
        next(error);
    }
};
exports.deleteProduct = deleteProduct;
const duplicateProduct = async (req, res, next) => {
    try {
        const product = await shopService.duplicateProduct(req.params.id, getActor(req));
        res.status(201).json({
            success: true,
            message: 'Product duplicated successfully',
            data: product,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.duplicateProduct = duplicateProduct;
// -------------------------------------------------------------------- orders
const getOrders = async (req, res, next) => {
    try {
        const orders = await shopService.getOrders(req.query, getActor(req));
        res.json({
            success: true,
            data: orders,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getOrders = getOrders;
const getOrder = async (req, res, next) => {
    try {
        const order = await shopService.getOrderById(req.params.id, getActor(req));
        res.json({
            success: true,
            data: order,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getOrder = getOrder;
const createOrder = async (req, res, next) => {
    try {
        const data = validators_1.createShopOrderSchema.parse(req.body);
        const order = await shopService.createOrder(data, getActor(req));
        res.status(201).json({
            success: true,
            message: 'Order placed successfully',
            data: order,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.createOrder = createOrder;
const updateOrder = async (req, res, next) => {
    try {
        const data = validators_1.updateShopOrderSchema.parse(req.body);
        const order = await shopService.updateOrder(req.params.id, data, getActor(req));
        res.json({
            success: true,
            message: 'Order updated successfully',
            data: order,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.updateOrder = updateOrder;
// ----------------------------------------------------------------- suppliers
const getSuppliers = async (req, res, next) => {
    try {
        const suppliers = await shopService.getSuppliers();
        res.json({
            success: true,
            data: suppliers,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getSuppliers = getSuppliers;
const getPublicSuppliers = async (_req, res, next) => {
    try {
        const suppliers = await shopService.getPublicSuppliers();
        res.json({
            success: true,
            data: suppliers,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getPublicSuppliers = getPublicSuppliers;
const updateSupplier = async (req, res, next) => {
    try {
        const data = validators_1.updateShopSupplierSchema.parse(req.body);
        const supplier = await shopService.updateSupplier(req.params.id, data, getActor(req));
        res.json({
            success: true,
            message: 'Supplier updated successfully',
            data: supplier,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.updateSupplier = updateSupplier;
const syncSupplier = async (req, res, next) => {
    try {
        const supplier = await shopService.syncSupplier(req.params.id, getActor(req));
        res.json({
            success: true,
            message: 'Supplier catalog synced successfully',
            data: supplier,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.syncSupplier = syncSupplier;
const getSupplierCatalog = async (req, res, next) => {
    try {
        const catalog = shopService.getCatalog(typeof req.query.platform === 'string' ? req.query.platform : undefined);
        res.json({
            success: true,
            data: catalog,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getSupplierCatalog = getSupplierCatalog;
const previewDropshipImport = async (req, res, next) => {
    try {
        const { platform, url } = validators_1.previewDropshipProductSchema.parse(req.body);
        const item = await shopService.previewDropshipProduct(platform, url);
        res.json({
            success: true,
            data: item,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.previewDropshipImport = previewDropshipImport;
const importDropshipProducts = async (req, res, next) => {
    try {
        const { products } = validators_1.importShopProductsSchema.parse(req.body);
        const created = await shopService.importProducts(products, getActor(req));
        res.status(201).json({
            success: true,
            message: `${created.length} product${created.length === 1 ? '' : 's'} imported successfully`,
            data: created,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.importDropshipProducts = importDropshipProducts;
// --------------------------------------------------------------------- stats
const getOverviewStats = async (req, res, next) => {
    try {
        const stats = await shopService.getOverviewStats(getActor(req));
        res.json({
            success: true,
            data: stats,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getOverviewStats = getOverviewStats;
//# sourceMappingURL=shop.controller.js.map