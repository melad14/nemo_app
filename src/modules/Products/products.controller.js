import { catchAsyncErr } from '../../utils/catcherr.js';
import { globalRes } from '../../middleware/globalRes.js';
import {createProductService,getProductsService,getProductByIdService,updateProductService,deleteProductService,getProductsStatsService} from './products.service.js';

export const createProduct = catchAsyncErr(async (req, res, next) => {
  try {
    const product = await createProductService(req.body);
    console.log('Product created:', product._id);
    globalRes(res, 201, 'Product created successfully', product);
  } catch (err) {
    next(err);
  }
});

export const getProducts = catchAsyncErr(async (req, res, next) => {
  try {
    const { products, meta } = await getProductsService(req.userRole, req.query);
    globalRes(res, 200, 'Products retrieved successfully', products, meta);
  } catch (err) {
    next(err);
  }
});

export const getProduct = catchAsyncErr(async (req, res, next) => {
  try {
    const product = await getProductByIdService(req.params.id, req.userRole);
    globalRes(res, 200, 'Product retrieved successfully', product);
  } catch (err) {
    next(err);
  }
});

export const updateProduct = catchAsyncErr(async (req, res, next) => {
  try {
    const product = await updateProductService(req.params.id, req.body);
    console.log('Product updated:', product._id);
    globalRes(res, 200, 'Product updated successfully', product);
  } catch (err) {
    next(err);
  }
});

export const deleteProduct = catchAsyncErr(async (req, res, next) => {
  try {
    const result = await deleteProductService(req.params.id);
    console.log('Product deleted:', result.id);
    globalRes(res, 200, 'Product deleted successfully', result);
  } catch (err) {
    next(err);
  }
});

export const getProductsStats = catchAsyncErr(async (req, res, next) => {
  try {
    const stats = await getProductsStatsService();
    globalRes(res, 200, 'Statistics retrieved successfully', stats);
  } catch (err) {
    next(err);
  }
});
