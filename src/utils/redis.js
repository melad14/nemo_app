import { createClient } from 'redis';

let redisClient;

const makeStub = () => ({
  get: async () => null,
  set: async () => null,
  setEx: async () => null,
  del: async () => null,
  flushDb: async () => null,
  on: () => {},
  connect: async () => {}
});

if (process.env.NODE_ENV === 'test' || !process.env.REDIS_URL) {
  if (!process.env.REDIS_URL && process.env.NODE_ENV !== 'test') {
    console.warn('REDIS_URL not set — using in-memory Redis stub');
  }
  redisClient = makeStub();
} else {
  redisClient = createClient({ url: process.env.REDIS_URL });

  redisClient.on('connect', () => {
    console.log('Redis connected');
  });

  redisClient.on('error', (err) => {
    console.error('Redis error', err);
  });

  (async () => {
    try {
      await redisClient.connect();
    } catch (err) {
      console.error('Unable to connect to Redis — falling back to in-memory stub', err);
      redisClient = makeStub();
    }
  })();
}

export default redisClient;
