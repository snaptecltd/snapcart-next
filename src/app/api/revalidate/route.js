// src/app/api/revalidate/route.js
import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { revalidateCustomTag, getCustomCacheStats } from '@/lib/api/global.service';

// Helper function to create CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': 'https://admin.snapkart.com.bd', // Your Laravel domain
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Credentials': 'true',
};

// Handle OPTIONS request for CORS preflight
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders,
  });
}

export async function POST(request) {
  try {
    const { searchParams } = new URL(request.url);
    let tag = searchParams.get('tag');

    // ✅ ADD THIS BLOCK HERE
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

    // Also check body for tag parameter
    if (!tag) {
      const body = await request.json().catch(() => ({}));
      tag = body.tag;
    }
    
    if (!tag) {
      return NextResponse.json(
        { error: 'Tag parameter is required' },
        { status: 400, headers: corsHeaders }
      );
    }
    
    tag = tag.toLowerCase();
    
    console.log(`[REVALIDATION START] Clearing cache for tag: ${tag}`);
    
    // 1. Clear custom cache
    const customResult = revalidateCustomTag(tag);
    
    // 2. Clear Next.js cache
    try {
      revalidateTag(tag);
    } catch (error) {
      console.log(`[Next.js Cache] Error: ${error.message}`);
    }
    
    // 3. Broadcast to all connected clients (for auto-update)
    if (typeof process !== 'undefined' && global.__revalidationCallbacks) {
      const callbacks = global.__revalidationCallbacks.get(tag) || [];
      callbacks.forEach(cb => cb({ tag, timestamp: Date.now() }));
    }
    
    const stats = getCustomCacheStats();

    return NextResponse.json({
      success: true,
      message: `Cache cleared for tag: ${tag}`,
      revalidated: true,
      now: Date.now(),
      tag: tag,
      customCacheStats: stats,
      clearedEntries: customResult.cleared
    }, { headers: corsHeaders });
    
  } catch (error) {
    console.error('Revalidation error:', error);
    return NextResponse.json(
      { error: 'Failed to revalidate', details: error.message },
      { status: 500, headers: corsHeaders }
    );
  }
}

// SSE (Server-Sent Events) endpoint for real-time updates
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action');
  
  if (action === 'subscribe') {
    // Setup SSE for real-time updates
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      start(controller) {
        // Store callback for this connection
        if (!global.__revalidationCallbacks) {
          global.__revalidationCallbacks = new Map();
        }
        
        const sendUpdate = (data) => {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
        };
        
        // Store the callback
        const tag = searchParams.get('tag');
        if (tag) {
          if (!global.__revalidationCallbacks.has(tag)) {
            global.__revalidationCallbacks.set(tag, new Set());
          }
          global.__revalidationCallbacks.get(tag).add(sendUpdate);
        }
        
        // Keep connection alive
        const heartbeat = setInterval(() => {
          controller.enqueue(encoder.encode(': heartbeat\n\n'));
        }, 30000);
        
        // Cleanup on close
        request.signal.addEventListener('abort', () => {
          clearInterval(heartbeat);
          if (tag && global.__revalidationCallbacks) {
            global.__revalidationCallbacks.get(tag)?.delete(sendUpdate);
          }
        });
      }
    });
    
    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': 'https://admin.snapkart.com.bd',
      },
    });
  }
  
  const tag = searchParams.get('tag');
  if (action === 'stats') {
    const stats = getCustomCacheStats();
    return NextResponse.json(stats, { headers: corsHeaders });
  }
  
  if (!tag) {
    return NextResponse.json({ error: 'Tag parameter required' }, { status: 400, headers: corsHeaders });
  }
  
  const result = revalidateCustomTag(tag);
  
  return NextResponse.json({
    success: true,
    message: `Revalidated ${tag}`,
    revalidated: true,
    clearedEntries: result.cleared
  }, { headers: corsHeaders });
}