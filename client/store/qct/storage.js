/**
 * QCT localStorage 适配层（Comparison Tray）。
 * 本文件是本模块唯一允许直接读写 localStorage 的地方（PRD 0.9）。
 * 三个键相互独立，序列化直接使用 JSON.stringify（PRD 4.5 / 13）。
 */

/** 对比托盘持久化键（不可更改、不可加前后缀）。 */
export const QCT_STORAGE_TRAY = "giftfinder:qct:tray:v1";
/** 问卷会话快照持久化键。 */
export const QCT_STORAGE_SESSION = "giftfinder:qct:session:v1";
/** 用户偏好（排序/密度）持久化键。 */
export const QCT_STORAGE_PREFS = "giftfinder:qct:prefs:v1";
/** 托盘容量上限（PRD 0.12 / 13）。 */
export const QCT_MAX_ITEMS = 4;

/** 空托盘态，供解析失败或首次加载时回落使用。 */
const EMPTY_TRAY = { items: [], updatedAt: 0 };

/** Prefs 默认值（PRD 5.8 / 附录 G.3）。 */
const DEFAULT_PREFS = { sort: "newest", density: "comfortable" };

/**
 * 从 localStorage 读取托盘状态；解析失败回落空托盘并 console.warn，不得白屏。
 * @returns {{items: Array<object>, updatedAt: number}} 托盘状态对象。
 */
export const loadTray = () => {
  try {
    const raw = window.localStorage.getItem(QCT_STORAGE_TRAY);
    if (!raw) return { ...EMPTY_TRAY };
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.items)) return { ...EMPTY_TRAY };
    return { items: parsed.items, updatedAt: parsed.updatedAt || 0 };
  } catch (err) {
    console.warn("[qct] loadTray failed, falling back to empty tray", err);
    return { ...EMPTY_TRAY };
  }
};

/**
 * 将托盘状态写入 localStorage；写入失败仅告警（内存态仍可用，PRD 9.2）。
 * @param {{items: Array<object>, updatedAt: number}} trayState 待持久化的托盘状态。
 * @returns {boolean} 是否成功写入本地存储。
 */
export const saveTray = (trayState) => {
  try {
    window.localStorage.setItem(QCT_STORAGE_TRAY, JSON.stringify(trayState));
    return true;
  } catch (err) {
    console.warn("[qct] saveTray failed, using in-memory state only", err);
    return false;
  }
};

/**
 * 读取问卷会话快照；不存在或解析失败返回 null。
 * @returns {object|null} SessionSnapshot 对象或 null。
 */
export const loadSession = () => {
  try {
    const raw = window.localStorage.getItem(QCT_STORAGE_SESSION);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (err) {
    console.warn("[qct] loadSession failed", err);
    return null;
  }
};

/**
 * 写入问卷会话快照到 localStorage。
 * @param {object} snapshot SessionSnapshot（budget/person/category/savedAt/resultPath）。
 * @returns {boolean} 是否成功写入本地存储。
 */
export const saveSession = (snapshot) => {
  try {
    window.localStorage.setItem(QCT_STORAGE_SESSION, JSON.stringify(snapshot));
    return true;
  } catch (err) {
    console.warn("[qct] saveSession failed, using in-memory state only", err);
    return false;
  }
};

/**
 * 删除会话快照键（仅在用户显式清会话时调用，PRD 4.5；不触碰 tray/prefs 键）。
 * @returns {boolean} 是否成功删除。
 */
export const clearSession = () => {
  try {
    window.localStorage.removeItem(QCT_STORAGE_SESSION);
    return true;
  } catch (err) {
    console.warn("[qct] clearSession failed", err);
    return false;
  }
};

/**
 * 读取用户偏好（排序/密度）；不存在或解析失败回落默认值（PRD 4.4 / 附录 G.3）。
 * @returns {{sort: string, density: string}} PrefsState 对象。
 */
export const loadPrefs = () => {
  try {
    const raw = window.localStorage.getItem(QCT_STORAGE_PREFS);
    if (!raw) return { ...DEFAULT_PREFS };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return { ...DEFAULT_PREFS };
    return {
      sort: parsed.sort || DEFAULT_PREFS.sort,
      density: parsed.density || DEFAULT_PREFS.density,
    };
  } catch (err) {
    console.warn("[qct] loadPrefs failed, falling back to defaults", err);
    return { ...DEFAULT_PREFS };
  }
};

/**
 * 写入用户偏好到 localStorage；失败仅告警（内存态仍可用，PRD 9.2）。
 * @param {{sort: string, density: string}} prefs PrefsState。
 * @returns {boolean} 是否成功写入本地存储。
 */
export const savePrefs = (prefs) => {
  try {
    window.localStorage.setItem(QCT_STORAGE_PREFS, JSON.stringify(prefs));
    return true;
  } catch (err) {
    console.warn("[qct] savePrefs failed, using in-memory state only", err);
    return false;
  }
};
