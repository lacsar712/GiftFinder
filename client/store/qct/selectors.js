/**
 * QCT selectors and pure state-derivation helpers (PRD 0.9, 4.1, 4.3).
 *
 * UI components must read tray/session through these selectors rather than
 * reaching into state shape directly.
 */

import { summarize } from './format';

/**
 * Return the qct slice (defensive against missing state).
 *
 * @param {object} state Full Redux state.
 * @returns {object} qct slice.
 */
export const selectQct = (state) => (state && state.qct) || {};

/**
 * Return the tray sub-state.
 *
 * @param {object} state Full Redux state.
 * @returns {{items: Array, updatedAt: number}} Tray state.
 */
export const selectTray = (state) =>
  selectQct(state).tray || { items: [], updatedAt: 0 };

/**
 * Return all items currently in the tray.
 *
 * @param {object} state Full Redux state.
 * @returns {Array<object>} Tray items.
 */
export const selectTrayItems = (state) => selectTray(state).items || [];

/**
 * Return the count of items in the tray; drives the badge (PRD 3.1).
 *
 * @param {object} state Full Redux state.
 * @returns {number} Item count.
 */
export const selectTrayCount = (state) => selectTrayItems(state).length;

/**
 * Check whether a given listingId is already in the tray.
 *
 * @param {object} state Full Redux state.
 * @param {string|number} listingId Listing id to test.
 * @returns {boolean} true when present.
 */
export const selectIsInTray = (state, listingId) =>
  selectTrayItems(state).some((it) => String(it.listingId) === String(listingId));

/**
 * Return the saved questionnaire session snapshot.
 *
 * @param {object} state Full Redux state.
 * @returns {object|null} Session snapshot or null.
 */
export const selectSessionSnapshot = (state) => selectQct(state).session || null;

/**
 * Return the prefs sub-state (M2, default newest/comfortable).
 *
 * @param {object} state Full Redux state.
 * @returns {{sort: string, density: string}} Prefs.
 */
export const selectPrefs = (state) =>
  selectQct(state).prefs || { sort: 'newest', density: 'comfortable' };

/**
 * Return the current sort preference.
 *
 * @param {object} state Full Redux state.
 * @returns {'priceAsc'|'priceDesc'|'newest'} Sort key.
 */
export const selectSort = (state) => selectPrefs(state).sort || 'newest';

/**
 * Return the current density preference.
 *
 * @param {object} state Full Redux state.
 * @returns {'comfortable'|'compact'} Density key.
 */
export const selectDensity = (state) =>
  selectPrefs(state).density || 'comfortable';

/**
 * Return a sorted copy of tray items according to the active sort pref
 * (PRD 5.8: priceAsc / priceDesc / newest = addedAt desc).
 *
 * @param {object} state Full Redux state.
 * @returns {Array<object>} Sorted tray items.
 */
export const selectSortedTrayItems = (state) => {
  const items = selectTrayItems(state).slice();
  const sort = selectSort(state);
  switch (sort) {
    case 'priceAsc':
      return items.sort((a, b) => Number(a.price) - Number(b.price));
    case 'priceDesc':
      return items.sort((a, b) => Number(b.price) - Number(a.price));
    case 'newest':
    default:
      return items.sort(
        (a, b) => Number(b.addedAt || 0) - Number(a.addedAt || 0)
      );
  }
};

/**
 * Determine whether a tray item is over its source budget (strictly greater).
 *
 * @param {object} item Tray item.
 * @returns {boolean} True when over budget.
 */
export const isOverBudget = (item) =>
  Number(item.price) > Number(item.sourceBudget);

/**
 * Return the insight summary for the current tray items (PRD 第 10 章 / G.5).
 *
 * Computation is delegated to the pure `summarize` helper; this selector keeps
 * UI components free of business math (PRD 0.9).
 *
 * @param {object} state Full Redux state.
 * @returns {{count: number, avgPrice: number, maxPriceTitle: string|null, overBudgetCount: number}} Summary.
 */
export const selectTraySummary = (state) => summarize(selectTrayItems(state));

/**
 * Build a session snapshot from current questionnaire state (PRD 4.3).
 *
 * @param {{budget: number, person: *, category: *}} questions Questionnaire state.
 * @param {string} resultPath Current result path (location.pathname).
 * @returns {{budget: number, person: *, category: *, savedAt: number, resultPath: string}} Snapshot.
 */
export function buildSessionSnapshot(questions, resultPath) {
  const q = questions || {};
  return {
    budget: Number(q.budget) || 0,
    person: q.person,
    category: q.category,
    savedAt: Date.now(),
    resultPath: typeof resultPath === 'string' ? resultPath : '/questions/result',
  };
}
