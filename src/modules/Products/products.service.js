import { productModel } from '../../databases/models/product-modle.js';
import { ApiFeatures } from '../../utils/api-features.js';
import { AppErr } from '../../utils/AppErr.js';

export const createProductService = async (data) => {
  try {
    const product = await productModel.create(data);
    return product;
  } catch (err) {
    if (err.code === 11000) {
      throw new AppErr('Product with this SKU already exists',409,'DUPLICATE_SKU',{ field: 'sku', value: data.sku });}
    throw err;
  }
};

export const getProductsService = async (userRole, query) => {
  const baseQuery = userRole === 'admin' ? productModel.find() : productModel.find({ type: 'public' });

  const apiFeature = new ApiFeatures(baseQuery, query).filter().search().sorting().fields().pagination();

  const products = await apiFeature.mongooseQuery;
  const totalItems = await productModel.countDocuments(baseQuery.getQuery());

  const meta = {
    currentPage: apiFeature.page,
    totalPages: Math.ceil(totalItems / apiFeature.limit),
    totalItems,
    itemsPerPage: apiFeature.limit,
    hasNextPage: apiFeature.page * apiFeature.limit < totalItems,
    hasPreviousPage: apiFeature.page > 1
  };

  return { products, meta };
};

export const getProductByIdService = async (id, userRole) => {
  if (!productModel.db.base.mongo.ObjectId.isValid(id)) {
    throw new AppErr('Product not found', 404, 'NOT_FOUND');
  }

  const product = await productModel.findById(id);
  if (!product) throw new AppErr('Product not found', 404, 'NOT_FOUND');

  if (userRole === 'user' && product.type !== 'public') throw new AppErr('Product not found', 404, 'NOT_FOUND');

  return product;
};

export const updateProductService = async (id, data) => {
  if (!productModel.db.base.mongo.ObjectId.isValid(id)) {
    throw new AppErr('Product not found', 404, 'NOT_FOUND');
  }

  if (data.sku) delete data.sku;

  const product = await productModel.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!product) throw new AppErr('Product not found', 404, 'NOT_FOUND');

  return product;
};

export const deleteProductService = async (id) => {
  if (!productModel.db.base.mongo.ObjectId.isValid(id)) {
    throw new AppErr('Product not found', 404, 'NOT_FOUND');
  }

  const product = await productModel.findByIdAndDelete(id);
  if (!product) throw new AppErr('Product not found', 404, 'NOT_FOUND');

  return { id: product._id, sku: product.sku };
};

export const getProductsStatsService = async () => {
  const stats = await productModel.aggregate([
    {
      $facet: {
        general: [
          {
            $group: {
              _id: null,
              totalProducts: { $sum: 1 },
              totalInventoryValue: { $sum: { $multiply: ['$price', '$quantity'] } },
              totalDiscountedValue: {
                $sum: {
                  $cond: [{ $ifNull: ['$discountPrice', false] }, { $multiply: ['$discountPrice', '$quantity'] }, 0]
                }
              },
              outOfStockCount: { $sum: { $cond: [{ $eq: ['$quantity', 0] }, 1, 0] } }
            }
          }
        ],
        byCategory: [
          { $group: { _id: '$category', count: { $sum: 1 }, totalValue: { $sum: { $multiply: ['$price', '$quantity'] } } } },
          { $project: { _id: 0, category: '$_id', count: 1, totalValue: 1 } }
        ],
        byType: [
          { $group: { _id: '$type', count: { $sum: 1 }, totalValue: { $sum: { $multiply: ['$price', '$quantity'] } } } },
          { $project: { _id: 0, type: '$_id', count: 1, totalValue: 1 } }
        ]
      }
    }
  ]);

  const general = stats[0].general[0] || { totalProducts: 0, totalInventoryValue: 0, totalDiscountedValue: 0, outOfStockCount: 0 };

  return {
    totalProducts: general.totalProducts,
    totalInventoryValue: Number(general.totalInventoryValue.toFixed(2)),
    totalDiscountedValue: Number(general.totalDiscountedValue.toFixed(2)),
    averagePrice: general.totalProducts ? Number((general.totalInventoryValue / general.totalProducts).toFixed(2)) : 0,
    outOfStockCount: general.outOfStockCount,
    productsByCategory: stats[0].byCategory,
    productsByType: stats[0].byType
  };
};
