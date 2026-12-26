import { useState } from 'react';
import { CATEGORY_NAMES } from '../lib/categories.js';
import { yen } from '../lib/format.js';

// 読み取り結果を確認・修正してから登録する画面
export default function ReceiptReview({ receipt, onRegister, onCancel }) {
  const [store, setStore] = useState(receipt.store);
  const [date, setDate] = useState(receipt.date);
  const [rows, setRows] = useState(() =>
    // 入力途中の「-」や空欄を扱えるよう、金額は文字列で持つ
    receipt.items.map((item) => ({ ...item, id: crypto.randomUUID(), amount: String(item.amount) })),
  );

  const sum = rows.reduce((total, row) => total + (Number(row.amount) || 0), 0);
  const mismatch = receipt.total !== null && receipt.total !== sum;

  const update = (id, patch) =>
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)));

  const submit = (e) => {
    e.preventDefault();
    onRegister(rows.map((row) => ({ ...row, name: row.name.trim(), amount: Number(row.amount), date, store: store.trim() })));
  };

  return (
    <form className="card" onSubmit={submit}>
      <h2>読み取り結果の確認</h2>
      <div className="fields">
        <label>日付<input type="date" required max="9999-12-31" value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <label>店名<input value={store} onChange={(e) => setStore(e.target.value)} /></label>
      </div>
      {!receipt.date && <p className="warning">⚠ 日付を読み取れませんでした。入力してください。</p>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>商品名</th><th>カテゴリ</th><th className="num">金額（円）</th><th><span className="sr-only">操作</span></th></tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td><input aria-label="商品名" required pattern=".*\S.*" title="商品名を入力してください" value={row.name} onChange={(e) => update(row.id, { name: e.target.value })} /></td>
                <td>
                  <select aria-label="カテゴリ" value={row.category} onChange={(e) => update(row.id, { category: e.target.value })}>
                    {CATEGORY_NAMES.map((name) => <option key={name}>{name}</option>)}
                  </select>
                </td>
                <td className="num"><input aria-label="金額" type="number" step="1" required value={row.amount} onChange={(e) => update(row.id, { amount: e.target.value })} /></td>
                <td><button type="button" className="link" aria-label={`${row.name}を除外`} onClick={() => setRows((prev) => prev.filter((r) => r.id !== row.id))}>除外</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button
        type="button"
        className="link"
        onClick={() => setRows((prev) => [...prev, { id: crypto.randomUUID(), name: '', amount: '', category: '食費' }])}
      >
        ＋ 行を追加
      </button>

      <p className="total">明細の合計 <strong>{yen(sum)}</strong></p>
      {mismatch && (
        <p className="warning">⚠ レシートの合計（{yen(receipt.total)}）と一致しません。金額や抜けている商品を確認してください。</p>
      )}
      <div className="actions">
        <button type="button" onClick={onCancel}>破棄</button>
        <button type="submit" className="primary" disabled={rows.length === 0}>登録する</button>
      </div>
    </form>
  );
}
