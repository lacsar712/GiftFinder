/**
 * QCT pure formatting & calculation helpers.
 *
 * Every function here is side-effect free so it can be unit-tested and reused
 * by both the result page and the compare page.
 */

import { QCT_MEMO_HEADER } from './storage';

/**
 * Format a numeric price as a US-dollar string with exactly two decimals.
 *
 * Rule (PRD 0.7): always `$x.xx`, never bare numbers or single-decimal.
 *
 * @param {number} price - The numeric price.
 * @returns {string} Formatted price, e.g. `$12.50`.
 */
export function formatPrice(price) {
  const num = Number(price);
  if (!Number.isFinite(num)) return '$0.00';
  return `$${num.toFixed(2)}`;
}

/**
 * Calculate the amount by which a price exceeds the given budget.
 *
 * Per PRD EC-09 the comparison is strictly greater-than; when the price is
 * equal to or below the budget this returns 0.
 *
 * @param {number} price - The item price.
 * @param {number} budget - The source budget.
 * @returns {number} The over-budget amount (0 when within budget).
 */
export function overBudgetAmount(price, budget) {
  const p = Number(price);
  const b = Number(budget);
  if (!Number.isFinite(p) || !Number.isFinite(b)) return 0;
  return p > b ? p - b : 0;
}

/**
 * Build the plain-text comparison memo per PRD 5.7.
 *
 * @param {Array} items - Tray items (must each have title & price).
 * @param {object|null} session - The session snapshot (for budget).
 * @returns {string} The memo text.
 */
export function buildMemo(items, session) {
  const budget = session && typeof session.budget === 'number'
    ? formatPrice(session.budget)
    : '$0.00';
  const lines = [
    QCT_MEMO_HEADER,
    `预算：${budget}`,
    `条目数：${items.length}`,
  ];
  items.forEach((item, idx) => {
    lines.push(`${idx + 1}. ${item.title} — ${formatPrice(item.price)}`);
  });
  lines.push(`生成时间：${new Date().toISOString()}`);
  lines.push('---------------------------');
  return lines.join('\n');
}

/**
 * Return a new sorted array of tray items according to the given sort key.
 *
 * Sort rules (PRD 5.8):
 * - `priceAsc`  : price ascending (low → high)
 * - `priceDesc` : price descending (high → low)
 * - `newest`    : addedAt descending (most recently added first)
 *
 * The input array is never mutated.
 *
 * @param {Array} items - Tray items.
 * @param {string} sort - One of `priceAsc|priceDesc|newest`.
 * @returns {Array} A new sorted array.
 */
export function sortItems(items, sort) {
  const copy = Array.isArray(items) ? items.slice() : [];
  switch (sort) {
    case 'priceAsc':
      return copy.sort((a, b) => Number(a.price) - Number(b.price));
    case 'priceDesc':
      return copy.sort((a, b) => Number(b.price) - Number(a.price));
    case 'newest':
    default:
      return copy.sort((a, b) => Number(b.addedAt) - Number(a.addedAt));
  }
}

/**
 * Compute the insight summary for a set of tray items.
 *
 * Rules per PRD 第 10 章 / 附录 G.5:
 * - `count`          = items.length
 * - `avgPrice`       = count === 0 ? 0 : round(sum(price)/count, 2)
 * - `maxPriceTitle`  = title of the item with the highest price; ties are
 *                       broken by the larger `addedAt` (most recently added).
 * - `overBudgetCount`= number of items where `price > sourceBudget` (strict).
 *
 * Empty input returns safe zero/empty values so the UI never renders NaN
 * (M4 requirement: 数量为 0 时指标卡显示 0 / $0.00，不白屏).
 *
 * @param {Array} items - Tray items.
 * @returns {{ count: number, avgPrice: number, maxPriceTitle: string, overBudgetCount: number }}
 */
export function summarize(items) {
  const list = Array.isArray(items) ? items : [];
  const count = list.length;

  if (count === 0) {
    return { count: 0, avgPrice: 0, maxPriceTitle: '', overBudgetCount: 0 };
  }

  let sum = 0;
  let max = null;
  let overBudgetCount = 0;

  for (const item of list) {
    const price = Number(item.price);
    if (Number.isFinite(price)) {
      sum += price;
      if (
        max === null ||
        price > max.price ||
        (price === max.price && Number(item.addedAt) > Number(max.addedAt))
      ) {
        max = { price, title: item.title, addedAt: item.addedAt };
      }
    }
    if (price > Number(item.sourceBudget)) {
      overBudgetCount += 1;
    }
  }

  const avgPrice = Math.round((sum / count) * 100) / 100;

  return {
    count,
    avgPrice,
    maxPriceTitle: max ? max.title : '',
    overBudgetCount,
  };
}
