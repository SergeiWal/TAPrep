import type { PersistedState } from './actions';

const STORAGE_KEY = 'tap:state:v1';

export interface Storage {
  load(): PersistedState | undefined;
  save(state: PersistedState): void;
}

export const localStorageStorage: Storage = {
  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as PersistedState) : undefined;
    } catch {
      return undefined;
    }
  },
  save(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Private mode or a full quota: progress stays in memory for this tab.
    }
  },
};
