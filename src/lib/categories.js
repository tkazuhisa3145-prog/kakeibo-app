// カテゴリ定義（フロントエンドとバックエンドの両方で使用する）
// 色はカテゴリごとに固定し、集計結果の順位によって変わらないようにする
export const CATEGORIES = [
  { name: '食費', color: '#257de0' },
  { name: '外食', color: '#f47230' },
  { name: '日用品', color: '#00b894' },
  { name: '医療・美容', color: '#f2a600' },
  { name: '衣服', color: '#ee7fac' },
  { name: '交通費', color: '#008a17' },
  { name: '娯楽', color: '#6a4ce2' },
  { name: 'その他', color: '#8a8a8a' },
];

export const CATEGORY_NAMES = CATEGORIES.map((c) => c.name);
