import { ArcElement, Chart, Tooltip } from 'chart.js';
import { Pie } from 'react-chartjs-2';
import { totalsByCategory } from '../lib/stats.js';
import { yen } from '../lib/format.js';

Chart.register(ArcElement, Tooltip);

const options = {
  maintainAspectRatio: false,
  plugins: { tooltip: { callbacks: { label: (c) => ` ${c.label}: ${yen(c.parsed)}` } } },
};

// カテゴリ別の円グラフと集計表（集計表が凡例を兼ねる）
export default function CategoryChart({ items }) {
  const totals = totalsByCategory(items);
  // 円グラフはマイナスを表せないため、合計がプラスのカテゴリだけを描く
  const slices = totals.filter((t) => t.total > 0);
  const sliceSum = slices.reduce((sum, t) => sum + t.total, 0);

  const data = {
    labels: slices.map((t) => t.name),
    datasets: [
      {
        data: slices.map((t) => t.total),
        backgroundColor: slices.map((t) => t.color),
        borderColor: '#fff',
        borderWidth: slices.length > 1 ? 2 : 0,
      },
    ],
  };

  return (
    <section className="card">
      <h2>カテゴリ別の支出</h2>
      <div className="category">
        <div className="pie"><Pie data={data} options={options} aria-label="カテゴリ別支出の円グラフ" /></div>
        <table>
          <thead className="sr-only"><tr><th>カテゴリ</th><th>金額</th><th>割合</th></tr></thead>
          <tbody>
            {totals.map((t) => (
              <tr key={t.name}>
                <td><span className="swatch" style={{ background: t.color }} />{t.name}</td>
                <td className="num">{yen(t.total)}</td>
                <td className="num muted">{t.total > 0 ? `${Math.round((t.total / sliceSum) * 100)}%` : '–'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
