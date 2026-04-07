// src/lib/events/cacheEvents.js
class CacheEventManager {
  constructor() {
    this.listeners = new Map();
  }

  // ইভেন্ট লিসেনার যোগ করুন
  addEventListener(tag, callback) {
    if (!this.listeners.has(tag)) {
      this.listeners.set(tag, []);
    }
    this.listeners.get(tag).push(callback);
    
    // Cleanup function return করুন
    return () => {
      const callbacks = this.listeners.get(tag);
      if (callbacks) {
        const index = callbacks.indexOf(callback);
        if (index > -1) callbacks.splice(index, 1);
      }
    };
  }

  // ইভেন্ট ট্রিগার করুন
  dispatchEvent(tag, data) {
    const callbacks = this.listeners.get(tag);
    if (callbacks) {
      callbacks.forEach(callback => callback(data));
    }
  }

  // সব ইভেন্ট ক্লিয়ার করুন
  clearAll() {
    this.listeners.clear();
  }
}

// Singleton instance
export const cacheEvents = new CacheEventManager();

// Browser event wrapper (for cross-tab communication)
export function broadcastCacheUpdate(tag) {
  if (typeof window !== 'undefined') {
    // Broadcast to other tabs
    localStorage.setItem(`cache_update_${tag}`, Date.now().toString());
    
    // Dispatch custom event
    window.dispatchEvent(new CustomEvent('cache-updated', { 
      detail: { tag, timestamp: Date.now() }
    }));
  }
}

export function listenForCacheUpdates(callback) {
  if (typeof window === 'undefined') return () => {};
  
  const handleStorage = (e) => {
    if (e.key && e.key.startsWith('cache_update_')) {
      const tag = e.key.replace('cache_update_', '');
      callback(tag);
    }
  };
  
  const handleCustomEvent = (e) => {
    callback(e.detail.tag);
  };
  
  window.addEventListener('storage', handleStorage);
  window.addEventListener('cache-updated', handleCustomEvent);
  
  return () => {
    window.removeEventListener('storage', handleStorage);
    window.removeEventListener('cache-updated', handleCustomEvent);
  };
}