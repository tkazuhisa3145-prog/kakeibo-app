import { CATEGORY_NAMES } from '../lib/categories.js';
import { yen } from '../lib/format.js';

// 登録済み明細の一覧（新しい日付順）
export default function ItemTable({ items, onChangeCategory, onDelete }) {
  const sorted = [...items].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <section className="card">
      <h2>明細一覧（{items.length}件）</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>日付</th><th>商品名</th><th>店名</th><th>カテゴリ</th><th className="num">金額</th><th><span className="sr-only">操作</span></th></tr>
          </thead>
          <tbody>
            {sorted.map((item) => (
              <tr key={item.id}>
                <td className="nowrap">{item.date.replaceAll('-', '/')}</td>
                <td>{item.name}</td>
                <td className="muted">{item.store}</td>
                <td>
                  <select aria-label={`${item.name}のカテゴリ`} value={item.category} onChange={(e) => onChangeCategory(item.id, e.target.value)}>
                    {CATEGORY_NAMES.map((name) => <option key={name}>{name}</option>)}
                  </select>
                </td>
                <td className="num nowrap">{yen(item.amount)}</td>
                <td>
                  <button
                    type="button"
                    className="link"
                    aria-label={`${item.name}を削除`}
                    onClick={() => window.confirm(`「${item.name}」を削除しますか？`) && onDelete(item.id)}
                  >
                    削除
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
