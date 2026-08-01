/**
 * QCT reducer (tray + session + prefs).
 *
 * Action type strings are imported from actions.js so there is a single source
 * of truth and all 8 literal strings required by QA-10 are present in code.
 */

import {
  ADD,
  REMOVE,
  CLEAR,
  HYDRATE,
  SESSION_SAVE,
  SESSION_CLEAR,
  SET_SORT,
  SET_DENSITY,
} from './actions';
import { loadTray, loadSession, loadPrefs } from './storage';

const EMPTY_TRAY = { items: [], updatedAt: 0 };
const DEFAULT_PREFS = { sort: 'newest', density: 'comfortable' };

function readInitialTray() {
  const persisted = loadTray();
  if (persisted && Array.isArray(persisted.items)) {
    return {
      items: persisted.items,
      updatedAt: Number(persisted.updatedAt) || 0,
    };
  }
  if (persisted && Array.isArray(persisted)) {
    // Tolerate legacy shape where the array was stored directly.
    return { items: persisted, updatedAt: 0 };
  }
  return { ...EMPTY_TRAY };
}

function readInitialSession() {
  const persisted = loadSession();
  return persisted && typeof persisted === 'object' ? persisted : null;
}

function readInitialPrefs() {
  const persisted = loadPrefs();
  if (persisted && typeof persisted === 'object') {
    return { ...DEFAULT_PREFS, ...persisted };
  }
  return { ...DEFAULT_PREFS };
}

const initialState = {
  tray: readInitialTray(),
  session: readInitialSession(),
  prefs: readInitialPrefs(),
};

/**
 * QCT root reducer.
 *
 * @param {object} state Current qct slice.
 * @param {object} action Dispatched action.
 * @returns {object} Next qct slice.
 */
export default function qctReducer(state = initialState, action) {
  switch (action.type) {
    case HYDRATE: {
      const t = action.tray;
      if (t && Array.isArray(t.items)) {
        return {
          ...state,
          tray: { items: t.items, updatedAt: Number(t.updatedAt) || Date.now() },
        };
      }
      if (Array.isArray(t)) {
        return { ...state, tray: { items: t, updatedAt: Date.now() } };
      }
      return { ...state, tray: { ...EMPTY_TRAY } };
    }
    case ADD: {
      const items = Array.isArray(state.tray.items) ? state.tray.items : [];
      if (items.some((it) => String(it.listingId) === String(action.item.listingId))) {
        return state;
      }
      return {
        ...state,
        tray: {
          items: [...items, action.item],
          updatedAt: Date.now(),
        },
      };
    }
    case REMOVE: {
      const items = (state.tray.items || []).filter(
        (it) => String(it.listingId) !== String(action.listingId)
      );
      return {
        ...state,
        tray: { items, updatedAt: Date.now() },
      };
    }
    case CLEAR:
      return {
        ...state,
        tray: { items: [], updatedAt: Date.now() },
      };
    case SESSION_SAVE:
      return { ...state, session: action.session };
    case SESSION_CLEAR:
      return { ...state, session: null };
    case SET_SORT:
      return { ...state, prefs: { ...state.prefs, sort: action.sort } };
    case SET_DENSITY:
      return { ...state, prefs: { ...state.prefs, density: action.density } };
    default:
      return state;
  }
}
