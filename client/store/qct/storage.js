/**
 * QCT localStorage adapter.
 *
 * All three persistence keys are defined here once and re-exported so that
 * no other module hard-codes the key strings.  Every read/write is wrapped in
 * try/catch so that environments without localStorage (private mode, quota
 * exceeded, etc.) degrade gracefully to in-memory state.
 */

/** @type {string} localStorage key for the comparison tray */
export const QCT_STORAGE_TRAY = 'giftfinder:qct:tray:v1';

/** @type {string} localStorage key for the questionnaire session snapshot */
export const QCT_STORAGE_SESSION = 'giftfinder:qct:session:v1';

/** @type {string} localStorage key for user preferences (sort / density) */
export const QCT_STORAGE_PREFS = 'giftfinder:qct:prefs:v1';

/** @type {number} Maximum number of items allowed in the tray */
export const QCT_MAX_ITEMS = 4;

/** @type {string} Header used when generating the plain-text memo */
export const QCT_MEMO_HEADER = '--- GiftFinder 对比备忘 ---';

/**
 * Safely read and JSON-parse a value from localStorage.
 *
 * @param {string} key - The localStorage key to read.
 * @param {*} fallback - Value returned when the key is missing, parsing fails,
 *   or localStorage is unavailable.
 * @returns {*} The parsed value or the fallback.
 */
function readJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`[qct] Failed to read ${key}:`, err);
    return fallback;
  }
}

/**
 * Safely JSON-stringify and write a value to localStorage.
 *
 * @param {string} key - The localStorage key to write.
 * @param {*} value - The value to serialise.
 * @returns {boolean} `true` when the write succeeded, `false` otherwise.
 */
function writeJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn(`[qct] Failed to write ${key}:`, err);
    return false;
  }
}

/**
 * Remove a key from localStorage.
 *
 * @param {string} key - The localStorage key to remove.
 * @returns {void}
 */
function removeKey(key) {
  try {
    window.localStorage.removeItem(key);
  } catch (err) {
    console.warn(`[qct] Failed to remove ${key}:`, err);
  }
}

/* ------------------------------------------------------------------ */
/* Tray                                                                */
/* ------------------------------------------------------------------ */

/**
 * Load the persisted tray state.
 *
 * @returns {{ items: Array, updatedAt: number }} The parsed tray or an empty
 *   tray shape when nothing has been persisted yet.
 */
export function loadTray() {
  const data = readJSON(QCT_STORAGE_TRAY, null);
  if (!data || !Array.isArray(data.items)) {
    return { items: [], updatedAt: 0 };
  }
  return { items: data.items, updatedAt: data.updatedAt || 0 };
}

/**
 * Persist the tray state to localStorage.
 *
 * @param {{ items: Array, updatedAt: number }} tray - The tray state.
 * @returns {boolean} Whether the write succeeded.
 */
export function saveTray(tray) {
  return writeJSON(QCT_STORAGE_TRAY, tray);
}

/**
 * Remove the tray from localStorage (does NOT touch session).
 *
 * @returns {void}
 */
export function clearTrayStorage() {
  removeKey(QCT_STORAGE_TRAY);
}

/* ------------------------------------------------------------------ */
/* Session snapshot                                                    */
/* ------------------------------------------------------------------ */

/**
 * Load the persisted session snapshot.
 *
 * @returns {object|null} The snapshot or `null` when absent/corrupt.
 */
export function loadSession() {
  return readJSON(QCT_STORAGE_SESSION, null);
}

/**
 * Persist the questionnaire session snapshot.
 *
 * @param {object} snapshot - The session snapshot to save.
 * @returns {boolean} Whether the write succeeded.
 */
export function saveSession(snapshot) {
  return writeJSON(QCT_STORAGE_SESSION, snapshot);
}

/**
 * Remove the session snapshot from localStorage.
 *
 * @returns {void}
 */
export function clearSessionStorage() {
  removeKey(QCT_STORAGE_SESSION);
}

/* ------------------------------------------------------------------ */
/* Preferences (sort / density)                                        */
/* ------------------------------------------------------------------ */

/** @type {{ sort: string, density: string }} Default prefs per PRD 5.8 / G.3 */
const DEFAULT_PREFS = { sort: 'newest', density: 'comfortable' };

/**
 * Load persisted compare preferences.
 *
 * Returns the defaults when nothing has been saved or when the stored value
 * fails validation, so the UI never receives an unknown sort/density.
 *
 * @returns {{ sort: string, density: string }} Prefs state.
 */
export function loadPrefs() {
  const data = readJSON(QCT_STORAGE_PREFS, null);
  if (!data || typeof data !== 'object') return { ...DEFAULT_PREFS };
  const validSorts = ['priceAsc', 'priceDesc', 'newest'];
  const validDensities = ['comfortable', 'compact'];
  return {
    sort: validSorts.includes(data.sort) ? data.sort : DEFAULT_PREFS.sort,
    density: validDensities.includes(data.density)
      ? data.density
      : DEFAULT_PREFS.density,
  };
}

/**
 * Persist compare preferences to localStorage.
 *
 * @param {{ sort: string, density: string }} prefs - The prefs to save.
 * @returns {boolean} Whether the write succeeded.
 */
export function savePrefs(prefs) {
  return writeJSON(QCT_STORAGE_PREFS, prefs);
}
