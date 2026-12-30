import type { MeadowDataSnapshot } from '../types';

const STORAGE_KEY = 'meadow_life_os_v2';
const LEGACY_STORAGE_KEYS = ['meadow_life_os_v1'];

function purgeLegacyKeys(): void {
  try {
    for (const key of LEGACY_STORAGE_KEYS) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // ignore storage access issues
  }
}

/**
 * Modular local-first storage adapter.
 * Swap or wrap these functions to attach a remote backend (e.g. Supabase) later.
 */
export interface StorageAdapter {
  load(): MeadowDataSnapshot | null;
  save(snapshot: MeadowDataSnapshot): void;
  clear(): void;
  exportJson(snapshot: MeadowDataSnapshot): string;
  importJson(raw: string): MeadowDataSnapshot;
}

export const localStorageAdapter: StorageAdapter = {
  load() {
    purgeLegacyKeys();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as MeadowDataSnapshot;
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.habits)) {
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  },

  save(snapshot) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch (err) {
      console.warn('Unable to persist Meadow state to localStorage:', err);
    }
  },

  clear() {
    purgeLegacyKeys();
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  },

  exportJson(snapshot) {
    return JSON.stringify(snapshot, null, 2);
  },

  importJson(raw) {
    const parsed = JSON.parse(raw) as MeadowDataSnapshot;
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.habits) || !parsed.settings) {
      throw new Error('Invalid Meadow backup file format.');
    }
    return parsed;
  },
};
