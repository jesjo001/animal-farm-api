"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const training_controller_1 = require("../controllers/training.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const tenantContext_middleware_1 = require("../middlewares/tenantContext.middleware");
const router = (0, express_1.Router)();
router.use(auth_middleware_1.authenticate);
router.use(tenantContext_middleware_1.tenantContext);
router.use((0, auth_middleware_1.authorize)('tenant_admin'));
router.get('/model-info', training_controller_1.getTrainingModelInfo);
router.get('/stats', training_controller_1.getTrainingStats);
router.get('/samples', training_controller_1.getTrainingSamples);
router.post('/start', training_controller_1.startTraining);
router.post('/samples/:id/validate', training_controller_1.validateTrainingSample);
router.delete('/samples', training_controller_1.deleteTrainingSamples);
exports.default = router;
//# sourceMappingURL=training.routes.js.map