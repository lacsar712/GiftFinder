/**
 * QCT Redux reducer（挂载于 state.qct，PRD 0.5）。
 * 仅负责纯状态迁移；localStorage I/O 在 actions/storage 中处理（PRD 0.9）。
 */
import {
  QCT_TRAY_ADD,
  QCT_TRAY_REMOVE,
  QCT_TRAY_CLEAR,
  QCT_TRAY_HYDRATE,
  QCT_SESSION_SAVE,
  QCT_SESSION_CLEAR,
  QCT_PREFS_SET_SORT,
  QCT_PREFS_SET_DENSITY,
} from "./actions";

const initialState = {
  tray: { items: [], updatedAt: 0 },
  session: null,
  prefs: { sort: "newest", density: "comfortable" },
};

/**
 * QCT reducer。
 * @param {object} state 当前 qct 分支状态。
 * @param {object} action Redux action，type 取自第 0.6 章锁定字面量。
 * @returns {object} 新的 qct 分支状态。
 */
export default function qctReducer(state = initialState, action) {
  switch (action.type) {
    case QCT_TRAY_HYDRATE:
      return { ...state, tray: action.tray };
    case QCT_TRAY_ADD: {
      const items = [...state.tray.items, action.item];
      return { ...state, tray: { items, updatedAt: action.updatedAt } };
    }
    case QCT_TRAY_REMOVE: {
      const items = state.tray.items.filter(
        (it) => String(it.listingId) !== String(action.listingId)
      );
      return { ...state, tray: { items, updatedAt: action.updatedAt } };
    }
    case QCT_TRAY_CLEAR:
      return { ...state, tray: { items: [], updatedAt: action.updatedAt } };
    case QCT_SESSION_SAVE:
      return { ...state, session: action.snapshot };
    case QCT_SESSION_CLEAR:
      return { ...state, session: null };
    case QCT_PREFS_SET_SORT:
      return { ...state, prefs: { ...state.prefs, sort: action.sort } };
    case QCT_PREFS_SET_DENSITY:
      return { ...state, prefs: { ...state.prefs, density: action.density } };
    default:
      return state;
  }
}
