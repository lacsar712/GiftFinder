/**
 * QCT（礼物对比托盘）localStorage 适配层。
 * 负责三个固定键的读取/写入；所有 I/O 均 try/catch，
 * localStorage 不可用时退化为内存态（返回兜底值），不得白屏。
 */

export const QCT_STORAGE_TRAY = 'giftfinder:qct:tray:v1';
export const QCT_STORAGE_SESSION = 'giftfinder:qct:session:v1';
export const QCT_STORAGE_PREFS = 'giftfinder:qct:prefs:v1';
export const QCT_MAX_ITEMS = 4;

/**
 * 安全读取原始字符串。
 * @param {string} key localStorage 键
 * @returns {string|null} 命中返回字符串，失败或不存在返回 null
 */
const safeGet = (key) => {
  try {
    return window.localStorage.getItem(key);
  } catch (err) {
    return null;
  }
};

/**
 * 安全写入字符串。
 * @param {string} key localStorage 键
 * @param {string} value 序列化后的字符串
 * @returns {boolean} 写入成功返回 true，否则 false
 */
const safeSet = (key, value) => {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch (err) {
    return false;
  }
};

/**
 * 检测 localStorage 是否可用。
 * @returns {boolean} 可用返回 true
 */
export const isStorageAvailable = () => {
  try {
    const probe = '__qct_probe__';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    return true;
  } catch (err) {
    return false;
  }
};

/**
 * 读取托盘状态；parse 失败或结构非法时回落空托盘并 console.warn。
 * @returns {{items: Array, updatedAt: number}} TrayState
 */
export const loadTray = () => {
  const raw = safeGet(QCT_STORAGE_TRAY);
  if (!raw) return { items: [], updatedAt: 0 };
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.items)) {
      console.warn('[qct] tray 结构非法，回落空托盘');
      return { items: [], updatedAt: 0 };
    }
    return { items: parsed.items, updatedAt: parsed.updatedAt || 0 };
  } catch (err) {
    console.warn('[qct] tray parse 失败，回落空托盘', err);
    return { items: [], updatedAt: 0 };
  }
};

/**
 * 持久化托盘状态。
 * @param {{items: Array, updatedAt: number}} tray TrayState
 * @returns {boolean} 写入成功返回 true
 */
export const saveTray = (tray) => {
  return safeSet(QCT_STORAGE_TRAY, JSON.stringify(tray));
};

/**
 * 读取问卷会话快照。
 * @returns {object|null} SessionSnapshot；不存在或 parse 失败返回 null
 */
export const loadSession = () => {
  const raw = safeGet(QCT_STORAGE_SESSION);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (err) {
    console.warn('[qct] session parse 失败', err);
    return null;
  }
};

/**
 * 持久化问卷会话快照（独立于 tray，CLEAR tray 不得触碰此键）。
 * @param {object} snapshot SessionSnapshot（budget/person/category/savedAt/resultPath）
 * @returns {boolean} 写入成功返回 true
 */
export const saveSession = (snapshot) => {
  return safeSet(QCT_STORAGE_SESSION, JSON.stringify(snapshot));
};

/**
 * 读取用户偏好（排序/密度），供 M2 使用；缺失时返回默认。
 * @returns {{sort: string, density: string}} PrefsState
 */
export const loadPrefs = () => {
  const fallback = { sort: 'newest', density: 'comfortable' };
  const raw = safeGet(QCT_STORAGE_PREFS);
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return fallback;
    return {
      sort: parsed.sort || fallback.sort,
      density: parsed.density || fallback.density,
    };
  } catch (err) {
    console.warn('[qct] prefs parse 失败', err);
    return fallback;
  }
};

/**
 * 持久化用户偏好（M2 使用）。
 * @param {{sort: string, density: string}} prefs PrefsState
 * @returns {boolean} 写入成功返回 true
 */
export const savePrefs = (prefs) => {
  return safeSet(QCT_STORAGE_PREFS, JSON.stringify(prefs));
};
