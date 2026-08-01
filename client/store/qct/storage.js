/**
 * QCT localStorage adapter.
 *
 * 所有对 localStorage 的读写必须经过本模块；UI/reducer 不得直接调用
 * window.localStorage。三个键互相独立（PRD 4.5 / 第 13 章）。
 */

/** localStorage key for the comparison tray. */
export const QCT_STORAGE_TRAY = 'giftfinder:qct:tray:v1';
/** localStorage key for the questionnaire session snapshot. */
export const QCT_STORAGE_SESSION = 'giftfinder:qct:session:v1';
/** localStorage key for user prefs (sort / density). */
export const QCT_STORAGE_PREFS = 'giftfinder:qct:prefs:v1';
/** Maximum number of items allowed in the tray (PRD 0.12 / 附录 I). */
export const QCT_MAX_ITEMS = 4;
/** Memo text header, must match PRD 5.7 / 第 13 章 verbatim. */
export const QCT_MEMO_HEADER = '--- GiftFinder 对比备忘 ---';

/**
 * Detect whether localStorage is available and writable.
 *
 * @returns {boolean} true when storage can be used.
 */
export function storageAvailable() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    const probe = '__qct_probe__';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    return true;
  } catch (err) {
    return false;
  }
}

/**
 * Read and JSON.parse a value from localStorage.
 *
 * @param {string} key One of the QCT_STORAGE_* constants.
 * @returns {*} Parsed value, or null when missing / parse fails / unavailable.
 */
export function loadJson(key) {
  if (!storageAvailable()) return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw == null) return null;
    return JSON.parse(raw);
  } catch (err) {
    // PRD 4.5: parse failure must not white-screen.
    console.warn(`[qct] failed to load ${key}:`, err);
    return null;
  }
}

/**
 * JSON.stringify and write a value to localStorage.
 *
 * @param {string} key One of the QCT_STORAGE_* constants.
 * @param {*} value Any JSON-serialisable value.
 * @returns {boolean} true when write succeeded.
 */
export function saveJson(key, value) {
  if (!storageAvailable()) return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn(`[qct] failed to save ${key}:`, err);
    return false;
  }
}

/**
 * Remove a single QCT key from localStorage.
 *
 * @param {string} key One of the QCT_STORAGE_* constants.
 * @returns {void}
 */
export function removeKey(key) {
  if (!storageAvailable()) return;
  try {
    window.localStorage.removeItem(key);
  } catch (err) {
    console.warn(`[qct] failed to remove ${key}:`, err);
  }
}

/**
 * Load the persisted tray state.
 *
 * @returns {{items: Array, updatedAt: number}|null} Parsed tray or null.
 */
export function loadTray() {
  return loadJson(QCT_STORAGE_TRAY);
}

/**
 * Persist the tray state.
 *
 * @param {{items: Array, updatedAt: number}} tray Tray state.
 * @returns {boolean} Whether the write succeeded.
 */
export function saveTray(tray) {
  return saveJson(QCT_STORAGE_TRAY, tray);
}

/**
 * Load the persisted session snapshot.
 *
 * @returns {object|null} Session snapshot or null.
 */
export function loadSession() {
  return loadJson(QCT_STORAGE_SESSION);
}

/**
 * Persist the session snapshot.
 *
 * @param {object} session Session snapshot (budget/person/category/savedAt/resultPath).
 * @returns {boolean} Whether the write succeeded.
 */
export function saveSession(session) {
  return saveJson(QCT_STORAGE_SESSION, session);
}

/**
 * Load the persisted prefs.
 *
 * @returns {object|null} Prefs or null.
 */
export function loadPrefs() {
  return loadJson(QCT_STORAGE_PREFS);
}

/**
 * Persist the prefs.
 *
 * @param {object} prefs Prefs object (sort / density).
 * @returns {boolean} Whether the write succeeded.
 */
export function savePrefs(prefs) {
  return saveJson(QCT_STORAGE_PREFS, prefs);
}
