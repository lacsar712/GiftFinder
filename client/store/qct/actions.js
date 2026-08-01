/**
 * QCT action types & action creators (PRD 0.6).
 *
 * Action type strings MUST be used verbatim — do not rename.
 */

import {
  QCT_MAX_ITEMS,
  saveTray as persistTray,
  saveSession as persistSession,
  savePrefs as persistPrefs,
} from './storage';
import {
  selectTrayItems,
  selectSessionSnapshot,
  selectPrefs,
  buildSessionSnapshot,
} from './selectors';
import { buildMemo } from './format';

/** Action type: add an item to tray. */
export const ADD = 'qct/tray/ADD';
/** Action type: remove an item from tray. */
export const REMOVE = 'qct/tray/REMOVE';
/** Action type: clear all items from tray. */
export const CLEAR = 'qct/tray/CLEAR';
/** Action type: hydrate tray from persisted storage. */
export const HYDRATE = 'qct/tray/HYDRATE';
/** Action type: save / replace the questionnaire session snapshot. */
export const SESSION_SAVE = 'qct/session/SAVE';
/** Action type: clear the session snapshot. */
export const SESSION_CLEAR = 'qct/session/CLEAR';
/** Action type: set sort preference (M2). */
export const SET_SORT = 'qct/prefs/SET_SORT';
/** Action type: set density preference (M2). */
export const SET_DENSITY = 'qct/prefs/SET_DENSITY';

/** Allowed sort values (PRD 4.4 / 5.8). */
export const SORT_VALUES = ['priceAsc', 'priceDesc', 'newest'];
/** Allowed density values (PRD 4.4 / 5.9). */
export const DENSITY_VALUES = ['comfortable', 'compact'];

/** Error codes (PRD 0.13). */
export const QCT_E_DUPLICATE = 'QCT_E001';
export const QCT_E_FULL = 'QCT_E002';
export const QCT_E_PRICE = 'QCT_E006';

/**
 * @typedef {Object} TrayItem
 * @property {string|number} listingId
 * @property {string} title
 * @property {number} price
 * @property {string} imageUrl
 * @property {string} productUrl
 * @property {number} sourceBudget
 * @property {string|string[]} sourcePerson
 * @property {string|string[]} sourceCategory
 * @property {number} addedAt
 */

/**
 * Normalise an Etsy-style raw result plus questionnaire context into a TrayItem.
 *
 * Price is coerced via Number(...) and rejected with QCT_E006 when non-numeric
 * (PRD 4.1 / 附录 F EC-06, EC-07).
 *
 * @param {object} input Raw input (Etsy result or pre-shaped object).
 * @param {{budget: number, person: *, category: *}} questionnaire Current questionnaire state.
 * @returns {{ok: true, item: TrayItem} | {ok: false, code: string}} Normalised item or error.
 */
export function normalizeTrayItem(input, questionnaire) {
  if (!input) return { ok: false, code: QCT_E_PRICE };
  const listingId =
    input.listingId !== undefined && input.listingId !== null
      ? input.listingId
      : input.listing_id;
  if (listingId === undefined || listingId === null || listingId === '') {
    return { ok: false, code: QCT_E_PRICE };
  }
  const rawPrice = input.price;
  const price = Number(rawPrice);
  if (rawPrice === '' || rawPrice === null || rawPrice === undefined || !Number.isFinite(price)) {
    return { ok: false, code: QCT_E_PRICE };
  }
  const imageUrl =
    input.imageUrl ||
    (input.MainImage &&
      (input.MainImage.url_fullxfull || input.MainImage.url_170x135)) ||
    '';
  const item = {
    listingId,
    title: String(input.title || ''),
    price,
    imageUrl: String(imageUrl || ''),
    productUrl: String(input.productUrl || input.url || ''),
    sourceBudget: Number(questionnaire && questionnaire.budget),
    sourcePerson: (questionnaire && questionnaire.person) || [],
    sourceCategory: (questionnaire && questionnaire.category) || [],
    addedAt: Date.now(),
  };
  return { ok: true, item };
}

/**
 * Action creator for adding a normalized tray item.
 *
 * @param {TrayItem} item Normalized tray item.
 * @returns {{type: string, item: TrayItem}} ADD action.
 */
export const addToTrayAction = (item) => ({ type: ADD, item });

/**
 * Action creator for removing an item by listingId.
 *
 * @param {string|number} listingId Unique listing id.
 * @returns {{type: string, listingId: string}} REMOVE action.
 */
export const removeFromTrayAction = (listingId) => ({
  type: REMOVE,
  listingId: String(listingId),
});

/**
 * Action creator for clearing the tray.
 *
 * @returns {{type: string}} CLEAR action.
 */
export const clearTrayAction = () => ({ type: CLEAR });

/**
 * Action creator for hydrating tray from storage.
 *
 * @param {{items: TrayItem[], updatedAt: number}|null} tray Persisted tray.
 * @returns {{type: string, tray: object|null}} HYDRATE action.
 */
export const hydrateTrayAction = (tray) => ({ type: HYDRATE, tray });

/**
 * Action creator for saving a session snapshot.
 *
 * @param {object} session Session snapshot.
 * @returns {{type: string, session: object}} SESSION_SAVE action.
 */
export const saveSessionAction = (session) => ({ type: SESSION_SAVE, session });

/**
 * Thunk: ensure a session snapshot exists, writing it when missing or when
 * force is true (PRD 4.3 / 7 M1: write on entering result page or first add).
 *
 * @param {{force?: boolean}} [options] Force overwrite on result-page entry.
 * @returns {Function} Redux thunk.
 */
export const ensureSession = (options = {}) => (dispatch, getState) => {
  const force = !!options.force;
  const existing = selectSessionSnapshot(getState());
  if (!force && existing) return existing;
  const q = getState().questions || {};
  const session = buildSessionSnapshot(q, window.location.pathname);
  persistSession(session);
  dispatch(saveSessionAction(session));
  console.debug('qct_session_save', session);
  return session;
};

/**
 * Thunk: add an item to the tray with de-dupe / capacity checks (PRD 0.12).
 *
 * Also ensures the session snapshot exists (PRD 4.3).
 *
 * @param {object} rawInput Raw Etsy result or pre-shaped tray item.
 * @returns {Function} Redux thunk resolving to {ok, code?}.
 */
export const addToTray = (rawInput) => (dispatch, getState) => {
  const state = getState();
  const questionnaire = state.questions || {};
  const normalized = normalizeTrayItem(rawInput, questionnaire);
  if (!normalized.ok) {
    console.debug('qct_tray_add_fail', { code: normalized.code });
    return { ok: false, code: normalized.code };
  }
  const item = normalized.item;
  const items = selectTrayItems(state);
  const key = String(item.listingId);
  if (items.some((it) => String(it.listingId) === key)) {
    console.debug('qct_tray_add_fail', { code: QCT_E_DUPLICATE, listingId: key });
    return { ok: false, code: QCT_E_DUPLICATE };
  }
  if (items.length >= QCT_MAX_ITEMS) {
    console.debug('qct_tray_add_fail', { code: QCT_E_FULL });
    return { ok: false, code: QCT_E_FULL };
  }
  // Session may not yet exist (e.g. direct add entry path); write it.
  if (!selectSessionSnapshot(state)) {
    dispatch(ensureSession());
  }
  dispatch(addToTrayAction(item));
  const next = selectTrayItems(getState());
  persistTray({ items: next, updatedAt: Date.now() });
  console.debug('qct_tray_add_ok', { listingId: key, count: next.length });
  return { ok: true };
};

/**
 * Thunk: remove an item by listingId and persist.
 *
 * @param {string|number} listingId Unique listing id.
 * @returns {Function} Redux thunk.
 */
export const removeFromTray = (listingId) => (dispatch, getState) => {
  dispatch(removeFromTrayAction(listingId));
  const next = selectTrayItems(getState());
  persistTray({ items: next, updatedAt: Date.now() });
  console.debug('qct_tray_remove', { listingId: String(listingId), count: next.length });
};

/**
 * Thunk: clear the tray (session remains — PRD 4.5 / 附录 F EC-15).
 *
 * @returns {Function} Redux thunk.
 */
export const clearTray = () => (dispatch) => {
  dispatch(clearTrayAction());
  persistTray({ items: [], updatedAt: Date.now() });
  console.debug('qct_tray_clear');
};

/**
 * Action creator for SET_SORT (PRD 0.6 / 5.8).
 *
 * @param {string} sort One of `priceAsc` | `priceDesc` | `newest`.
 * @returns {{type: string, sort: string}} SET_SORT action.
 */
export const setSortAction = (sort) => ({ type: SET_SORT, sort });

/**
 * Action creator for SET_DENSITY (PRD 0.6 / 5.9).
 *
 * @param {string} density One of `comfortable` | `compact`.
 * @returns {{type: string, density: string}} SET_DENSITY action.
 */
export const setDensityAction = (density) => ({ type: SET_DENSITY, density });

/**
 * Thunk: set sort preference and persist to `giftfinder:qct:prefs:v1`.
 *
 * Invalid values are ignored (defensive, PRD 4.4).
 *
 * @param {string} sort One of SORT_VALUES.
 * @returns {Function} Redux thunk.
 */
export const setSort = (sort) => (dispatch, getState) => {
  if (!SORT_VALUES.includes(sort)) return;
  dispatch(setSortAction(sort));
  persistPrefs(selectPrefs(getState()));
};

/**
 * Thunk: set density preference and persist to `giftfinder:qct:prefs:v1`.
 *
 * @param {string} density One of DENSITY_VALUES.
 * @returns {Function} Redux thunk.
 */
export const setDensity = (density) => (dispatch, getState) => {
  if (!DENSITY_VALUES.includes(density)) return;
  dispatch(setDensityAction(density));
  persistPrefs(selectPrefs(getState()));
};

/**
 * Write text to the clipboard with a legacy `execCommand` fallback.
 *
 * @param {string} text Text to copy.
 * @returns {Promise<boolean>} Resolves true on success.
 */
function writeClipboard(text) {
  if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).then(
      () => true,
      () => fallbackCopy(text)
    );
  }
  return Promise.resolve(fallbackCopy(text));
}

function fallbackCopy(text) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch (err) {
    return false;
  }
}

/**
 * Thunk: build the comparison memo (PRD 5.7) and copy it to the clipboard.
 *
 * @returns {Function} Redux thunk resolving to {ok, text?}.
 */
export const copyCompareMemo = () => (dispatch, getState) => {
  const state = getState();
  const items = selectTrayItems(state);
  const session = selectSessionSnapshot(state);
  const text = buildMemo(items, session);
  return writeClipboard(text).then((ok) => {
    console.debug('qct_memo_copy', { ok, count: items.length });
    return ok ? { ok: true, text } : { ok: false };
  });
};
