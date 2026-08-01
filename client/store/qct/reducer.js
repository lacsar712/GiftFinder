/**
 * QCT reducer：挂载为 state.qct。
 * 初始态从 localStorage 水合（loadTray/loadSession/loadPrefs 均安全兜底）。
 */
import {
  TRAY_ADD,
  TRAY_REMOVE,
  TRAY_CLEAR,
  TRAY_HYDRATE,
  SESSION_SAVE,
  SESSION_CLEAR,
  PREFS_SET_SORT,
  PREFS_SET_DENSITY,
} from './actions';
import { QCT_MAX_ITEMS, loadTray, loadSession, loadPrefs } from './storage';

const initialState = {
  tray: loadTray(),
  session: loadSession(),
  prefs: loadPrefs(),
};

/**
 * qct reducer。
 * @param {object} state 当前 qct state
 * @param {object} action redux action
 * @returns {object} 新 qct state
 */
export default function qct(state = initialState, action) {
  switch (action.type) {
    case TRAY_ADD: {
      const items = state.tray.items;
      const id = String(action.item.listingId);
      if (items.some((it) => String(it.listingId) === id)) return state;
      if (items.length >= QCT_MAX_ITEMS) return state;
      return {
        ...state,
        tray: { items: [...items, action.item], updatedAt: Date.now() },
      };
    }
    case TRAY_REMOVE: {
      const id = String(action.listingId);
      return {
        ...state,
        tray: {
          items: state.tray.items.filter((it) => String(it.listingId) !== id),
          updatedAt: Date.now(),
        },
      };
    }
    case TRAY_CLEAR:
      return { ...state, tray: { items: [], updatedAt: Date.now() } };
    case TRAY_HYDRATE:
      return {
        ...state,
        tray: {
          items: Array.isArray(action.tray.items) ? action.tray.items : [],
          updatedAt: action.tray.updatedAt || 0,
        },
      };
    case SESSION_SAVE:
      return { ...state, session: action.snapshot };
    case SESSION_CLEAR:
      return { ...state, session: null };
    case PREFS_SET_SORT:
      return { ...state, prefs: { ...state.prefs, sort: action.sort } };
    case PREFS_SET_DENSITY:
      return { ...state, prefs: { ...state.prefs, density: action.density } };
    default:
      return state;
  }
}
