import { useState } from 'react';
import ReceiptUploader from './components/ReceiptUploader.jsx';
import ReceiptReview from './components/ReceiptReview.jsx';
import CategoryChart from './components/CategoryChart.jsx';
import MonthlyChart from './components/MonthlyChart.jsx';
import ItemTable from './components/ItemTable.jsx';
import { useStoredItems } from './lib/useStoredItems.js';
import { sumAmount } from './lib/stats.js';
import { monthLabel, yen } from './lib/format.js';

export default function App() {
  const { items, setItems, saveFailed } = useStoredItems();
  const [draft, setDraft] = useState(null); // 登録前の読み取り結果
  const [selectedMonth, setSelectedMonth] = useState(''); // 空文字は全期間

  const months = [...new Set(items.map((item) => item.date.slice(0, 7)))].sort().reverse();
  // 選択中の月の明細がすべて削除されたら全期間に戻す
  const month = months.includes(selectedMonth) ? selectedMonth : '';
  const visibleItems = month ? items.filter((item) => item.date.startsWith(month)) : items;

  const register = (newItems) => {
    setItems((prev) => [...prev, ...newItems]);
    setDraft(null);
    // 登録した内容がすぐ見えるよう、その月を表示する
    setSelectedMonth(newItems[0].date.slice(0, 7));
  };

  return (
    <main>
      <header>
        <h1>レシート家計簿</h1>
      </header>

      {saveFailed && (
        <p className="error" role="alert">
          データを保存できませんでした。ブラウザの保存容量や設定を確認してください。
        </p>
      )}

      {draft ? (
        <ReceiptReview receipt={draft} onRegister={register} onCancel={() => setDraft(null)} />
      ) : (
        <ReceiptUploader onRead={setDraft} />
      )}

      {items.length > 0 && (
        <>
          <div className="summary">
            <label>
              表示期間
              <select value={month} onChange={(e) => setSelectedMonth(e.target.value)}>
                <option value="">全期間</option>
                {months.map((m) => (
                  <option key={m} value={m}>{monthLabel(m)}</option>
                ))}
              </select>
            </label>
            <p>支出合計 <strong>{yen(sumAmount(visibleItems))}</strong></p>
          </div>

          <div className="charts">
            <CategoryChart items={visibleItems} />
            <MonthlyChart items={items} />
          </div>

          <ItemTable
            items={visibleItems}
            onChangeCategory={(id, category) =>
              setItems((prev) => prev.map((item) => (item.id === id ? { ...item, category } : item)))
            }
            onDelete={(id) => setItems((prev) => prev.filter((item) => item.id !== id))}
          />
        </>
      )}
    </main>
  );
}
