/**
 * QCT action types 与 action creators / thunks。
 * 所有业务校验（去重、上限、价格解析）集中在 thunk，
 * 持久化通过 storage.js，组件不直接接触 localStorage。
 */
import {
  QCT_MAX_ITEMS,
  saveTray,
  saveSession,
  savePrefs,
} from './storage';

/* Action Types（第 0.6 章，逐字锁定） */
export const TRAY_ADD = 'qct/tray/ADD';
export const TRAY_REMOVE = 'qct/tray/REMOVE';
export const TRAY_CLEAR = 'qct/tray/CLEAR';
export const TRAY_HYDRATE = 'qct/tray/HYDRATE';
export const SESSION_SAVE = 'qct/session/SAVE';
export const SESSION_CLEAR = 'qct/session/CLEAR';
export const PREFS_SET_SORT = 'qct/prefs/SET_SORT';
export const PREFS_SET_DENSITY = 'qct/prefs/SET_DENSITY';

/**
 * 创建 ADD action。
 * @param {object} item 已校验的 TrayItem
 * @returns {{type: string, item: object}} action
 */
export const trayAdd = (item) => ({ type: TRAY_ADD, item });

/**
 * 创建 REMOVE action。
 * @param {string|number} listingId 唯一键
 * @returns {{type: string, listingId: string|number}} action
 */
export const trayRemove = (listingId) => ({ type: TRAY_REMOVE, listingId });

/**
 * 创建 CLEAR action（仅清 tray，不触碰 session）。
 * @returns {{type: string}} action
 */
export const trayClear = () => ({ type: TRAY_CLEAR });

/**
 * 创建 HYDRATE action。
 * @param {{items: Array, updatedAt: number}} tray TrayState
 * @returns {{type: string, tray: object}} action
 */
export const trayHydrate = (tray) => ({ type: TRAY_HYDRATE, tray });

/**
 * 创建 session/SAVE action。
 * @param {object} snapshot SessionSnapshot
 * @returns {{type: string, snapshot: object}} action
 */
export const sessionSave = (snapshot) => ({ type: SESSION_SAVE, snapshot });

/**
 * 创建 session/CLEAR action。
 * @returns {{type: string}} action
 */
export const sessionClear = () => ({ type: SESSION_CLEAR });

/**
 * 创建 prefs/SET_SORT action（M2 使用）。
 * @param {string} sort priceAsc|priceDesc|newest
 * @returns {{type: string, sort: string}} action
 */
export const prefsSetSort = (sort) => ({ type: PREFS_SET_SORT, sort });

/**
 * 创建 prefs/SET_DENSITY action（M2 使用）。
 * @param {string} density comfortable|compact
 * @returns {{type: string, density: string}} action
 */
export const prefsSetDensity = (density) => ({ type: PREFS_SET_DENSITY, density });

/**
 * 由当前 state.questions 构造 SessionSnapshot。
 * @param {object} questionsState state.questions（budget/person/category）
 * @param {string} resultPath 结果页路径
 * @returns {object} SessionSnapshot
 */
const buildSnapshot = (questionsState, resultPath) => ({
  budget: questionsState.budget,
  person: questionsState.person,
  category: questionsState.category,
  savedAt: Date.now(),
  resultPath: resultPath || '/questions/result',
});

/**
 * thunk：写入问卷会话快照（进入结果页时调用；首次加对比缺快照时由 addToTray 补写）。
 * @param {string} resultPath 结果页路径
 * @returns {function} redux thunk，返回 SessionSnapshot
 */
export const saveSessionSnapshot = (resultPath) => (dispatch, getState) => {
  const snapshot = buildSnapshot(getState().questions, resultPath);
  dispatch(sessionSave(snapshot));
  saveSession(snapshot);
  return snapshot;
};

/**
 * thunk：加入对比。校验 listingId / price（QCT_E006）、去重（QCT_E001）、上限 4（QCT_E002）。
 * @param {object} itemInput 原始输入：listingId/title/price/imageUrl/productUrl/resultPath
 * @returns {function} redux thunk，返回 { ok: true } 或 { ok: false, code }
 */
export const addToTray = (itemInput) => (dispatch, getState) => {
  if (itemInput === null || itemInput === undefined || itemInput.listingId === null || itemInput.listingId === undefined) {
    console.debug('qct_tray_add_fail', { code: 'QCT_E006' });
    return { ok: false, code: 'QCT_E006' };
  }
  const price = Number(itemInput.price);
  if (itemInput.price === '' || itemInput.price === null || !Number.isFinite(price)) {
    console.debug('qct_tray_add_fail', { code: 'QCT_E006' });
    return { ok: false, code: 'QCT_E006' };
  }

  const state = getState();
  const items = state.qct.tray.items;
  const id = String(itemInput.listingId);
  if (items.some((it) => String(it.listingId) === id)) {
    console.debug('qct_tray_add_fail', { code: 'QCT_E001', listingId: id });
    return { ok: false, code: 'QCT_E001' };
  }
  if (items.length >= QCT_MAX_ITEMS) {
    console.debug('qct_tray_add_fail', { code: 'QCT_E002', listingId: id });
    return { ok: false, code: 'QCT_E002' };
  }

  const questions = state.questions;
  const item = {
    listingId: itemInput.listingId,
    title: itemInput.title || '',
    price,
    imageUrl: itemInput.imageUrl || '',
    productUrl: itemInput.productUrl || '',
    sourceBudget: questions.budget,
    sourcePerson: questions.person,
    sourceCategory: questions.category,
    addedAt: Date.now(),
  };
  dispatch(trayAdd(item));
  saveTray(getState().qct.tray);

  // 首次加对比时若 session 快照缺失则补写（PRD 4.3）
  if (!getState().qct.session) {
    const snapshot = buildSnapshot(questions, itemInput.resultPath);
    dispatch(sessionSave(snapshot));
    saveSession(snapshot);
  }

  console.debug('qct_tray_add_ok', { listingId: id });
  return { ok: true };
};

/**
 * thunk：按 listingId 移除并持久化。
 * @param {string|number} listingId 唯一键
 * @returns {function} redux thunk
 */
export const removeFromTray = (listingId) => (dispatch, getState) => {
  dispatch(trayRemove(listingId));
  saveTray(getState().qct.tray);
  console.debug('qct_tray_remove', { listingId: String(listingId) });
};

/**
 * thunk：清空托盘并持久化（不触碰 session 键）。
 * @returns {function} redux thunk
 */
export const clearTray = () => (dispatch, getState) => {
  dispatch(trayClear());
  saveTray(getState().qct.tray);
  console.debug('qct_tray_clear');
};

/**
 * thunk：设置排序并持久化到 giftfinder:qct:prefs:v1。
 * @param {string} sort priceAsc|priceDesc|newest
 * @returns {function} redux thunk
 */
export const setSort = (sort) => (dispatch, getState) => {
  dispatch(prefsSetSort(sort));
  savePrefs(getState().qct.prefs);
};

/**
 * thunk：设置密度并持久化到 giftfinder:qct:prefs:v1。
 * @param {string} density comfortable|compact
 * @returns {function} redux thunk
 */
export const setDensity = (density) => (dispatch, getState) => {
  dispatch(prefsSetDensity(density));
  savePrefs(getState().qct.prefs);
};
