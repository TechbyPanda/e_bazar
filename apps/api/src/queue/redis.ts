import { Redis } from "ioredis";

// ioredis reconnects by itself. Its error comes again on every try, so only the first one is logged.
export function connectRedis(url: string): Redis {
  // BullMQ's worker needs maxRetriesPerRequest: null.
  const redis = new Redis(url, { maxRetriesPerRequest: null });
  let isDown = false;
  redis.on("ready", () => {
    isDown = false;
    console.info("Redis connected");
  });
  redis.on("error", () => {
    if (!isDown) console.error("Redis not reachable, retrying");
    isDown = true;
  });
  return redis;
}
