import express from 'express';
import { createProduct, getProducts, getProduct, updateProduct, deleteProduct, getProductsStats } from './products.controller.js';
import { protectedRoutes, allowTo } from '../../middleware/protectedRoute.js';
import { validation } from '../../middleware/validation.js';
import { createProductSchema, updateProductSchema } from './products.validation.js';
import { invalidateCache } from '../../middleware/invalidateCache.js';
import { cache } from '../../middleware/cache.js';


const productRouter = express.Router();

productRouter.post('/', protectedRoutes, allowTo('admin'), validation(createProductSchema), 
invalidateCache(['products:stats']), createProduct);

productRouter.get('/', protectedRoutes, cache(req => `products:${JSON.stringify(req.query)}:${req.userRole}`), getProducts);

productRouter.get('/stats', protectedRoutes, allowTo('admin'), cache(() => 'products:stats'), getProductsStats);

productRouter.get('/:id', protectedRoutes, cache(req => `product:${req.params.id}:${req.userRole}`), getProduct);

productRouter.put('/:id', protectedRoutes, allowTo('admin'), validation(updateProductSchema), 
invalidateCache(['products:stats']), updateProduct);

productRouter.delete('/:id', protectedRoutes, allowTo('admin'), invalidateCache(['products:stats']), deleteProduct);

export default productRouter;
