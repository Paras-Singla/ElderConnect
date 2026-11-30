const STORAGE_PREFIX = 'elderconnect_v1_';

export function loadState(key, fallback) {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${key}`);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`Failed to load ${key} from localStorage`, err);
    return fallback;
  }
}

export function saveState(key, value) {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(value));
  } catch (err) {
    console.warn(`Failed to save ${key} to localStorage`, err);
  }
}

export function removeState(key) {
  try {
    localStorage.removeItem(`${STORAGE_PREFIX}${key}`);
  } catch (err) {
    console.warn(`Failed to remove ${key} from localStorage`, err);
  }
}

export function clearAllElderConnectStorage() {
  try {
    Object.keys(localStorage).forEach((k) => {
      if (k.startsWith(STORAGE_PREFIX)) {
        localStorage.removeItem(k);
      }
    });
  } catch (err) {
    console.warn('Failed to clear storage', err);
  }
}
