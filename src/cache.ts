import { LRUCache } from "lru-cache";

const cache = new LRUCache<string, object>({
  max: 500,
  ttl: 15 * 60 * 1000, // 15 minutes
});

export { cache };
