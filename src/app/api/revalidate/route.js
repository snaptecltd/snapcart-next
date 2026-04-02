// src/app/api/revalidate/route.js
import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { revalidateCustomTag, getCustomCacheStats } from '@/lib/api/global.service';

export async function POST(request) {
  try {
    const { searchParams } = new URL(request.url);
    let tag = searchParams.get('tag');
    
    if (!tag) {
      return NextResponse.json(
        { error: 'Tag parameter is required' },
        { status: 400 }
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
    });
  } catch (error) {
    console.error('Revalidation error:', error);
    return NextResponse.json(
      { error: 'Failed to revalidate', details: error.message },
      { status: 500 }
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
      },
    });
  }
  
  const tag = searchParams.get('tag');
  if (action === 'stats') {
    const stats = getCustomCacheStats();
    return NextResponse.json(stats);
  }
  
  if (!tag) {
    return NextResponse.json({ error: 'Tag parameter required' }, { status: 400 });
  }
  
  const result = revalidateCustomTag(tag);
  
  return NextResponse.json({
    success: true,
    message: `Revalidated ${tag}`,
    revalidated: true,
    clearedEntries: result.cleared
  });
}