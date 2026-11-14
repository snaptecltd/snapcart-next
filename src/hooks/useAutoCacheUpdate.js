// src/hooks/useAutoCacheUpdate.js
/**
 * Currently not used, but can be implemented in client components to auto-refresh data when cache is updated via revalidate API.
 * It listens for storage events (cross-tab) and custom events (same-tab) to trigger data refresh with optional debouncing and polling.
 */
"use client";

import { useEffect, useState, useCallback, useRef } from 'react';

export function useAutoCacheUpdate(tag, fetchData, options = {}) {
  const { 
    debounceMs = 100, 
    enabled = true,
    enablePolling = false,  // Default false - polling বন্ধ
    pollInterval = 30000,
    showToast = false
  } = options;
  
  const [isUpdating, setIsUpdating] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const debounceTimerRef = useRef(null);
  const pollIntervalRef = useRef(null);
  const isMountedRef = useRef(true);

  const refreshData = useCallback(async (forceRefresh = true) => {
    if (!enabled || !isMountedRef.current) return;
    
    setIsUpdating(true);
    try {
      const newData = await fetchData(forceRefresh);
      setLastUpdated(Date.now());
      
      if (showToast && typeof window !== 'undefined') {
        const event = new CustomEvent('show-toast', {
          detail: { message: `${tag} updated!`, type: 'info' }
        });
        window.dispatchEvent(event);
      }
      
      return newData;
    } catch (error) {
      console.error(`Failed to refresh ${tag}:`, error);
    } finally {
      setIsUpdating(false);
    }
  }, [fetchData, tag, enabled, showToast]);

  // Listen for manual cache updates (from revalidate API)
  useEffect(() => {
    if (typeof window === 'undefined' || !enabled) return;

    // Storage event for cross-tab communication
    const handleStorage = (e) => {
      if (e.key === `cache_update_${tag}`) {
        if (debounceTimerRef.current) {
          clearTimeout(debounceTimerRef.current);
        }
        debounceTimerRef.current = setTimeout(() => {
          refreshData();
        }, debounceMs);
      }
    };

    // Custom event for same-tab communication
    const handleCustomEvent = (e) => {
      if (e.detail?.tag === tag) {
        if (debounceTimerRef.current) {
          clearTimeout(debounceTimerRef.current);
        }
        debounceTimerRef.current = setTimeout(() => {
          refreshData();
        }, debounceMs);
      }
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('cache-updated', handleCustomEvent);

    // Polling only if enabled (default false)
    if (enablePolling) {
      pollIntervalRef.current = setInterval(() => {
        refreshData();
      }, pollInterval);
    }

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('cache-updated', handleCustomEvent);
    };
  }, [tag, refreshData, enabled, debounceMs, enablePolling, pollInterval]);

  // Cleanup on unmount
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Broadcast cache update function
  const broadcastUpdate = useCallback(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(`cache_update_${tag}`, Date.now().toString());
      window.dispatchEvent(new CustomEvent('cache-updated', { 
        detail: { tag, timestamp: Date.now() }
      }));
    }
  }, [tag]);

  return { isUpdating, refreshData, lastUpdated, broadcastUpdate };
}