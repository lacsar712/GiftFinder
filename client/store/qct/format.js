/**
 * QCT pure formatting / computation helpers.
 *
 * These helpers never touch Redux or localStorage; they are safe to unit-test
 * in isolation (PRD 0.7 / 5.4 / 5.7 / 附录 G.5).
 */

import { QCT_MEMO_HEADER } from './storage';

/**
 * Format a numeric price as `$x.xx` (PRD 0.7).
 *
 * @param {number} price Numeric price value.
 * @returns {string} Formatted price, e.g. `$12.50`.
 */
export function formatPrice(price) {
  const num = Number(price);
  if (!Number.isFinite(num)) return '$0.00';
  return `$${num.toFixed(2)}`;
}

/**
 * Compute the positive over-budget delta for a tray item.
 *
 * Strictly greater than per 附录 F EC-09 (equal is not over budget).
 *
 * @param {number} price Item price.
 * @param {number} budget Source budget snapshot.
 * @returns {number} Difference when over budget, otherwise 0.
 */
export function overBudgetDelta(price, budget) {
  const p = Number(price);
  const b = Number(budget);
  if (!Number.isFinite(p) || !Number.isFinite(b)) return 0;
  return p > b ? p - b : 0;
}

/**
 * Build the plain-text comparison memo (PRD 5.7).
 *
 * @param {Array<{title: string, price: number}>} items Tray items.
 * @param {{budget: number}|null} session Session snapshot, may be null.
 * @returns {string} Multi-line memo text.
 */
export function buildMemo(items, session) {
  const budget = session && Number.isFinite(Number(session.budget))
    ? `$${Number(session.budget).toFixed(2)}`
    : 'N/A';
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
 * Summarise tray items for the insight page (PRD 附录 A / G.5).
 *
 * @param {Array<{price: number, sourceBudget: number, title: string, addedAt: number}>} items Tray items.
 * @returns {{count: number, avgPrice: number, maxPriceTitle: string|null, overBudgetCount: number}} Summary.
 */
export function summarize(items) {
  const count = items.length;
  if (count === 0) {
    return { count: 0, avgPrice: 0, maxPriceTitle: null, overBudgetCount: 0 };
  }
  const sum = items.reduce((acc, it) => acc + Number(it.price), 0);
  const avgPrice = Math.round((sum / count) * 100) / 100;
  const max = items.reduce((acc, it) => {
    if (!acc || Number(it.price) > Number(acc.price)) return it;
    if (Number(it.price) === Number(acc.price) && Number(it.addedAt) > Number(acc.addedAt)) return it;
    return acc;
  }, null);
  const overBudgetCount = items.filter(
    (it) => Number(it.price) > Number(it.sourceBudget)
  ).length;
  return {
    count,
    avgPrice,
    maxPriceTitle: max ? max.title : null,
    overBudgetCount,
  };
}
