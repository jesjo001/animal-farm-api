import { Request, Response, NextFunction } from 'express';
import { container } from 'tsyringe';
import { ShopService } from '../services/shop.service';
import {
  createShopOrderSchema,
  createShopProductSchema,
  importShopProductsSchema,
  previewDropshipProductSchema,
  updateShopOrderSchema,
  updateShopProductSchema,
  updateShopSupplierSchema,
} from '../utils/validators';

const shopService = container.resolve(ShopService);

const getActor = (req: Request) => ({
  userId: req.user!._id.toString(),
  tenantId: req.tenantId!,
  role: req.user!.role,
});

// ------------------------------------------------------------------ products

export const getProducts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const includeAll = req.user!.role === 'superadmin';
    const products = await shopService.getProducts(req.query, includeAll);

    res.json({
      success: true,
      data: products,
    });
  } catch (error) {
    next(error);
  }
};

export const getProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const product = await shopService.getProductById(req.params.id);

    res.json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

export const getPublicProducts = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const products = await shopService.getPublicProducts(req.query);

    res.json({
      success: true,
      data: products,
    });
  } catch (error) {
    next(error);
  }
};

export const getPublicProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const product = await shopService.getPublicProductById(req.params.id);

    res.json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = createShopProductSchema.parse(req.body);
    const product = await shopService.createProduct(data, getActor(req));

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = updateShopProductSchema.parse(req.body);
    const product = await shopService.updateProduct(req.params.id, data, getActor(req));

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await shopService.deleteProduct(req.params.id, getActor(req));

    res.json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const duplicateProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const product = await shopService.duplicateProduct(req.params.id, getActor(req));

    res.status(201).json({
      success: true,
      message: 'Product duplicated successfully',
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

// -------------------------------------------------------------------- orders

export const getOrders = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const orders = await shopService.getOrders(req.query, getActor(req));

    res.json({
      success: true,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

export const getOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const order = await shopService.getOrderById(req.params.id, getActor(req));

    res.json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

export const createOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = createShopOrderSchema.parse(req.body);
    const order = await shopService.createOrder(data, getActor(req));

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

export const updateOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = updateShopOrderSchema.parse(req.body);
    const order = await shopService.updateOrder(req.params.id, data, getActor(req));

    res.json({
      success: true,
      message: 'Order updated successfully',
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

// ----------------------------------------------------------------- suppliers

export const getSuppliers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const suppliers = await shopService.getSuppliers();

    res.json({
      success: true,
      data: suppliers,
    });
  } catch (error) {
    next(error);
  }
};

export const getPublicSuppliers = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const suppliers = await shopService.getPublicSuppliers();

    res.json({
      success: true,
      data: suppliers,
    });
  } catch (error) {
    next(error);
  }
};

export const updateSupplier = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = updateShopSupplierSchema.parse(req.body);
    const supplier = await shopService.updateSupplier(req.params.id, data, getActor(req));

    res.json({
      success: true,
      message: 'Supplier updated successfully',
      data: supplier,
    });
  } catch (error) {
    next(error);
  }
};

export const syncSupplier = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const supplier = await shopService.syncSupplier(req.params.id, getActor(req));

    res.json({
      success: true,
      message: 'Supplier catalog synced successfully',
      data: supplier,
    });
  } catch (error) {
    next(error);
  }
};

export const getSupplierCatalog = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const catalog = shopService.getCatalog(
      typeof req.query.platform === 'string' ? req.query.platform : undefined
    );

    res.json({
      success: true,
      data: catalog,
    });
  } catch (error) {
    next(error);
  }
};

export const previewDropshipImport = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { platform, url } = previewDropshipProductSchema.parse(req.body);
    const item = await shopService.previewDropshipProduct(platform, url);

    res.json({
      success: true,
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

export const importDropshipProducts = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { products } = importShopProductsSchema.parse(req.body);
    const created = await shopService.importProducts(products, getActor(req));

    res.status(201).json({
      success: true,
      message: `${created.length} product${created.length === 1 ? '' : 's'} imported successfully`,
      data: created,
    });
  } catch (error) {
    next(error);
  }
};

// --------------------------------------------------------------------- stats

export const getOverviewStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await shopService.getOverviewStats(getActor(req));

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};
