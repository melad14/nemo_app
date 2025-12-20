import redisClient from '../utils/redis.js';

export const cache = (keyBuilder) => {
  return async (req, res, next) => {
    const key = keyBuilder(req);

    const cached = await redisClient.get(key);
    if (cached) {
      return res.status(200).json(JSON.parse(cached));
    }

    res.sendResponse = res.json;
    res.json = (body) => {
      redisClient.setEx(key, 300, JSON.stringify(body)); 
      res.sendResponse(body);
    };

    next();
  };
};
