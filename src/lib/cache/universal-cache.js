// src/lib/cache/universal-cache.js

// Browser-only fallback for client-triggered requests.
const memoryCache = new Map();

const isServer = () => typeof window === 'undefined';
const normalizeTags = (key, tags) => Array.from(new Set([key, ...tags].filter(Boolean)));

export async function universalCache(key, fetchFn, tags = [], revalidate = 3600) {
  const cacheTags = normalizeTags(key, tags);

  // Next.js cache works for self-hosted Node.js deployments as well as Vercel.
  if (isServer()) {
    const { unstable_cache } = await import('next/cache');

    return unstable_cache(
      async () => {
        console.log(`[Next Cache MISS] ${key}`);
        return await fetchFn();
      },
      [key],
      { revalidate, tags: cacheTags }
    )();
  }

  const now = Date.now();
  const duration = revalidate * 1000;
  const cached = memoryCache.get(key);

  if (cached && (now - cached.timestamp) < duration) {
    console.log(`[Browser Memory Cache HIT] ${key}`);
    return cached.data;
  }

  console.log(`[Browser Memory Cache MISS] ${key}`);
  const data = await fetchFn();

  memoryCache.set(key, {
    data,
    timestamp: now,
    tags: cacheTags,
  });

  return data;
}

// Revalidation function (works everywhere)
export async function revalidateUniversalCache(tag) {
  if (isServer()) {
    const { revalidateTag } = await import('next/cache');
    revalidateTag(tag);
  }

  for (const [key, value] of memoryCache.entries()) {
    if (value.tags.includes(tag)) {
      memoryCache.delete(key);
      console.log(`[Browser Memory Cache] Cleared ${key} with tag ${tag}`);
    }
  }

  return { success: true, cleared: true };
}

// Get cache stats (for debugging)
export function getCacheStats() {
  return {
    environment: isServer() ? 'next-server-cache' : 'browser-memory',
    totalEntries: memoryCache.size,
    tags: Array.from(new Set(
      Array.from(memoryCache.values()).flatMap(v => v.tags)
    )),
  };
}
