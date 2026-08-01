/**
 * QCT 纯函数选择器；角标计数唯一来源为 selectTrayCount。
 */
import { QCT_MAX_ITEMS } from './storage';

/**
 * 读取托盘条目数组。
 * @param {object} state 根 redux state
 * @returns {Array} TrayItem[]
 */
export const selectTrayItems = (state) => state.qct.tray.items;

/**
 * 读取托盘条目数（角标唯一数据源）。
 * @param {object} state 根 redux state
 * @returns {number} state.qct.tray.items.length
 */
export const selectTrayCount = (state) => state.qct.tray.items.length;

/**
 * 判断某 listingId 是否已在托盘（String 归一比较）。
 * @param {object} state 根 redux state
 * @param {string|number} listingId 唯一键
 * @returns {boolean} 已在托盘返回 true
 */
export const selectIsInTray = (state, listingId) =>
  state.qct.tray.items.some((it) => String(it.listingId) === String(listingId));

/**
 * 判断托盘是否已满。
 * @param {object} state 根 redux state
 * @returns {boolean} 满（>=4）返回 true
 */
export const selectTrayFull = (state) =>
  state.qct.tray.items.length >= QCT_MAX_ITEMS;

/**
 * 读取问卷会话快照。
 * @param {object} state 根 redux state
 * @returns {object|null} SessionSnapshot 或 null
 */
export const selectSession = (state) => state.qct.session;

/**
 * 读取用户偏好（排序/密度）。
 * @param {object} state 根 redux state
 * @returns {{sort: string, density: string}} PrefsState
 */
export const selectPrefs = (state) => state.qct.prefs;

/**
 * 按 prefs.sort 排序托盘条目（纯函数，返回新数组，不改原 state）。
 * priceAsc 升序；priceDesc 降序；newest 按 addedAt 降序（默认）。
 * @param {object} state 根 redux state
 * @returns {Array} 排序后的 TrayItem[]
 */
export const selectSortedTrayItems = (state) => {
  const items = [...state.qct.tray.items];
  switch (state.qct.prefs.sort) {
    case 'priceAsc':
      return items.sort((a, b) => a.price - b.price);
    case 'priceDesc':
      return items.sort((a, b) => b.price - a.price);
    case 'newest':
    default:
      return items.sort((a, b) => b.addedAt - a.addedAt);
  }
};

/**
 * 判断条目是否超预算（严格大于，EC-09：price == sourceBudget 不算超）。
 * @param {object} item TrayItem（含 price 与 sourceBudget）
 * @returns {boolean} price > sourceBudget 返回 true
 */
export const isOverBudget = (item) =>
  Number(item.price) > Number(item.sourceBudget);

/**
 * Summarize（第 10 章）：count / avgPrice / maxPriceTitle / overBudgetCount。
 * avgPrice 保留两位小数，空数组为 0；maxPriceTitle 并列最高价取 addedAt 更大者。
 * @param {Array} items TrayItem[]
 * @returns {{count: number, avgPrice: number, maxPriceTitle: string, overBudgetCount: number}} 摘要指标
 */
export const summarizeTray = (items) => {
  const list = Array.isArray(items) ? items : [];
  const count = list.length;
  const sum = list.reduce((acc, it) => acc + Number(it.price), 0);
  const avgPrice = count === 0 ? 0 : Math.round((sum / count) * 100) / 100;
  let maxPriceTitle = '';
  let maxPrice = -Infinity;
  let maxAddedAt = -Infinity;
  for (const it of list) {
    const price = Number(it.price);
    const addedAt = Number(it.addedAt) || 0;
    if (price > maxPrice || (price === maxPrice && addedAt > maxAddedAt)) {
      maxPrice = price;
      maxAddedAt = addedAt;
      maxPriceTitle = it.title;
    }
  }
  const overBudgetCount = list.filter(isOverBudget).length;
  return { count, avgPrice, maxPriceTitle, overBudgetCount };
};

/**
 * 读取托盘摘要指标（selectTrayItems + summarizeTray）。
 * @param {object} state 根 redux state
 * @returns {{count: number, avgPrice: number, maxPriceTitle: string, overBudgetCount: number}} 摘要指标
 */
export const selectTraySummary = (state) => summarizeTray(state.qct.tray.items);
