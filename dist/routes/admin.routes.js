"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const admin_controller_1 = require("../controllers/admin.controller");
const router = (0, express_1.Router)();
// All admin routes require auth + superadmin role
router.use(auth_middleware_1.authenticate);
router.use((0, auth_middleware_1.authorize)('superadmin'));
// Dashboard
router.get('/stats', admin_controller_1.getAdminStats);
// User management
router.get('/users', admin_controller_1.getAllUsers);
router.put('/users/:userId/role', admin_controller_1.updateUserRole);
router.put('/users/:userId/toggle-active', admin_controller_1.toggleUserActive);
// Tenant management
router.get('/tenants', admin_controller_1.getAllTenants);
router.put('/tenants/:tenantId/plan', admin_controller_1.updateTenantPlan);
// Email
router.get('/email/templates', admin_controller_1.getEmailTemplates);
router.post('/email/preview', admin_controller_1.previewEmailTemplate);
router.post('/email/send', admin_controller_1.sendEmailToUsers);
// Blog stats
router.get('/blog/stats', admin_controller_1.getBlogStats);
// Blog posts
router.get('/blog', admin_controller_1.getBlogPosts);
router.get('/blog/:id', admin_controller_1.getBlogPost);
router.post('/blog', admin_controller_1.createBlogPost);
router.put('/blog/:id', admin_controller_1.updateBlogPost);
router.delete('/blog/:id', admin_controller_1.deleteBlogPost);
// AI blog generation
router.post('/blog/generate', admin_controller_1.generateBlogPost);
router.post('/blog/generate-bulk', admin_controller_1.generateBulkBlogPosts);
// Blog schedules
router.get('/blog-schedules', admin_controller_1.getBlogSchedules);
router.post('/blog-schedules', admin_controller_1.createBlogSchedule);
router.delete('/blog-schedules/:id', admin_controller_1.deleteBlogSchedule);
router.put('/blog-schedules/:id/toggle', admin_controller_1.toggleBlogSchedule);
exports.default = router;
//# sourceMappingURL=admin.routes.js.map