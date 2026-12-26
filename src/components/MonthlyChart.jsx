import { BarElement, CategoryScale, Chart, LinearScale, Tooltip } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { totalsByMonth } from '../lib/stats.js';
import { monthLabel, yen } from '../lib/format.js';

Chart.register(BarElement, CategoryScale, LinearScale, Tooltip);

const options = {
  maintainAspectRatio: false,
  interaction: { mode: 'index', intersect: false },
  plugins: { tooltip: { displayColors: false, callbacks: { label: (c) => yen(c.parsed.y) } } },
  scales: {
    x: { grid: { display: false }, border: { color: '#c2c2c2' }, ticks: { color: '#666' } },
    y: {
      beginAtZero: true,
      border: { display: false },
      grid: { color: '#e7e7e7' },
      ticks: { color: '#666', maxTicksLimit: 6, precision: 0, callback: (value) => yen(value) },
    },
  },
};

// 月別の棒グラフ（表示期間の選択に関係なく直近12か月を表示する）
export default function MonthlyChart({ items }) {
  const totals = totalsByMonth(items);
  const data = {
    labels: totals.map((t) => monthLabel(t.month)),
    datasets: [
      { data: totals.map((t) => t.total), backgroundColor: '#257de0', borderRadius: 4, maxBarThickness: 40 },
    ],
  };

  return (
    <section className="card">
      <h2>月別の支出（直近12か月）</h2>
      <div className="bar"><Bar data={data} options={options} aria-label="月別支出の棒グラフ" /></div>
      <div className="sr-only"><table>
        <caption>月別の支出</caption>
        <tbody>
          {totals.map((t) => <tr key={t.month}><th>{monthLabel(t.month)}</th><td>{yen(t.total)}</td></tr>)}
        </tbody>
      </table></div>
    </section>
  );
}
