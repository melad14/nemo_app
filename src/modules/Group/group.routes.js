import express from 'express';
import { createGroup, addMemberToGroup, getMyGroups } from './group.controller.js';
import { protectedRoutes, allowTo } from '../../middleware/protectedRoute.js';
import { validation } from '../../middleware/validation.js';
import { createGroupSchema, addMemberSchema } from './group.validation.js';

const router = express.Router();

router.use(protectedRoutes);

router.post('/', allowTo('admin'), validation(createGroupSchema), createGroup);
router.post('/:id/members', allowTo('admin'), validation(addMemberSchema), addMemberToGroup);
router.get('/', getMyGroups);

export default router;
