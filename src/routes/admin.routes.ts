import { Router } from 'express';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import {
  getAdminStats,
  getAllUsers,
  updateUserRole,
  toggleUserActive,
  getAllTenants,
  updateTenantPlan,
  getEmailTemplates,
  previewEmailTemplate,
  sendEmailToUsers,
  getBlogStats,
  getBlogPosts,
  getBlogPost,
  createBlogPost,
  updateBlogPost,
  deleteBlogPost,
  generateBlogPost,
  generateBulkBlogPosts,
  getBlogSchedules,
  createBlogSchedule,
  deleteBlogSchedule,
  toggleBlogSchedule,
} from '../controllers/admin.controller';

const router = Router();

// All admin routes require auth + superadmin role
router.use(authenticate);
router.use(authorize('superadmin'));

// Dashboard
router.get('/stats', getAdminStats);

// User management
router.get('/users', getAllUsers);
router.put('/users/:userId/role', updateUserRole);
router.put('/users/:userId/toggle-active', toggleUserActive);

// Tenant management
router.get('/tenants', getAllTenants);
router.put('/tenants/:tenantId/plan', updateTenantPlan);

// Email
router.get('/email/templates', getEmailTemplates);
router.post('/email/preview', previewEmailTemplate);
router.post('/email/send', sendEmailToUsers);

// Blog stats
router.get('/blog/stats', getBlogStats);

// Blog posts
router.get('/blog', getBlogPosts);
router.get('/blog/:id', getBlogPost);
router.post('/blog', createBlogPost);
router.put('/blog/:id', updateBlogPost);
router.delete('/blog/:id', deleteBlogPost);

// AI blog generation
router.post('/blog/generate', generateBlogPost);
router.post('/blog/generate-bulk', generateBulkBlogPosts);

// Blog schedules
router.get('/blog-schedules', getBlogSchedules);
router.post('/blog-schedules', createBlogSchedule);
router.delete('/blog-schedules/:id', deleteBlogSchedule);
router.put('/blog-schedules/:id/toggle', toggleBlogSchedule);

export default router;
