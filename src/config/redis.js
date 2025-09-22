// redisClient.js
import { createClient } from "redis";

const redisClient = createClient({
  socket: {
    host: "192.168.2.191",
    port: 6379,
  },
  password: "seekright@123"
});

redisClient.on("error", (err) => console.error("Redis Client Error", err));

await redisClient.connect();

export default redisClient;
