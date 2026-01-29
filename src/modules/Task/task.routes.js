import express from 'express';
import { createTask, getTasks, getTask, updateTask, deleteTask } from './task.controller.js';
import { protectedRoutes } from '../../middleware/protectedRoute.js';
import { validation } from '../../middleware/validation.js';
import { createTaskSchema, updateTaskSchema } from './task.validation.js';

const router = express.Router();

router.use(protectedRoutes); // All task routes require login

router.route('/')
    .post(validation(createTaskSchema), createTask)
    .get(getTasks);

router.route('/:id')
    .get(getTask)
    .put(validation(updateTaskSchema), updateTask)
    .delete(deleteTask);

export default router;
