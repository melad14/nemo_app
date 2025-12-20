


import redisClient from '../utils/redis.js';

export const invalidateCache = (keys = []) => {
  return async (req, res, next) => {
    res.on('finish', async () => {
      for (const key of keys) {
        await redisClient.del(key);
      }
    });
    next();
  };
};
