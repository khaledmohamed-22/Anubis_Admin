// Safe wrappers around Web Storage. Storage can throw (private mode, quota,
// blocked cookies) or contain corrupt JSON, so every access is guarded.

export function readJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (_e) {
    return fallback;
  }
}

export function writeJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (_e) {
    return false;
  }
}

export function removeKey(key) {
  try {
    window.localStorage.removeItem(key);
  } catch (_e) {
    /* ignore */
  }
}

export function readSession(key, fallback) {
  try {
    const raw = window.sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (_e) {
    return fallback;
  }
}

export function writeSession(key, value) {
  try {
    window.sessionStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (_e) {
    return false;
  }
}

export function removeSession(key) {
  try {
    window.sessionStorage.removeItem(key);
  } catch (_e) {
    /* ignore */
  }
}

// Approximate bytes used by this origin's localStorage (for System Info).
export function localStorageBytes() {
  try {
    let total = 0;
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      total += key.length + (window.localStorage.getItem(key) || "").length;
    }
    return total * 2; // UTF-16
  } catch (_e) {
    return 0;
  }
}
