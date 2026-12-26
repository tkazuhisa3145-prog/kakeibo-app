import { useEffect, useState } from 'react';
import { CATEGORY_NAMES } from './categories.js';
import { isValidDate } from './stats.js';

const STORAGE_KEY = 'kakeibo-items';

// 集計やグラフを壊すデータが混ざらないように検査する
const isValidItem = (item) =>
  item !== null &&
  typeof item === 'object' &&
  typeof item.id === 'string' &&
  typeof item.name === 'string' &&
  Number.isFinite(item.amount) &&
  isValidDate(item.date) &&
  CATEGORY_NAMES.includes(item.category);

function load() {
  let raw = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return [];
    const parsed = JSON.parse(raw);
    const valid = parsed.filter(isValidItem);
    // 読めない明細があれば、上書きで失われないよう元データを退避する
    if (valid.length < parsed.length) localStorage.setItem(`${STORAGE_KEY}-backup`, raw);
    return valid;
  } catch {
    try {
      if (raw) localStorage.setItem(`${STORAGE_KEY}-backup`, raw);
    } catch {
      // ストレージ自体が使えない場合は、保存時のエラー表示に任せる
    }
    return [];
  }
}

// 明細をローカルストレージに保存しながら管理するフック
export function useStoredItems() {
  const [items, setItems] = useState(load);
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      setSaveFailed(false);
    } catch {
      setSaveFailed(true);
    }
  }, [items]);

  // 別のタブでの変更を取り込み、古い内容で上書きしないようにする
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === STORAGE_KEY || event.key === null) setItems(load());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return { items, setItems, saveFailed };
}
