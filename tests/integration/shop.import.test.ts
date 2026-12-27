import 'reflect-metadata';
import express from 'express';
import mongoose from 'mongoose';
import request from 'supertest';
import { container } from 'tsyringe';
import { AuditService } from '../../src/services/audit.service';
import { errorHandler } from '../../src/middlewares/errorHandler.middleware';

jest.mock('../../src/config/logger', () => ({
  __esModule: true,
  default: { info: jest.fn(), error: jest.fn(), warn: jest.fn(), debug: jest.fn() },
}));

jest.mock('../../src/middlewares/auth.middleware', () => ({
  authenticate: (req: any, _res: any, next: any) => {
    req.user = {
      _id: new mongoose.Types.ObjectId(),
      email: 'superadmin@farmflow.app',
      role: 'superadmin',
    };
    req.tenantId = new mongoose.Types.ObjectId().toString();
    next();
  },
  authorize: () => (_req: any, _res: any, next: any) => next(),
}));

jest.mock('../../src/middlewares/tenantContext.middleware', () => ({
  tenantContext: (_req: any, _res: any, next: any) => next(),
}));

const matchesFilter = (doc: any, filter: Record<string, any>): boolean =>
  Object.entries(filter).every(([key, condition]) => {
    if (key === '$or') {
      return (condition as Record<string, any>[]).some((entry) => matchesFilter(doc, entry));
    }
    const value = doc[key];
    if (condition && typeof condition === 'object' && !(condition instanceof RegExp)) {
      if ('$in' in condition) return condition.$in.includes(value);
      if ('$gte' in condition) return value >= condition.$gte;
      if ('$regex' in condition) {
        return new RegExp(condition.$regex, condition.$options).test(String(value ?? ''));
      }
    }
    return value === condition;
  });

class InMemoryRepository {
  docs: any[] = [];

  async find(filter: Record<string, any> = {}) {
    return this.docs.filter((doc) => matchesFilter(doc, filter));
  }

  async findOne(filter: Record<string, any>) {
    return (await this.find(filter))[0] ?? null;
  }

  async create(data: Record<string, any>) {
    const _id = new mongoose.Types.ObjectId();
    const plain = { _id, ...data };
    const doc = {
      ...plain,
      toObject: () => ({ ...plain }),
      toJSON: () => ({ id: _id.toString(), ...data }),
    };
    this.docs.push(doc);
    return doc;
  }

  async deleteById(id: string) {
    const index = this.docs.findIndex((doc) => doc._id.toString() === id);
    return index >= 0 ? this.docs.splice(index, 1)[0] : null;
  }
}

const catalogDraft = (sku: string, supplierUrl: string) => ({
  name: 'Automatic Nipple Drinker Kit',
  sku,
  category: 'equipment',
  description: '12-nipple drinker line with pressure regulator.',
  price: 8.96,
  cost: 6.4,
  stock: 320,
  lowStockThreshold: 10,
  unit: 'kit',
  supplierPlatform: 'aliexpress',
  supplierName: 'Sunrise Poultry Supplies',
  supplierUrl,
  dropshipped: true,
  status: 'active',
  featured: false,
  tags: ['dropship', 'aliexpress'],
});

describe('Dropship import HTTP contract (API <-> farmstead-hub)', () => {
  let app: express.Express;
  let productRepo: InMemoryRepository;
  let auditLog: jest.Mock;
  let fetchSpy: jest.SpyInstance;

  beforeAll(() => {
    productRepo = new InMemoryRepository();
    auditLog = jest.fn().mockResolvedValue(undefined);

    container.register('ShopProductRepository', { useValue: productRepo });
    container.register('ShopOrderRepository', { useValue: new InMemoryRepository() });
    container.register('ShopSupplierRepository', { useValue: new InMemoryRepository() });
    container.register<any>(AuditService, { useValue: { logActivity: auditLog } });

    // Load routes after registering repositories because shop.controller resolves
    // ShopService as a singleton at module evaluation time.
    const shopRoutes = require('../../src/routes/shop.routes').default;
    app = express();
    app.use(express.json());
    app.use('/api/shop', shopRoutes);
    app.use(errorHandler);
  });

  beforeEach(() => {
    productRepo.docs = [];
    auditLog.mockClear();
    fetchSpy = jest.spyOn(global, 'fetch');
    fetchSpy.mockReset();
  });

  afterAll(() => {
    fetchSpy.mockRestore();
  });

  describe('POST /api/shop/suppliers/import/preview', () => {
    it('returns a seeded catalog item for a demo link', async () => {
      const response = await request(app)
        .post('/api/shop/suppliers/import/preview')
        .send({
          platform: 'aliexpress',
          url: 'https://www.aliexpress.com/item/1005006123000011.html',
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toMatchObject({
        name: 'Automatic Nipple Drinker Kit',
        cost: 6.4,
        platform: 'aliexpress',
      });
      expect(fetchSpy).not.toHaveBeenCalled();
    });

    it('parses supplier page metadata, price, category, and safe image URL', async () => {
      fetchSpy.mockResolvedValue(
        new Response(
          `<html><head>
            <meta property="og:title" content="56-Egg Digital Incubator &#39;Pro&#39;">
            <meta name="description" content="Automatic turning &amp; humidity control for poultry eggs">
            <meta property="og:image" content="/images/incubator.jpg">
            <meta property="product:price:amount" content="1,234.56">
          </head></html>`,
          { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' } }
        )
      );

      const response = await request(app)
        .post('/api/shop/suppliers/import/preview')
        .send({
          platform: 'alibaba',
          url: 'https://www.alibaba.com/product-detail/9999999999.html',
        });

      expect(response.status).toBe(200);
      expect(response.body.data).toMatchObject({
        platform: 'alibaba',
        name: "56-Egg Digital Incubator 'Pro'",
        category: 'poultry',
        description: 'Automatic turning & humidity control for poultry eggs',
        cost: 1234.56,
        suggestedPrice: 1234.56,
        supplierUrl: 'https://www.alibaba.com/product-detail/9999999999.html',
      });
      expect(response.body.data.imageUrl).toBe('https://www.alibaba.com/images/incubator.jpg');
    });

    it('drops unsafe image URLs from supplier metadata', async () => {
      fetchSpy.mockResolvedValue(
        new Response(
          `<html><head>
            <title>Farm Tool</title>
            <meta property="og:image" content="javascript:alert(1)">
          </head></html>`,
          { status: 200, headers: { 'content-type': 'text/html' } }
        )
      );

      const response = await request(app)
        .post('/api/shop/suppliers/import/preview')
        .send({
          platform: 'aliexpress',
          url: 'https://www.aliexpress.com/item/9999999999.html',
        });

      expect(response.status).toBe(200);
      expect(response.body.data.imageUrl).toBeUndefined();
    });

    it('rejects unsupported platforms, non-HTTPS links, and unrelated domains', async () => {
      const unsupported = await request(app)
        .post('/api/shop/suppliers/import/preview')
        .send({ platform: 'farmflow', url: 'https://www.aliexpress.com/item/1.html' });
      expect(unsupported.status).toBe(400);

      const insecure = await request(app)
        .post('/api/shop/suppliers/import/preview')
        .send({
          platform: 'aliexpress',
          url: 'http://www.aliexpress.com/item/1005006123000011.html',
        });
      expect(insecure.status).toBe(400);
      expect(insecure.body.error.message).toMatch(/HTTPS/);

      const unrelated = await request(app)
        .post('/api/shop/suppliers/import/preview')
        .send({ platform: 'aliexpress', url: 'https://example.com/item/1.html' });
      expect(unrelated.status).toBe(400);
      expect(unrelated.body.error.message).toMatch(/valid aliexpress product link/);
    });

    it('returns the fallback message the frontend relies on when the page cannot be read', async () => {
      fetchSpy.mockResolvedValue(new Response('Not found', { status: 404 }));

      const response = await request(app)
        .post('/api/shop/suppliers/import/preview')
        .send({
          platform: 'cjdropshipping',
          url: 'https://cjdropshipping.com/product/unknown.html',
        });

      expect(response.status).toBe(404);
      expect(response.body.error.message).toMatch(/could not read that supplier page/i);
    });
  });

  describe('POST /api/shop/suppliers/import', () => {
    it('imports multiple drafts, normalizes SKUs, and logs audit activity', async () => {
      const drafts = [
        catalogDraft('ds-dc-1-abc', 'https://www.aliexpress.com/item/1005006123000011.html'),
        {
          ...catalogDraft('ds-url-xyz', 'https://www.alibaba.com/product-detail/888888.html'),
          name: 'Portable Egg Candler',
          supplierPlatform: 'alibaba',
          cost: 4.2,
          price: 7.56,
        },
      ];

      const response = await request(app)
        .post('/api/shop/suppliers/import')
        .send({ products: drafts });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('2 products imported successfully');
      expect(response.body.data).toHaveLength(2);
      expect(response.body.data.map((product: any) => product.sku)).toEqual([
        'DS-DC-1-ABC',
        'DS-URL-XYZ',
      ]);
      expect(productRepo.docs).toHaveLength(2);
      expect(auditLog).toHaveBeenCalledTimes(2);
    });

    it('rejects duplicate SKUs inside one import', async () => {
      const draft = catalogDraft('DS-SAME', 'https://www.aliexpress.com/item/1.html');
      const response = await request(app)
        .post('/api/shop/suppliers/import')
        .send({
          products: [
            draft,
            { ...draft, supplierUrl: 'https://www.aliexpress.com/item/2.html' },
          ],
        });

      expect(response.status).toBe(409);
      expect(response.body.error.message).toMatch(/duplicate SKUs/);
      expect(productRepo.docs).toHaveLength(0);
    });

    it('rejects duplicate supplier links within an import and against existing products', async () => {
      const url = 'https://www.aliexpress.com/item/1005006123000011.html';
      const inBatch = await request(app)
        .post('/api/shop/suppliers/import')
        .send({
          products: [catalogDraft('DS-ONE', url), catalogDraft('DS-TWO', url)],
        });
      expect(inBatch.status).toBe(409);
      expect(inBatch.body.error.message).toMatch(/duplicate supplier links/);

      const first = await request(app)
        .post('/api/shop/suppliers/import')
        .send({ products: [catalogDraft('DS-FIRST', url)] });
      expect(first.status).toBe(201);

      // Client generates a fresh SKU on re-import; the supplier link still blocks it.
      const again = await request(app)
        .post('/api/shop/suppliers/import')
        .send({ products: [catalogDraft('DS-SECOND', `${url}#tracking`)] });
      expect(again.status).toBe(409);
      expect(again.body.error.message).toMatch(/already exists/);
      expect(productRepo.docs).toHaveLength(1);
    });

    it('rejects unsafe imageUrl values in import drafts', async () => {
      const response = await request(app)
        .post('/api/shop/suppliers/import')
        .send({
          products: [
            {
              ...catalogDraft('DS-UNSAFE', 'https://www.aliexpress.com/item/1.html'),
              imageUrl: 'javascript:alert(1)',
            },
          ],
        });

      expect(response.status).toBe(400);
      expect(productRepo.docs).toHaveLength(0);
    });

    it('rolls back earlier products when a later write fails', async () => {
      const originalCreate = productRepo.create.bind(productRepo);
      const createSpy = jest
        .spyOn(productRepo, 'create')
        .mockImplementationOnce((data) => originalCreate(data))
        .mockImplementationOnce(() => {
          const duplicate: any = new Error('E11000 duplicate key error');
          duplicate.code = 11000;
          duplicate.keyPattern = { sku: 1 };
          return Promise.reject(duplicate);
        });

      const response = await request(app)
        .post('/api/shop/suppliers/import')
        .send({
          products: [
            catalogDraft('DS-A', 'https://www.aliexpress.com/item/1.html'),
            catalogDraft('DS-B', 'https://www.aliexpress.com/item/2.html'),
          ],
        });

      expect(response.status).toBe(409);
      expect(response.body.error.message).toMatch(/SKU already exists/);
      expect(productRepo.docs).toHaveLength(0);
      createSpy.mockRestore();
    });
  });
});
