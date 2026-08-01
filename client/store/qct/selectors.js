/**
 * QCT selectors（纯函数派生数据，PRD 0.9）。
 */
import { summarizeTray } from "./format";

/**
 * 读取托盘条目数组。
 * @param {object} state 顶层 Redux state。
 * @returns {Array<object>} TrayItem 数组。
 */
export const selectTrayItems = (state) =>
  (state.qct && state.qct.tray && state.qct.tray.items) || [];

/**
 * 读取托盘数量（供角标使用，PRD 3.1，不得另造平行计数）。
 * @param {object} state 顶层 Redux state。
 * @returns {number} 托盘条目数量。
 */
export const selectTrayCount = (state) => selectTrayItems(state).length;

/**
 * 判断某 listingId 是否已在托盘中（统一 String 比较）。
 * @param {object} state 顶层 Redux state。
 * @param {string|number} listingId 目标商品 listingId。
 * @returns {boolean} 是否已在托盘。
 */
export const selectIsInTray = (state, listingId) =>
  selectTrayItems(state).some(
    (it) => String(it.listingId) === String(listingId)
  );

/**
 * 读取当前会话快照。
 * @param {object} state 顶层 Redux state。
 * @returns {object|null} SessionSnapshot 或 null。
 */
export const selectSession = (state) => (state.qct && state.qct.session) || null;

/**
 * 读取用户偏好（排序/密度）。
 * @param {object} state 顶层 Redux state。
 * @returns {{sort: string, density: string}} PrefsState。
 */
export const selectPrefs = (state) =>
  (state.qct && state.qct.prefs) || { sort: "newest", density: "comfortable" };

/**
 * 按当前排序偏好返回托盘条目的有序副本（PRD 5.8，不改动原数组）。
 * priceAsc=price 升序；priceDesc=price 降序；newest=addedAt 降序。
 * @param {object} state 顶层 Redux state。
 * @returns {Array<object>} 排序后的 TrayItem 数组。
 */
export const selectSortedTrayItems = (state) => {
  const items = [...selectTrayItems(state)];
  const { sort } = selectPrefs(state);
  switch (sort) {
    case "priceAsc":
      return items.sort((a, b) => Number(a.price) - Number(b.price));
    case "priceDesc":
      return items.sort((a, b) => Number(b.price) - Number(a.price));
    case "newest":
    default:
      return items.sort((a, b) => Number(b.addedAt) - Number(a.addedAt));
  }
};

/**
 * 派生本次托盘的洞察摘要（PRD 第 10 章 / 3.3 指标卡）。
 * @param {object} state 顶层 Redux state。
 * @returns {{count: number, avgPrice: number, maxPriceTitle: string, overBudgetCount: number}} 摘要。
 */
export const selectTraySummary = (state) => summarizeTray(selectTrayItems(state));
