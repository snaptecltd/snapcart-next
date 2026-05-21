// src/app/api/revalidate/route.js
import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';

// Helper function to create CORS headers (dynamic origin)
const getCorsHeaders = (request) => {
  const allowedOrigins = [
    'http://localhost',
    'http://localhost:3000',
    'https://snapkart.com.bd',
    'https://admin.snapkart.com.bd',
    process.env.NEXT_PUBLIC_API_BASE_URL,
  ].filter(Boolean);
  
  const origin = request.headers.get('origin') || '';
  const isAllowed = allowedOrigins.some(allowed => origin.includes(allowed) || allowed === origin);
  
  return {
    'Access-Control-Allow-Origin': isAllowed ? origin : 'https://snapkart.com.bd',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Max-Age': '86400',
  };
};

// Simple in-memory cache for shared server/VPS (fallback)
const memoryCache = new Map();
const CACHE_DURATION = 3600 * 1000; // 1 hour
const tagToKeys = new Map();

// Helper functions for memory cache (for non-Vercel environments)
function clearMemoryCacheByTag(tag) {
  const keys = tagToKeys.get(tag);
  let clearedCount = 0;
  
  if (keys) {
    for (const key of keys) {
      memoryCache.delete(key);
      clearedCount++;
    }
    tagToKeys.delete(tag);
  }
  return clearedCount;
}

function getMemoryCacheStats() {
  return {
    totalEntries: memoryCache.size,
    tags: Array.from(tagToKeys.keys()).map(tag => ({
      tag,
      count: tagToKeys.get(tag).size
    }))
  };
}

// Detect environment
const isVercel = process.env.VERCEL === '1';
const isProduction = process.env.NODE_ENV === 'production';

// Handle OPTIONS request for CORS preflight
export async function OPTIONS(request) {
  const corsHeaders = getCorsHeaders(request);
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders,
  });
}

// Main POST handler for revalidation
export async function POST(request) {
  const corsHeaders = getCorsHeaders(request);
  
  try {
    const { searchParams } = new URL(request.url);
    let tag = searchParams.get('tag');

    // Check request body for tag
    if (!tag) {
      const contentType = request.headers.get('content-type') || '';
      
      if (contentType.includes('application/json')) {
        const body = await request.json().catch(() => ({}));
        tag = body?.tag;
      } else if (contentType.includes('application/x-www-form-urlencoded')) {
        const formData = await request.formData();
        tag = formData.get('tag');
      }
    }
    
    if (!tag) {
      return NextResponse.json(
        { 
          error: 'Tag parameter is required',
          message: 'Please provide tag in query string or request body',
          example: '?tag=nav-categories or {"tag": "nav-categories"}'
        },
        { status: 400, headers: corsHeaders }
      );
    }
    
    // Support multiple tags (comma separated)
    const tags = tag.split(',').map(t => t.trim().toLowerCase());
    
    console.log(`[REVALIDATION START] Environment: ${isVercel ? 'Vercel' : 'VPS/Shared'}`);
    console.log(`[REVALIDATION START] Clearing cache for tags: ${tags.join(', ')}`);
    
    const results = [];
    
    for (const singleTag of tags) {
      let clearedEntries = 0;
      
      // 1. Clear Next.js built-in cache (works on Vercel and VPS)
      try {
        revalidateTag(singleTag);
        console.log(`[Next.js Cache] Revalidated tag: ${singleTag}`);
      } catch (error) {
        console.log(`[Next.js Cache] Error for ${singleTag}: ${error.message}`);
      }
      
      // 2. Clear memory cache (fallback for non-Vercel environments)
      if (!isVercel) {
        clearedEntries = clearMemoryCacheByTag(singleTag);
        console.log(`[Memory Cache] Cleared ${clearedEntries} entries for tag: ${singleTag}`);
      }
      
      // 3. Broadcast to all connected clients (for auto-update)
      if (typeof global !== 'undefined' && global.__revalidationCallbacks) {
        const callbacks = global.__revalidationCallbacks.get(singleTag) || [];
        callbacks.forEach(cb => cb({ tag: singleTag, timestamp: Date.now() }));
      }
      
      results.push({
        tag: singleTag,
        clearedEntries: clearedEntries,
        success: true
      });
    }
    
    // Get cache stats
    let stats;
    if (!isVercel) {
      stats = getMemoryCacheStats();
    } else {
      stats = {
        environment: 'vercel',
        message: 'Using Next.js built-in cache (unstable_cache)',
        note: 'Cache stats not exposed in Vercel serverless environment'
      };
    }

    return NextResponse.json({
      success: true,
      message: tags.length === 1 
        ? `Cache cleared for tag: ${tags[0]}`
        : `Cache cleared for ${tags.length} tags: ${tags.join(', ')}`,
      revalidated: true,
      now: Date.now(),
      tags: tags,
      results: results,
      environment: isVercel ? 'vercel' : 'vps-shared',
      cacheStats: stats,
    }, { headers: corsHeaders });
    
  } catch (error) {
    console.error('Revalidation error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to revalidate', 
        details: error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      },
      { status: 500, headers: corsHeaders }
    );
  }
}

// GET handler for checking cache stats and simple revalidation
export async function GET(request) {
  const corsHeaders = getCorsHeaders(request);
  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action');
  const tag = searchParams.get('tag');
  
  // Health check endpoint
  if (action === 'health') {
    return NextResponse.json({
      status: 'ok',
      timestamp: Date.now(),
      environment: isVercel ? 'vercel' : 'vps-shared',
      uptime: process.uptime(),
      nodeVersion: process.version,
    }, { headers: corsHeaders });
  }
  
  // Cache stats endpoint
  if (action === 'stats') {
    let stats;
    if (!isVercel) {
      stats = getMemoryCacheStats();
    } else {
      stats = {
        environment: 'vercel',
        message: 'Using Next.js built-in cache',
        note: 'Detailed cache stats are not available in Vercel serverless environment',
        recommendation: 'Use revalidateTag() for manual cache invalidation'
      };
    }
    
    return NextResponse.json({
      ...stats,
      timestamp: Date.now(),
      environment: isVercel ? 'vercel' : 'vps-shared',
    }, { headers: corsHeaders });
  }
  
  // List available tags endpoint
  if (action === 'tags') {
    const knownTags = [
      'nav-categories',
      'global-config',
      'footer',
      'business-pages',
      'main-banners',
      'home-block-banner',
      'company-liabilities',
      'featured-products',
      'best-selling-products',
      'top-rated-products',
      'deal-of-the-day',
      'new-arrival-products',
      'featured-deal-products',
      'brands',
      'bottom-text-cards',
      'products',
    ];
    
    let activeTags = knownTags;
    if (!isVercel) {
      const stats = getMemoryCacheStats();
      activeTags = stats.tags.map(t => t.tag);
    }
    
    return NextResponse.json({
      knownTags: knownTags,
      activeTags: activeTags,
      totalKnown: knownTags.length,
      totalActive: activeTags.length,
      environment: isVercel ? 'vercel' : 'vps-shared',
    }, { headers: corsHeaders });
  }
  
  // Simple revalidation by tag (GET method)
  if (tag) {
    const tags = tag.split(',').map(t => t.trim().toLowerCase());
    
    for (const singleTag of tags) {
      try {
        revalidateTag(singleTag);
        if (!isVercel) {
          clearMemoryCacheByTag(singleTag);
        }
      } catch (error) {
        console.error(`Failed to revalidate ${singleTag}:`, error);
      }
    }
    
    return NextResponse.json({
      success: true,
      message: `Revalidated ${tags.join(', ')}`,
      revalidated: true,
      tags: tags,
      timestamp: Date.now(),
    }, { headers: corsHeaders });
  }
  
  // Default response
  return NextResponse.json({
    message: 'Revalidation API endpoint',
    usage: {
      post: 'POST /api/revalidate?tag=nav-categories',
      get: 'GET /api/revalidate?tag=nav-categories',
      stats: 'GET /api/revalidate?action=stats',
      health: 'GET /api/revalidate?action=health',
      tags: 'GET /api/revalidate?action=tags',
    },
    example: '/api/revalidate?tag=nav-categories,global-config',
    environment: isVercel ? 'vercel' : 'vps-shared',
  }, { headers: corsHeaders });
}
