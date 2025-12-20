import { AppErr } from '../utils/AppErr.js';

export const validation = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: false, convert: true });
  if (error) {
    const details = error.details.map(d => ({
      field: d.path.join('.'),
      message: d.message.replace(/["]/g, '')
    }));
    return next(new AppErr('Validation failed', 400, 'VALIDATION_ERROR', details));
  }
  next();
};

