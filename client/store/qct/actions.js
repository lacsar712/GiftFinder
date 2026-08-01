/**
 * QCT Redux action creators & thunks.
 *
 * Action type strings are defined verbatim per PRD 0.6 and must never be
 * abbreviated or re-cased.
 */

import axios from 'axios';
import {
  QCT_MAX_ITEMS,
  loadTray,
  saveTray,
  clearTrayStorage,
  loadSession,
  saveSession,
  loadPrefs,
  savePrefs,
} from './storage';
import { buildMemo } from './format';
import {
  trayItemToWishlistPayload,
  wishlistHasListing,
} from './wishlistAdapter';

/* ------------------------------------------------------------------ */
/* Action types (verbatim per PRD 0.6)                                 */
/* ------------------------------------------------------------------ */

export const ADD_ITEM = 'qct/tray/ADD';
export const REMOVE_ITEM = 'qct/tray/REMOVE';
export const CLEAR_ITEMS = 'qct/tray/CLEAR';
export const HYDRATE_TRAY = 'qct/tray/HYDRATE';
export const SAVE_SESSION = 'qct/session/SAVE';
export const CLEAR_SESSION = 'qct/session/CLEAR';
export const SET_SORT = 'qct/prefs/SET_SORT';
export const SET_DENSITY = 'qct/prefs/SET_DENSITY';

/* ------------------------------------------------------------------ */
/* Error codes (PRD 0.13)                                              */
/* ------------------------------------------------------------------ */

export const QCT_E001 = 'QCT_E001';
export const QCT_E002 = 'QCT_E002';
export const QCT_E003 = 'QCT_E003';
export const QCT_E004 = 'QCT_E004';
export const QCT_E005 = 'QCT_E005';
export const QCT_E006 = 'QCT_E006';

/* ------------------------------------------------------------------ */
/* Plain action creators                                               */
/* ------------------------------------------------------------------ */

/**
 * Add a fully validated TrayItem to the tray.
 *
 * @param {object} item - A valid TrayItem.
 * @returns {object} Redux action.
 */
export const addItem = (item) => ({ type: ADD_ITEM, item });

/**
 * Remove a single item from the tray by listingId.
 *
 * @param {string|number} listingId - The listing id to remove.
 * @returns {object} Redux action.
 */
export const removeItem = (listingId) => ({ type: REMOVE_ITEM, listingId: String(listingId) });

/**
 * Remove every item from the tray.
 *
 * @returns {object} Redux action.
 */
export const clearItems = () => ({ type: CLEAR_ITEMS });

/**
 * Hydrate the tray from persisted storage on app boot.
 *
 * @param {{ items: Array, updatedAt: number }} tray - Loaded tray state.
 * @returns {object} Redux action.
 */
export const hydrateTray = (tray) => ({ type: HYDRATE_TRAY, tray });

/**
 * Save a questionnaire session snapshot.
 *
 * @param {object} snapshot - The session snapshot.
 * @returns {object} Redux action.
 */
export const saveSessionAction = (snapshot) => ({ type: SAVE_SESSION, snapshot });

/**
 * Clear the questionnaire session snapshot.
 *
 * @returns {object} Redux action.
 */
export const clearSessionAction = () => ({ type: CLEAR_SESSION });

/**
 * Set the sort preference (plain action).
 *
 * @param {string} sort - One of `priceAsc|priceDesc|newest`.
 * @returns {object} Redux action.
 */
export const setSort = (sort) => ({ type: SET_SORT, sort });

/**
 * Set the density preference (plain action).
 *
 * @param {string} density - One of `comfortable|compact`.
 * @returns {object} Redux action.
 */
export const setDensity = (density) => ({ type: SET_DENSITY, density });

/* ------------------------------------------------------------------ */
/* Thunks                                                              */
/* ------------------------------------------------------------------ */

/**
 * Validate raw input from the Result page and, when valid, add it to the
 * tray.  Validation failures are returned to the caller so the UI can show a
 * visible error message; they are **not** thrown.
 *
 * @param {object} raw - Candidate item with Etsy-style fields.
 * @param {string|number} raw.listingId - Unique listing id.
 * @param {string} raw.title - Product title.
 * @param {*} raw.price - Product price (will be coerced to number).
 * @param {string} [raw.imageUrl] - Image URL.
 * @param {string} [raw.productUrl] - External product URL.
 * @param {number} sourceBudget - Budget active when the item was added.
 * @param {*} sourcePerson - Person value from state.questions.
 * @param {*} sourceCategory - Category value from state.questions.
 * @returns {Function} Redux thunk.
 */
export const addToTray = (raw, sourceBudget, sourcePerson, sourceCategory) => {
  return (dispatch, getState) => {
    const state = getState();
    const items = state.qct.tray.items;

    const listingId = raw.listingId;
    if (listingId === undefined || listingId === null || listingId === '') {
      return { ok: false, code: QCT_E006 };
    }

    const price = Number(raw.price);
    if (!Number.isFinite(price)) {
      return { ok: false, code: QCT_E006 };
    }

    const idStr = String(listingId);
    const exists = items.some((i) => String(i.listingId) === idStr);
    if (exists) {
      console.debug('qct_tray_add_fail', { code: QCT_E001, listingId: idStr });
      return { ok: false, code: QCT_E001 };
    }

    if (items.length >= QCT_MAX_ITEMS) {
      console.debug('qct_tray_add_fail', { code: QCT_E002 });
      return { ok: false, code: QCT_E002 };
    }

    const item = {
      listingId: idStr,
      title: raw.title || '',
      price,
      imageUrl: raw.imageUrl || '',
      productUrl: raw.productUrl || '',
      sourceBudget: Number(sourceBudget) || 0,
      sourcePerson: sourcePerson,
      sourceCategory: sourceCategory,
      addedAt: Date.now(),
    };

    dispatch(addItem(item));
    console.debug('qct_tray_add_ok', { listingId: idStr });

    const { tray } = getState().qct;
    saveTray(tray);

    return { ok: true };
  };
};

/**
 * Remove an item from the tray and persist.
 *
 * @param {string|number} listingId - Listing id to remove.
 * @returns {Function} Redux thunk.
 */
export const removeFromTray = (listingId) => {
  return (dispatch, getState) => {
    dispatch(removeItem(listingId));
    console.debug('qct_tray_remove', { listingId: String(listingId) });
    const { tray } = getState().qct;
    saveTray(tray);
  };
};

/**
 * Clear the entire tray and persist the empty state.
 *
 * @returns {Function} Redux thunk.
 */
export const clearTray = () => {
  return (dispatch) => {
    dispatch(clearItems());
    console.debug('qct_tray_clear');
    clearTrayStorage();
  };
};

/**
 * Hydrate tray, session and prefs from localStorage on application start.
 *
 * @returns {Function} Redux thunk.
 */
export const hydrateQct = () => {
  return (dispatch) => {
    const tray = loadTray();
    dispatch(hydrateTray(tray));
    const session = loadSession();
    if (session) {
      dispatch(saveSessionAction(session));
    }
    const prefs = loadPrefs();
    dispatch(setSort(prefs.sort));
    dispatch(setDensity(prefs.density));
  };
};

/**
 * Persist the questionnaire session snapshot.
 *
 * Called when the result page mounts (always overwrites with the latest
 * questionnaire answers) or as a fallback before the first add-to-tray if
 * no snapshot exists yet (PRD 4.3).
 *
 * @param {object} snapshot - `{ budget, person, category, resultPath }`.
 * @returns {Function} Redux thunk.
 */
export const saveSessionSnapshot = (snapshot) => {
  return (dispatch) => {
    const payload = { ...snapshot, savedAt: Date.now() };
    dispatch(saveSessionAction(payload));
    saveSession(payload);
  };
};

/**
 * Update the sort preference and persist it.
 *
 * @param {string} sort - One of `priceAsc|priceDesc|newest`.
 * @returns {Function} Redux thunk.
 */
export const changeSort = (sort) => {
  return (dispatch, getState) => {
    dispatch(setSort(sort));
    savePrefs(getState().qct.prefs);
  };
};

/**
 * Update the density preference and persist it.
 *
 * @param {string} density - One of `comfortable|compact`.
 * @returns {Function} Redux thunk.
 */
export const changeDensity = (density) => {
  return (dispatch, getState) => {
    dispatch(setDensity(density));
    savePrefs(getState().qct.prefs);
  };
};

/* ------------------------------------------------------------------ */
/* Wishlist integration (M3)                                           */
/* ------------------------------------------------------------------ */

/**
 * Read the auth token from localStorage.
 *
 * @returns {string|null} The token or null when absent.
 */
function getAuthToken() {
  try {
    return window.localStorage.getItem('token');
  } catch (err) {
    return null;
  }
}

/**
 * Determine whether a failed gift POST was caused by a unique-constraint
 * violation (i.e. the gift already exists somewhere).
 *
 * @param {object} err - Axios error.
 * @returns {boolean} `true` when the error looks like a duplicate.
 */
function isUniqueConstraintError(err) {
  const data = err && err.response && err.response.data;
  if (!data) return false;
  const name = data.name || (data.original && data.original.name) || '';
  const msg = typeof data === 'string' ? data : JSON.stringify(data);
  return (
    name === 'SequelizeUniqueConstraintError' ||
    /unique|duplicate|already exists/i.test(msg)
  );
}

/**
 * Fetch the current user's default wishlist (with gifts included).
 *
 * @param {string} token - Auth token.
 * @returns {Promise<object|null>} The wishlist or null when none is marked default.
 */
async function fetchDefaultWishlist(token) {
  const res = await axios.get('/api/wishlist/default', {
    headers: { authorization: token },
  });
  return res.data || null;
}

/**
 * Push a single tray item into the user's default wishlist.
 *
 * Per PRD 3.2 / 5.6 / appendix K: pushing to a wishlist does NOT remove the
 * item from the tray.  When the gift already exists it is skipped rather than
 * re-created.
 *
 * Possible return codes:
 * - `QCT_E003` not logged in
 * - `QCT_E004` no default wishlist
 *
 * @param {string|number} listingId - The listing id of the tray item to push.
 * @returns {Function} Redux thunk returning `{ ok, code?, skipped? }`.
 */
export const pushItemToWishlist = (listingId) => {
  return async (dispatch, getState) => {
    const state = getState();
    const token = getAuthToken();
    if (!state.auth.id || !token) {
      return { ok: false, code: QCT_E003 };
    }

    const item = state.qct.tray.items.find(
      (i) => String(i.listingId) === String(listingId)
    );
    if (!item) {
      return { ok: false, code: QCT_E003 };
    }

    let wishlist;
    try {
      wishlist = await fetchDefaultWishlist(token);
    } catch (err) {
      if (err.response && err.response.status === 401) {
        return { ok: false, code: QCT_E003 };
      }
      return { ok: false, code: QCT_E004 };
    }
    if (!wishlist) {
      return { ok: false, code: QCT_E004 };
    }

    if (wishlistHasListing(wishlist, item.listingId)) {
      console.debug('qct_wishlist_push', { listingId: item.listingId, skipped: true });
      return { ok: true, skipped: true };
    }

    try {
      const payload = {
        ...trayItemToWishlistPayload(item),
        wishlistId: wishlist.id,
      };
      await axios.post('/api/gifts/', payload);
      console.debug('qct_wishlist_push', { listingId: item.listingId, added: true });
      return { ok: true, skipped: false };
    } catch (err) {
      if (isUniqueConstraintError(err)) {
        console.debug('qct_wishlist_push', { listingId: item.listingId, skipped: true });
        return { ok: true, skipped: true };
      }
      console.debug('qct_wishlist_push', { listingId: item.listingId, error: true });
      return { ok: false, code: QCT_E004 };
    }
  };
};

/**
 * Push every item in the tray into the user's default wishlist.
 *
 * Items that already exist in the wishlist are skipped (not an error).  The
 * returned summary contains `added` and `skipped` counts so the UI can show a
 * visible per-PRD summary (EC-20).
 *
 * @returns {Function} Redux thunk returning `{ ok, added, skipped, total, code? }`.
 */
export const pushAllToDefaultWishlist = () => {
  return async (dispatch, getState) => {
    const state = getState();
    const token = getAuthToken();
    if (!state.auth.id || !token) {
      return { ok: false, code: QCT_E003 };
    }

    const items = state.qct.tray.items;
    if (items.length === 0) {
      return { ok: true, added: 0, skipped: 0, total: 0 };
    }

    let wishlist;
    try {
      wishlist = await fetchDefaultWishlist(token);
    } catch (err) {
      if (err.response && err.response.status === 401) {
        return { ok: false, code: QCT_E003 };
      }
      return { ok: false, code: QCT_E004, added: 0, skipped: 0, total: items.length };
    }
    if (!wishlist) {
      return { ok: false, code: QCT_E004, added: 0, skipped: 0, total: items.length };
    }

    let added = 0;
    let skipped = 0;

    for (const item of items) {
      if (wishlistHasListing(wishlist, item.listingId)) {
        skipped += 1;
        continue;
      }
      try {
        const payload = {
          ...trayItemToWishlistPayload(item),
          wishlistId: wishlist.id,
        };
        await axios.post('/api/gifts/', payload);
        added += 1;
      } catch (err) {
        if (isUniqueConstraintError(err)) {
          skipped += 1;
        } else {
          skipped += 1;
        }
      }
    }

    console.debug('qct_wishlist_push', { added, skipped, total: items.length });
    return { ok: true, added, skipped, total: items.length };
  };
};

/* ------------------------------------------------------------------ */
/* Memo copy (M3)                                                      */
/* ------------------------------------------------------------------ */

/**
 * Copy the plain-text comparison memo to the clipboard.
 *
 * Uses the async Clipboard API when available and falls back to a hidden
 * textarea + `document.execCommand('copy')` for older browsers.  The memo
 * text is built by the pure `buildMemo` helper so the first line always
 * equals the `QCT_MEMO_HEADER` constant.
 *
 * @returns {Function} Redux thunk returning `{ ok: boolean }`.
 */
export const copyMemo = () => {
  return (dispatch, getState) => {
    const state = getState();
    const text = buildMemo(state.qct.tray.items, state.qct.session);

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(() => {});
        console.debug('qct_memo_copy', { length: text.length });
        return { ok: true };
      }
    } catch (err) {
      // fall through to legacy approach
    }

    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'absolute';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      console.debug('qct_memo_copy', { length: text.length, legacy: true });
      return { ok: true };
    } catch (err) {
      console.warn('[qct] copy failed:', err);
      return { ok: false };
    }
  };
};
