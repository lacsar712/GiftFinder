/**
 * QCT Redux reducer.
 *
 * State shape:
 * ```
 * {
 *   tray: { items: TrayItem[], updatedAt: number },
 *   session: SessionSnapshot | null,
 *   prefs: { sort: 'priceAsc'|'priceDesc'|'newest', density: 'comfortable'|'compact' },
 *   error: string | null   // last visible error code (QCT_E001 / E002 / E006)
 * }
 * ```
 */

import {
  ADD_ITEM,
  REMOVE_ITEM,
  CLEAR_ITEMS,
  HYDRATE_TRAY,
  SAVE_SESSION,
  CLEAR_SESSION,
  SET_SORT,
  SET_DENSITY,
} from './actions';

const initialState = {
  tray: { items: [], updatedAt: 0 },
  session: null,
  prefs: { sort: 'newest', density: 'comfortable' },
  error: null,
};

/**
 * QCT root reducer.
 *
 * @param {object} state - Current qct state.
 * @param {object} action - Dispatched action.
 * @returns {object} Next state.
 */
export default function qctReducer(state = initialState, action) {
  switch (action.type) {
    case ADD_ITEM:
      return {
        ...state,
        tray: {
          items: [...state.tray.items, action.item],
          updatedAt: Date.now(),
        },
        error: null,
      };

    case REMOVE_ITEM:
      return {
        ...state,
        tray: {
          items: state.tray.items.filter(
            (i) => String(i.listingId) !== String(action.listingId)
          ),
          updatedAt: Date.now(),
        },
        error: null,
      };

    case CLEAR_ITEMS:
      return {
        ...state,
        tray: { items: [], updatedAt: Date.now() },
        error: null,
      };

    case HYDRATE_TRAY:
      return {
        ...state,
        tray: action.tray || { items: [], updatedAt: 0 },
      };

    case SAVE_SESSION:
      return {
        ...state,
        session: action.snapshot,
      };

    case CLEAR_SESSION:
      return {
        ...state,
        session: null,
      };

    case SET_SORT:
      return {
        ...state,
        prefs: { ...state.prefs, sort: action.sort },
      };

    case SET_DENSITY:
      return {
        ...state,
        prefs: { ...state.prefs, density: action.density },
      };

    default:
      return state;
  }
}
