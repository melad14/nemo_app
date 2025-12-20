import Joi from 'joi';

export const createProductSchema = Joi.object({
  sku: Joi.string().trim().pattern(/^[A-Za-z0-9_-]{3,50}$/).required(),
  name: Joi.string().trim().min(3).max(200).required(),
  description: Joi.string().trim().max(1000).optional(),
  category: Joi.string().trim().min(2).max(100).required(),
  type: Joi.string().valid('public', 'private').required(),
  price: Joi.number().positive().precision(2).required(),
  discountPrice: Joi.number().min(0).less(Joi.ref('price')).optional(),
  quantity: Joi.number().integer().min(0).required()
}).options({ allowUnknown: false });


export const updateProductSchema = Joi.object({
  name: Joi.string().trim().min(3).max(200),
  description: Joi.string().trim().max(1000),
  category: Joi.string().trim().min(2).max(100),
  type: Joi.string().valid('public', 'private'),
  price: Joi.number().positive().precision(2),
  discountPrice: Joi.number().min(0).less(Joi.ref('price')),
  quantity: Joi.number().integer().min(0)
}).options({ allowUnknown: false });
