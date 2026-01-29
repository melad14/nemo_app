import express from 'express';
import { createPlan, getPlans, joinPlan, getPlanInsights } from './plan.controller.js';
import { protectedRoutes, allowTo } from '../../middleware/protectedRoute.js';
import { validation } from '../../middleware/validation.js';
import { createPlanSchema, joinPlanSchema } from './plan.validation.js';

const router = express.Router();

router.use(protectedRoutes);

router.post('/', allowTo('admin'), validation(createPlanSchema), createPlan);
router.get('/:id/insights', getPlanInsights);

router.get('/', getPlans);
router.post('/:id/join', validation(joinPlanSchema), joinPlan);

export default router;
