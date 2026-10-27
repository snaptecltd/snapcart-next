// src/app/api/revalidate/route.js
import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';

// Helper function to create CORS headers (dynamic origin)
const getCorsHeaders = (request) => {
  const allowedOrigins = [
    'http://localhost',
    'http://localhost:3000',
    'https://snapkart.com.bd',
    'https://admin.snapkart.com.bd',
    'https://commerce.thedotsys.com',
    'https://admin-commerce.thedotsys.com',
    process.env.NEXT_PUBLIC_API_BASE_URL,
  ].filter(Boolean);
  
  const origin = request.headers.get('origin') || '';
  const isAllowed = allowedOrigins.some(allowed => origin.includes(allowed) || allowed === origin);
  
  return {
    'Access-Control-Allow-Origin': isAllowed
      ? origin
      : (process.env.NEXT_PUBLIC_SITE_URL || 'https://commerce.thedotsys.com'),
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

const splitInput = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value.flatMap(splitInput);
  }

  return String(value)
    .split(',')
    .map(item => item.trim())
    .filter(Boolean);
};

const normalizePath = (path) => {
  const value = String(path || '').trim();
  if (!value) return '';
  return value.startsWith('/') ? value : `/${value}`;
};

const uniqueValues = (values) => Array.from(new Set(values.filter(Boolean)));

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
    let tags = splitInput(searchParams.get('tag'));
    let paths = splitInput(searchParams.get('path')).map(normalizePath);

    const contentType = request.headers.get('content-type') || '';

    if (contentType.includes('application/json')) {
      const body = await request.json().catch(() => ({}));
      tags = tags.concat(splitInput(body?.tag), splitInput(body?.tags));
      paths = paths.concat(splitInput(body?.path), splitInput(body?.paths).map(normalizePath));
    } else if (contentType.includes('application/x-www-form-urlencoded')) {
      const formData = await request.formData();
      tags = tags.concat(splitInput(formData.get('tag')), splitInput(formData.get('tags')));
      paths = paths.concat(splitInput(formData.get('path')), splitInput(formData.get('paths')).map(normalizePath));
    }

    tags = uniqueValues(tags);
    paths = uniqueValues(paths.map(normalizePath));
    
    if (!tags.length && !paths.length) {
      return NextResponse.json(
        { 
          error: 'Tag or path parameter is required',
          message: 'Please provide tag/path in query string or request body',
          example: '?tag=products,product-mySlug&path=/product/mySlug'
        },
        { status: 400, headers: corsHeaders }
      );
    }

    console.log(`[REVALIDATION START] Environment: ${isVercel ? 'Vercel' : 'VPS/Shared'}`);
    console.log(`[REVALIDATION START] Clearing cache for tags: ${tags.join(', ') || 'none'}`);
    console.log(`[REVALIDATION START] Clearing cache for paths: ${paths.join(', ') || 'none'}`);
    
    const results = [];
    
    for (const singleTag of tags) {
      let clearedEntries = 0;
      let success = true;
      let errorMessage = null;
      
      // 1. Clear Next.js built-in cache (works on Vercel and VPS)
      try {
        revalidateTag(singleTag, { expire: 0 });
        console.log(`[Next.js Cache] Revalidated tag: ${singleTag}`);
      } catch (error) {
        success = false;
        errorMessage = error.message;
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
        success,
        error: errorMessage
      });
    }

    for (const singlePath of paths) {
      let success = true;
      let errorMessage = null;

      try {
        revalidatePath(singlePath);
        console.log(`[Next.js Cache] Revalidated path: ${singlePath}`);
      } catch (error) {
        success = false;
        errorMessage = error.message;
        console.log(`[Next.js Cache] Error for path ${singlePath}: ${error.message}`);
      }

      results.push({
        path: singlePath,
        success,
        error: errorMessage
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
      message: `Cache revalidation requested for ${tags.length} tag(s) and ${paths.length} path(s)`,
      revalidated: true,
      now: Date.now(),
      tags: tags,
      paths: paths,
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
  const path = searchParams.get('path');
  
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
      'seo-business_page',
      'main-banners',
      'marketing-popup-banner',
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
      'seo-category',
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
  
  // Simple revalidation by tag/path (GET method)
  if (tag || path) {
    const tags = uniqueValues(splitInput(tag));
    const paths = uniqueValues(splitInput(path).map(normalizePath));
    const results = [];
    
    for (const singleTag of tags) {
      try {
        revalidateTag(singleTag, { expire: 0 });
        if (!isVercel) {
          clearMemoryCacheByTag(singleTag);
        }
        results.push({ tag: singleTag, success: true });
      } catch (error) {
        console.error(`Failed to revalidate ${singleTag}:`, error);
        results.push({ tag: singleTag, success: false, error: error.message });
      }
    }

    for (const singlePath of paths) {
      try {
        revalidatePath(singlePath);
        results.push({ path: singlePath, success: true });
      } catch (error) {
        console.error(`Failed to revalidate path ${singlePath}:`, error);
        results.push({ path: singlePath, success: false, error: error.message });
      }
    }
    
    return NextResponse.json({
      success: true,
      message: `Revalidated ${tags.length} tag(s) and ${paths.length} path(s)`,
      revalidated: true,
      tags: tags,
      paths: paths,
      results: results,
      timestamp: Date.now(),
    }, { headers: corsHeaders });
  }
  
  // Default response
  return NextResponse.json({
    message: 'Revalidation API endpoint',
    usage: {
      post: 'POST /api/revalidate?tag=products&path=/product/product-slug',
      get: 'GET /api/revalidate?tag=products&path=/product/product-slug',
      stats: 'GET /api/revalidate?action=stats',
      health: 'GET /api/revalidate?action=health',
      tags: 'GET /api/revalidate?action=tags',
    },
    example: '/api/revalidate?tag=products,product-mySlug&path=/product/mySlug',
    environment: isVercel ? 'vercel' : 'vps-shared',
  }, { headers: corsHeaders });
}
