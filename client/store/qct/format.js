/**
 * QCT 金额与文案格式化工具（纯函数，无副作用）。
 */

export const QCT_MEMO_HEADER = '--- GiftFinder 对比备忘 ---';

/**
 * 金额格式化为 $x.xx（两位小数）；非法输入回落 $0.00。
 * @param {number|string} value 金额
 * @returns {string} 例如 "$12.50"
 */
export const formatPrice = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return '$0.00';
  return `$${num.toFixed(2)}`;
};

/**
 * 计算超预算差额文案所需的格式化差额（price - sourceBudget）。
 * @param {number} price 条目价格
 * @param {number} sourceBudget 加入瞬间的预算
 * @returns {string} 例如 "$5.00"
 */
export const formatOverBudgetDiff = (price, sourceBudget) => {
  return formatPrice(Number(price) - Number(sourceBudget));
};

/**
 * 错误码映射为可见中文文案（附录 J）。
 * @param {string} code 错误码（QCT_E001/E002/E006 等）
 * @returns {string} 用户可读文案
 */
export const qctErrorMessage = (code) => {
  switch (code) {
    case 'QCT_E001':
      return '该礼物已在对比托盘中';
    case 'QCT_E002':
      return '对比托盘最多 4 件，请先移除后再添加';
    case 'QCT_E003':
      return '登录后才能加入心愿单';
    case 'QCT_E004':
      return '找不到目标心愿单，请先在账户中创建心愿单';
    case 'QCT_E005':
      return '找不到本次问卷快照，请重新完成问卷';
    case 'QCT_E006':
      return '价格数据异常，无法加入对比';
    default:
      return '操作失败，请稍后再试';
  }
};

/**
 * 按第 5.7 章模板生成纯文本对比备忘；头部来自 QCT_MEMO_HEADER。
 * @param {{items: Array}} tray TrayState（使用其 items 顺序输出）
 * @param {object|null} session SessionSnapshot（可为 null，预算回落 $0.00）
 * @returns {string} 多行备忘文本
 */
export const buildMemo = (tray, session) => {
  const items = tray && Array.isArray(tray.items) ? tray.items : [];
  const lines = [
    QCT_MEMO_HEADER,
    `预算：${formatPrice(session && session.budget !== undefined ? session.budget : 0)}`,
    `条目数：${items.length}`,
    ...items.map((item, index) => `${index + 1}. ${item.title} — ${formatPrice(item.price)}`),
    `生成时间：${new Date().toISOString()}`,
    '---------------------------',
  ];
  return lines.join('\n');
};

/**
 * 把问卷回答值（string | string[]）格式化为可读字符串。
 * @param {string|string[]} value 问卷 person/category 值
 * @returns {string} 数组以「、」连接；空值返回「未填写」
 */
export const formatAnswerValue = (value) => {
  if (Array.isArray(value)) {
    return value.length ? value.join('、') : '未填写';
  }
  if (value === null || value === undefined || value === '') return '未填写';
  return String(value);
};
