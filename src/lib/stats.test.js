import test from 'node:test';
import assert from 'node:assert/strict';
import { isValidDate, totalsByCategory, totalsByMonth } from './stats.js';

const item = (date, category, amount) => ({ date, category, amount });

test('実在しない日付を弾く', () => {
  assert.equal(isValidDate('2026-02-28'), true);
  assert.equal(isValidDate('2026-02-30'), false);
  assert.equal(isValidDate('2026/02/28'), false);
  assert.equal(isValidDate(null), false);
});

test('カテゴリ別に集計し、値引き（マイナス）も反映する', () => {
  const totals = totalsByCategory([
    item('2026-01-01', '日用品', 300),
    item('2026-01-01', '食費', 500),
    item('2026-01-02', '食費', -100),
  ]);
  assert.deepEqual(totals.map((t) => [t.name, t.total]), [['食費', 400], ['日用品', 300]]);
});

test('年をまたぐ支出のない月を0円で補う', () => {
  assert.deepEqual(totalsByMonth([item('2026-01-05', '食費', 200), item('2025-11-01', '食費', 100)]), [
    { month: '2025-11', total: 100 },
    { month: '2025-12', total: 0 },
    { month: '2026-01', total: 200 },
  ]);
});

test('直近12か月に絞る', () => {
  const months = totalsByMonth([item('1990-01-01', '食費', 1), item('2026-12-01', '食費', 2)]);
  assert.equal(months.length, 12);
  assert.equal(months[0].month, '2026-01');
});
