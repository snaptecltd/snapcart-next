// src/lib/cache/universal-cache.js
import { unstable_cache } from 'next/cache';

// Simple memory cache for shared server/VPS (fallback)
const memoryCache = new Map();
const CACHE_DURATION = 3600 * 1000; // 1 hour

// Detect environment
const isVercel = process.env.VERCEL === '1';
const isSharedServer = !isVercel && !process.env.REDIS_ENABLED;

export async function universalCache(key, fetchFn, tags = [], revalidate = 3600) {
  // 1. For Vercel - Use Next.js built-in cache (best)
  if (isVercel) {
    return unstable_cache(
      async () => {
        console.log(`[Vercel Cache MISS] ${key}`);
        return await fetchFn();
      },
      [key],
      { revalidate, tags }
    )();
  }
  
  // 2. For Shared Server / VPS - Use memory cache with request deduplication
  if (isSharedServer) {
    const now = Date.now();
    const cached = memoryCache.get(key);
    
    // Return cached data if valid
    if (cached && (now - cached.timestamp) < CACHE_DURATION) {
      console.log(`[Memory Cache HIT] ${key}`);
      return cached.data;
    }
    
    console.log(`[Memory Cache MISS] ${key}`);
    const data = await fetchFn();
    
    memoryCache.set(key, {
      data,
      timestamp: now,
      tags,
    });
    
    return data;
  }
  
  // 3. Fallback - Direct fetch (no cache)
  console.log(`[No Cache] ${key}`);
  return await fetchFn();
}

// Revalidation function (works everywhere)
export async function revalidateUniversalCache(tag) {
  // For Vercel
  if (isVercel) {
    const { revalidateTag } = await import('next/cache');
    revalidateTag(tag);
  }
  
  // For Shared Server / VPS
  if (isSharedServer) {
    for (const [key, value] of memoryCache.entries()) {
      if (value.tags.includes(tag)) {
        memoryCache.delete(key);
        console.log(`[Memory Cache] Cleared ${key} with tag ${tag}`);
      }
    }
  }
  
  return { success: true, cleared: true };
}

// Get cache stats (for debugging)
export function getCacheStats() {
  if (isSharedServer) {
    return {
      environment: 'shared-server',
      totalEntries: memoryCache.size,
      tags: Array.from(new Set(
        Array.from(memoryCache.values()).flatMap(v => v.tags)
      )),
    };
  }
  
  return {
    environment: isVercel ? 'vercel' : 'unknown',
    message: 'Cache stats not available in this environment',
  };
}