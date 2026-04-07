// src/hooks/useAutoCacheUpdate.js
"use client";

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';

export function useAutoCacheUpdate(tag, fetchData, options = {}) {
  const { debounceMs = 100, enabled = true } = options;
  const [isUpdating, setIsUpdating] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const router = useRouter();

  const refreshData = useCallback(async () => {
    if (!enabled) return;
    
    setIsUpdating(true);
    try {
      const newData = await fetchData(true); // force refresh
      setLastUpdated(Date.now());
      return newData;
    } catch (error) {
      console.error(`Failed to refresh ${tag}:`, error);
    } finally {
      setIsUpdating(false);
    }
  }, [fetchData, tag, enabled]);

  useEffect(() => {
    if (typeof window === 'undefined' || !enabled) return;

    let debounceTimer;
    let eventSource = null;

    // Method 1: Server-Sent Events (SSE) for real-time
    const setupSSE = () => {
      try {
        eventSource = new EventSource(`/api/revalidate?action=subscribe&tag=${tag}`);
        
        eventSource.onmessage = (event) => {
          const data = JSON.parse(event.data);
          console.log(`[SSE] Cache update for ${tag}:`, data);
          
          clearTimeout(debounceTimer);
          debounceTimer = setTimeout(() => {
            refreshData();
            // Optional: Show toast notification
            if (options.showToast) {
              const event = new CustomEvent('show-toast', {
                detail: { message: `${tag} updated!`, type: 'info' }
              });
              window.dispatchEvent(event);
            }
          }, debounceMs);
        };
        
        eventSource.onerror = (error) => {
          console.error(`[SSE] Error for ${tag}:`, error);
          eventSource?.close();
          // Retry after 5 seconds
          setTimeout(setupSSE, 5000);
        };
      } catch (error) {
        console.error(`[SSE] Setup failed for ${tag}:`, error);
      }
    };

    // Method 2: Storage event for cross-tab communication
    const handleStorage = (e) => {
      if (e.key === `cache_update_${tag}`) {
        console.log(`[Storage] Cache update detected for ${tag}`);
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(refreshData, debounceMs);
      }
    };

    // Method 3: Custom event for same-tab communication
    const handleCustomEvent = (e) => {
      if (e.detail?.tag === tag) {
        console.log(`[CustomEvent] Cache update detected for ${tag}`);
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(refreshData, debounceMs);
      }
    };

    // Method 4: Polling fallback (every 30 seconds)
    let pollInterval;
    if (options.enablePolling) {
      pollInterval = setInterval(() => {
        fetch(`/api/revalidate?action=stats&_=${Date.now()}`)
          .then(res => res.json())
          .then(stats => {
            // Check if cache was recently cleared
            if (stats.lastCleared && stats.lastCleared > lastUpdated) {
              refreshData();
            }
          })
          .catch(console.error);
      }, options.pollInterval || 30000);
    }

    // Setup all listeners
    setupSSE();
    window.addEventListener('storage', handleStorage);
    window.addEventListener('cache-updated', handleCustomEvent);

    // Cleanup
    return () => {
      clearTimeout(debounceTimer);
      if (pollInterval) clearInterval(pollInterval);
      if (eventSource) eventSource.close();
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('cache-updated', handleCustomEvent);
    };
  }, [tag, refreshData, enabled, debounceMs, options.enablePolling, options.pollInterval, lastUpdated]);

  return { isUpdating, refreshData, lastUpdated };
}