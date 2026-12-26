import { CATEGORIES } from './categories.js';

// 実在する日付（YYYY-MM-DD）かどうかを判定する（2026-02-30 などは不正）
export function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export const sumAmount = (items) => items.reduce((sum, item) => sum + item.amount, 0);

// カテゴリ別の合計。明細のあるカテゴリだけを定義順に返す
export function totalsByCategory(items) {
  return CATEGORIES.map((category) => {
    const matched = items.filter((item) => item.category === category.name);
    return { ...category, count: matched.length, total: sumAmount(matched) };
  }).filter((category) => category.count > 0);
}

// 'YYYY-MM' の翌月を返す
function nextMonth(month) {
  const [y, m] = month.split('-').map(Number);
  return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`;
}

// 月別の合計を古い順に返す。支出のない月も0円で補い、直近 limit か月に絞る
export function totalsByMonth(items, limit = 12) {
  if (items.length === 0) return [];
  const totals = new Map();
  for (const item of items) {
    const month = item.date.slice(0, 7);
    totals.set(month, (totals.get(month) ?? 0) + item.amount);
  }
  const months = [...totals.keys()].sort();
  const last = months.at(-1);
  // 補完の開始月を直近 limit か月に制限し、古い日付が混ざっても膨大な月数にしない
  const [y, m] = last.split('-').map(Number);
  const start = new Date(Date.UTC(y, m - limit, 1)).toISOString().slice(0, 7);
  const result = [];
  for (let month = months[0] > start ? months[0] : start; month <= last; month = nextMonth(month)) {
    result.push({ month, total: totals.get(month) ?? 0 });
  }
  return result;
}
