/**
 * QCT 纯函数格式化模块（金额、超预算差额、备忘文本）。
 * 无副作用、不依赖 React/Redux（PRD 0.9 逻辑分文件）。
 */

/** 复制对比备忘的首行固定表头（PRD 5.7 / 13，任何重命名将导致验收失败）。 */
export const QCT_MEMO_HEADER = "--- GiftFinder 对比备忘 ---";

/**
 * 将数值格式化为美元两位小数字符串（PRD 0.7）。
 * @param {number|string} value 待格式化的金额，允许字符串数字。
 * @returns {string} 形如 `$12.50` 的字符串；无法解析时返回 `$0.00`。
 */
export const formatUsd = (value) => {
  const num = Number(value);
  if (Number.isNaN(num)) return "$0.00";
  return `$${num.toFixed(2)}`;
};

/**
 * 计算某 TrayItem 相对其 sourceBudget 的超预算信息（PRD 5.4，严格大于）。
 * @param {object} item TrayItem，含 price 与 sourceBudget。
 * @returns {{isOver: boolean, amount: number, label: string}} isOver 是否超预算；
 *   amount 差额（number）；label 形如「超出预算 $5.00」，未超时为空串。
 */
export const overBudgetInfo = (item) => {
  const price = Number(item.price);
  const budget = Number(item.sourceBudget);
  const isOver = !Number.isNaN(price) && !Number.isNaN(budget) && price > budget;
  const amount = isOver ? price - budget : 0;
  return {
    isOver,
    amount,
    label: isOver ? `超出预算 ${formatUsd(amount)}` : "",
  };
};

/**
 * 按 PRD 5.7 骨架生成纯文本对比备忘（首行来自 QCT_MEMO_HEADER）。
 * @param {Array<object>} items 托盘条目数组（TrayItem[]）。
 * @param {object|null} session 会话快照，用于取 budget；缺失时用条目 sourceBudget 兜底。
 * @returns {string} 可复制到剪贴板的多行文本。
 */
export const buildMemo = (items = [], session = null) => {
  const budget =
    session && session.budget != null
      ? session.budget
      : items.length
      ? items[0].sourceBudget
      : 0;
  const lines = items.map(
    (it, idx) => `${idx + 1}. ${it.title} — ${formatUsd(it.price)}`
  );
  return [
    QCT_MEMO_HEADER,
    `预算：${formatUsd(budget)}`,
    `条目数：${items.length}`,
    ...lines,
    `生成时间：${new Date().toISOString()}`,
    "---------------------------",
  ].join("\n");
};

/**
 * 汇总托盘指标（PRD 第 10 章 Summarize；0 条时不产生 NaN）。
 * count=条数；avgPrice=均价四舍五入两位（空则 0）；
 * maxPriceTitle=最高价 title（并列取 addedAt 更大者）；
 * overBudgetCount=price>sourceBudget 的条数（严格大于）。
 * @param {Array<object>} items 托盘条目数组（TrayItem[]）。
 * @returns {{count: number, avgPrice: number, maxPriceTitle: string, overBudgetCount: number}} 汇总结果。
 */
export const summarizeTray = (items = []) => {
  const count = items.length;
  if (count === 0) {
    return { count: 0, avgPrice: 0, maxPriceTitle: "", overBudgetCount: 0 };
  }
  const sum = items.reduce((acc, it) => acc + Number(it.price), 0);
  const avgPrice = Math.round((sum / count) * 100) / 100;

  let top = items[0];
  for (const it of items) {
    const p = Number(it.price);
    const tp = Number(top.price);
    if (p > tp || (p === tp && Number(it.addedAt) > Number(top.addedAt))) {
      top = it;
    }
  }

  const overBudgetCount = items.filter(
    (it) => Number(it.price) > Number(it.sourceBudget)
  ).length;

  return { count, avgPrice, maxPriceTitle: top.title, overBudgetCount };
};
