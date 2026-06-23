// Simulated AsyncStorage and MMKV memory-mapped storage with latency and caching diagnostics
import { Profile, MataKuliah } from '../types';

export interface StorageStats {
  asyncStorageReadCount: number;
  asyncStorageWriteCount: number;
  mmkvCacheHits: number;
  mmkvCacheMisses: number;
  bytesStored: number;
}

const STATS_KEY = 'bloomify_storage_stats';

const defaultStats: StorageStats = {
  asyncStorageReadCount: 0,
  asyncStorageWriteCount: 0,
  mmkvCacheHits: 0,
  mmkvCacheMisses: 0,
  bytesStored: 0,
};

// Pure in-memory cache simulating fast memory-mapped file retrieval (MMKV)
const mmkvMemoryMap = new Map<string, string>();

function getStoredStats(): StorageStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    return raw ? JSON.parse(raw) : { ...defaultStats };
  } catch {
    return { ...defaultStats };
  }
}

function saveStoredStats(stats: StorageStats) {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch (_) {}
}

export function updateStats(updater: (prev: StorageStats) => void) {
  const stats = getStoredStats();
  updater(stats);
  saveStoredStats(stats);
}

export function getStorageDiagnostics(): StorageStats & { mmkvKeys: string[]; asyncStorageKeys: string[] } {
  const stats = getStoredStats();
  
  // Collect actual keys from localStorage prefixed with 'asyncStorage:'
  const asyncStorageKeys: string[] = [];
  let totalBytes = 0;
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key) {
      if (key.startsWith('asyncStorage:')) {
        asyncStorageKeys.push(key.replace('asyncStorage:', ''));
      }
      totalBytes += key.length + (localStorage.getItem(key)?.length || 0);
    }
  }

  return {
    ...stats,
    bytesStored: totalBytes,
    mmkvKeys: Array.from(mmkvMemoryMap.keys()),
    asyncStorageKeys,
  };
}

export const AsyncStorageSim = {
  async getItem(key: string): Promise<string | null> {
    // Increment read statistic
    updateStats(s => { s.asyncStorageReadCount += 1; });
    
    // Simulate mobile flash disk seek latency (approx 250ms)
    await new Promise(resolve => setTimeout(resolve, 250));
    
    const value = localStorage.getItem(`asyncStorage:${key}`);
    return value;
  },

  async setItem(key: string, value: string): Promise<void> {
    updateStats(s => { s.asyncStorageWriteCount += 1; });
    
    // Simulate disk writes cycles latency (approx 300ms)
    await new Promise(resolve => setTimeout(resolve, 300));
    
    localStorage.setItem(`asyncStorage:${key}`, value);
  },

  async removeItem(key: string): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 150));
    localStorage.removeItem(`asyncStorage:${key}`);
  },

  async clear(): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 400));
    // Remove only keys starting with asyncStorage:
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('asyncStorage:')) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach(k => localStorage.removeItem(k));
    mmkvMemoryMap.clear();
    
    // Reset stats
    saveStoredStats({ ...defaultStats });
  }
};

export const MMKVSim = {
  // Ultra-fast client retrieval. No callback latencies.
  getString(key: string): string | null {
    const cached = mmkvMemoryMap.get(key);
    if (cached !== undefined) {
      updateStats(s => { s.mmkvCacheHits += 1; });
      return cached;
    }
    
    // Fallback seek to disk or return miss
    updateStats(s => { s.mmkvCacheMisses += 1; });
    const diskVal = localStorage.getItem(`asyncStorage:${key}`);
    if (diskVal) {
      // Warm up cache (promoted memory cache mapping)
      mmkvMemoryMap.set(key, diskVal);
      return diskVal;
    }
    return null;
  },

  set(key: string, value: string): void {
    // Store in both memory mapping (MMKV) and disk mirror (AsyncStorage)
    mmkvMemoryMap.set(key, value);
    try {
      localStorage.setItem(`asyncStorage:${key}`, value);
    } catch (_) {}
  },

  delete(key: string): void {
    mmkvMemoryMap.delete(key);
    localStorage.removeItem(`asyncStorage:${key}`);
  },

  clearAll(): void {
    mmkvMemoryMap.clear();
  }
};
