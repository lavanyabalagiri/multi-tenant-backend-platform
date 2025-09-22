import redisClient from "../config/redis.js";

export const getCache = async (key) => {
  const cached = await redisClient.get(key);
  return cached ? JSON.parse(cached) : null;
};

export const setCache = async (key, value, ttl = 3000) => {
  // ttl = 300 sec = 5 mins (you can adjust)
  await redisClient.set(key, JSON.stringify(value), { EX: ttl });
};

export const clearCache = async () => {
  await redisClient.flushAll();
};
