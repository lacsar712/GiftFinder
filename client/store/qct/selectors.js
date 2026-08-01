/**
 * QCT Redux selectors.
 *
 * All components read tray / session / prefs data through these selectors so
 * that the internal state shape can evolve without touching every consumer.
 */

import { sortItems, summarize } from './format';

/**
 * Return the whole qct state slice.
 *
 * @param {object} state - Root Redux state.
 * @returns {object} qct state.
 */
export const selectQct = (state) => state.qct;

/**
 * Return the tray state `{ items, updatedAt }`.
 *
 * @param {object} state - Root Redux state.
 * @returns {{ items: Array, updatedAt: number }} Tray state.
 */
export const selectTray = (state) => state.qct.tray;

/**
 * Return the array of items currently in the tray (unsorted / insertion order).
 *
 * @param {object} state - Root Redux state.
 * @returns {Array} Tray items.
 */
export const selectTrayItems = (state) => state.qct.tray.items;

/**
 * Return the number of items in the tray.
 *
 * The Navbar / Result-page badge MUST read this value (PRD 3.1 / QA).
 *
 * @param {object} state - Root Redux state.
 * @returns {number} Item count.
 */
export const selectTrayCount = (state) => state.qct.tray.items.length;

/**
 * Check whether a given listingId is already in the tray.
 *
 * @param {object} state - Root Redux state.
 * @param {string|number} listingId - Listing id to look up.
 * @returns {boolean} `true` when present.
 */
export const selectIsInTray = (state, listingId) => {
  const id = String(listingId);
  return state.qct.tray.items.some((i) => String(i.listingId) === id);
};

/**
 * Return the persisted questionnaire session snapshot (or null).
 *
 * @param {object} state - Root Redux state.
 * @returns {object|null} Session snapshot.
 */
export const selectSession = (state) => state.qct.session;

/**
 * Return the last visible error code (QCT_E001 / E002 / E006) or null.
 *
 * @param {object} state - Root Redux state.
 * @returns {string|null} Error code.
 */
export const selectQctError = (state) => state.qct.error;

/**
 * Return the prefs state `{ sort, density }`.
 *
 * @param {object} state - Root Redux state.
 * @returns {{ sort: string, density: string }} Prefs.
 */
export const selectPrefs = (state) => state.qct.prefs;

/**
 * Return the current sort key.
 *
 * @param {object} state - Root Redux state.
 * @returns {string} One of `priceAsc|priceDesc|newest`.
 */
export const selectSort = (state) => state.qct.prefs.sort;

/**
 * Return the current density key.
 *
 * @param {object} state - Root Redux state.
 * @returns {string} One of `comfortable|compact`.
 */
export const selectDensity = (state) => state.qct.prefs.density;

/**
 * Return tray items sorted according to the current sort preference.
 *
 * The sorting itself is delegated to the pure `sortItems` helper so this
 * selector contains no comparison logic (PRD 0.9).
 *
 * @param {object} state - Root Redux state.
 * @returns {Array} A new sorted array of tray items.
 */
export const selectSortedItems = (state) => {
  const { items } = state.qct.tray;
  const { sort } = state.qct.prefs;
  return sortItems(items, sort);
};

/**
 * Determine whether a single item is strictly over its source budget.
 *
 * Per PRD EC-09 the comparison is strictly greater-than: price equal to the
 * budget does NOT count as over-budget.
 *
 * @param {object} item - A TrayItem.
 * @returns {boolean} `true` when price > sourceBudget.
 */
export const selectIsItemOverBudget = (item) => {
  const price = Number(item.price);
  const budget = Number(item.sourceBudget);
  if (!Number.isFinite(price) || !Number.isFinite(budget)) return false;
  return price > budget;
};

/* ------------------------------------------------------------------ */
/* Insight (M4)                                                        */
/* ------------------------------------------------------------------ */

/**
 * Compute the insight summary `{ count, avgPrice, maxPriceTitle,
 * overBudgetCount }` for the current tray.
 *
 * Delegates entirely to the pure `summarize` helper so the selector contains
 * no calculation logic (PRD 0.9 / 第 10 章).
 *
 * @param {object} state - Root Redux state.
 * @returns {{ count: number, avgPrice: number, maxPriceTitle: string, overBudgetCount: number }}
 */
export const selectSummary = (state) => summarize(state.qct.tray.items);

/**
 * Return `true` when a session snapshot exists.
 *
 * @param {object} state - Root Redux state.
 * @returns {boolean}
 */
export const selectHasSession = (state) => !!state.qct.session;

/**
 * Normalize a session field (person/category) that may be a string, an array,
 * or empty into a human-readable string.
 *
 * @param {*} value - Raw session value.
 * @returns {string} Display text.
 */
export const formatSessionList = (value) => {
  if (Array.isArray(value)) {
    return value.length > 0 ? value.join(', ') : '未指定';
  }
  if (typeof value === 'string' && value.trim() !== '') return value;
  return '未指定';
};
