// 金額を「1,234円」の形にする
export const yen = (amount) => `${amount.toLocaleString('ja-JP')}円`;

// 'YYYY-MM' を「2026年1月」の形にする
export const monthLabel = (month) => {
  const [y, m] = month.split('-').map(Number);
  return `${y}年${m}月`;
};
