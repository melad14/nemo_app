import express from 'express';
import { register, login, getProfile, updateProfile, deleteAccount, getAllUsers, forgotPassword, resetPassword, verifyAccount } from './user.controller.js';
import { protectedRoutes, allowTo } from '../../middleware/protectedRoute.js';
import { validation } from '../../middleware/validation.js';
import { registerSchema, loginSchema, updateProfileSchema, forgotPasswordSchema, resetPasswordSchema, verifyAccountSchema } from './user.validation.js';

const router = express.Router();

router.post('/register', validation(registerSchema), register);
router.post('/login', validation(loginSchema), login);
router.post('/verifyAccount', validation(verifyAccountSchema), verifyAccount);
router.post('/forgotPassword', validation(forgotPasswordSchema), forgotPassword);
router.post('/resetPassword', validation(resetPasswordSchema), resetPassword);

router.get('/profile', protectedRoutes, getProfile);
router.patch('/profile', protectedRoutes, validation(updateProfileSchema), updateProfile);
router.delete('/deleteAccount', protectedRoutes, deleteAccount);

router.get('/', protectedRoutes, allowTo('admin'), getAllUsers);

export default router;
