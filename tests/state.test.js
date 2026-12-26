import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dateOf, dayText, monthOf, shiftMonth, suggestedDay } from '../src/lib/dates.js';
import { readView, writeView } from '../src/lib/view.js';
import { parseAmount, sum } from '../src/lib/money.js';
import {
  budgetsOf,
  defaultOf,
  expensesOf,
  missingFromPrevious,
  nameTaken,
  prepare,
  reducer,
  summaryOf,
} from '../src/state/budgets.js';
import { sampleState } from '../src/state/sample.js';
import { load, save } from '../src/state/storage.js';

const DEC = { month: 11, year: 2026 };
const JAN = { month: 0, year: 2027 };
const empty = () => prepare({ budgets: [], expenses: [], filterDate: DEC });
const run = (state, ...actions) => actions.reduce(reducer, state);
const budget = (id, name, max) => ({ type: 'budget/added', id, name, max });
const expense = (id, budgetId, amount, date = '2026-12-10') => ({
  type: 'expense/added',
  expense: { id, description: id, amount, budgetId, date },
});

test('amounts are read as people type them', () => {
  const cases = {
    '1.234,56': 1234.56,
    '1,234.56': 1234.56,
    '1234,5': 1234.5,
    '12.50': 12.5,
    '1.500': 1500,
    '1.234.567': 1234567,
    'R$ 80': 80,
    '0,99': 0.99,
    '7,': 7,
    '': undefined,
    abc: undefined,
    '-5': undefined,
  };
  for (const [text, value] of Object.entries(cases)) assert.equal(parseAmount(text), value, text);
});

test('sums do not gain stray cents', () => {
  assert.equal(sum([0.1, 0.2]), 0.3);
  assert.equal(sum([19.99, 5.01, -25]), 0);
});

test('days stay the same in every time zone, and months cross the year', () => {
  assert.equal(dayText(dateOf('2026-12-01')), '2026-12-01');
  assert.deepEqual(monthOf('2026-12-31'), DEC);
  assert.deepEqual(shiftMonth(DEC, 1), JAN);
  assert.deepEqual(shiftMonth(JAN, -1), DEC);
  assert.equal(suggestedDay(DEC, new Date(2026, 11, 26, 23, 30)), '2026-12-26');
  assert.equal(suggestedDay(JAN, new Date(2026, 11, 26)), '2027-01-01');
});

test('the summary adds planned, spent and left', () => {
  const state = run(
    empty(),
    budget('a', 'Casa', 1000),
    budget('b', 'Lazer', 200),
    expense('1', 'a', 300.1),
    expense('2', 'b', 250.2),
  );
  const summary = summaryOf(state);
  assert.deepEqual([summary.planned, summary.spent, summary.left], [1200, 550.3, 649.7]);
  assert.deepEqual(
    summary.budgets.map(({ spent }) => spent),
    [300.1, 250.2, 0],
  );
});

test('a name repeats in another month but not in the same one', () => {
  const december = run(empty(), budget('a', 'Casa', 100));
  assert.equal(nameTaken(december, ' casa '), true);
  assert.equal(nameTaken(december, 'casa', 'a'), false);
  assert.equal(nameTaken(run(december, { type: 'month/changed', month: JAN }), 'Casa'), false);
});

test('every month gets one default budget, once', () => {
  const state = run(
    empty(),
    { type: 'month/changed', month: JAN },
    { type: 'month/changed', month: DEC },
    { type: 'month/changed', month: JAN },
  );
  assert.equal(state.budgets.length, 2);
  assert.ok(defaultOf(state).isDefault);
});

test('a removed budget leaves its expenses in the default one', () => {
  const state = run(empty(), budget('a', 'Casa', 100), expense('1', 'a', 10), { type: 'budget/removed', id: 'a' });
  assert.equal(state.expenses[0].budgetId, defaultOf(state).id);
  assert.equal(run(state, { type: 'budget/removed', id: defaultOf(state).id }), state);
});

test('last month can be copied, without what already exists', () => {
  const january = run(
    empty(),
    budget('a', 'Casa', 100),
    budget('b', 'Lazer', 50),
    { type: 'month/changed', month: JAN },
    budget('c', 'casa', 70),
  );
  assert.deepEqual(
    missingFromPrevious(january).map(({ name }) => name),
    ['Lazer'],
  );
  const copied = run(january, { type: 'budgets/copied', ids: ['d'] });
  assert.deepEqual(
    budgetsOf(copied).map(({ id, max }) => [id, max]),
    [
      ['geral-2027-1', 0],
      ['c', 70],
      ['d', 50],
    ],
  );
  assert.equal(budgetsOf(copied, DEC).length, 3);
});

test('colors do not repeat in a month, and stay after a removal', () => {
  let state = empty();
  for (let index = 0; index < 9; index += 1) state = reducer(state, budget(`${index}`, `${index}`, 1));
  assert.deepEqual(
    budgetsOf(state)
      .slice(1)
      .map(({ color }) => color),
    [0, 1, 2, 3, 4, 5, 6, 7, null],
  );
  state = run(state, { type: 'budget/removed', id: '2' }, budget('new', 'new', 1));
  assert.equal(budgetsOf(state).find(({ id }) => id === '3').color, 3);
  assert.equal(budgetsOf(state).find(({ id }) => id === 'new').color, 2);
});

test('an expense dated in another month goes there', () => {
  const state = run(
    empty(),
    budget('a', 'Casa', 100),
    { type: 'month/changed', month: JAN },
    budget('b', 'Casa', 100),
    { type: 'month/changed', month: DEC },
  );
  const moved = run(state, expense('1', 'a', 10, '2027-01-05'), expense('2', 'a', 5, '2027-02-01'));
  assert.equal(moved.expenses[0].budgetId, 'b');
  assert.equal(moved.expenses[1].budgetId, defaultOf(moved, { month: 1, year: 2027 }).id);
  const edited = run(moved, {
    type: 'expense/edited',
    expense: { ...moved.expenses[0], date: '2026-12-02', budgetId: 'a' },
  });
  assert.equal(edited.expenses[0].budgetId, 'a');
});

test('expenses come newest first', () => {
  const state = run(
    empty(),
    budget('a', 'Casa', 1),
    expense('1', 'a', 1, '2026-12-02'),
    expense('2', 'a', 1, '2026-12-09'),
    expense('3', 'a', 1, '2026-12-09'),
  );
  assert.deepEqual(
    expensesOf(state).map(({ id }) => id),
    ['3', '2', '1'],
  );
});

const memory = (data = {}) => ({
  data,
  getItem: (key) => data[key] ?? null,
  setItem: (key, value) => {
    data[key] = value;
  },
});

test('data saved by the first version opens with nothing lost', () => {
  const storage = memory({
    FilterDate: '{"month":11,"year":2026}',
    budgets: JSON.stringify([
      { id: 'g', name: 'Geral', isDefault: true, max: 0, filterDate: DEC },
      { id: 'a', name: 'Casa', max: 500, filterDate: DEC },
    ]),
    expenses: JSON.stringify([{ id: '1', description: 'Luz', amount: 90.5, budgetId: 'a', date: '2026-12-05' }]),
  });
  const state = load(storage);
  assert.equal(state.budgets.length, 2);
  assert.equal(summaryOf(state).left, 409.5);
  assert.equal(save(state, storage), true);
  assert.deepEqual(load(storage), state);
});

test('broken or missing data opens an empty month', () => {
  for (const data of [{}, { budgets: '{', expenses: '3', FilterDate: 'null' }]) {
    const state = load(memory(data));
    assert.equal(state.budgets.length, 1);
    assert.deepEqual(state.expenses, []);
  }
  assert.equal(
    save(empty(), {
      setItem() {
        throw new Error('full');
      },
    }),
    false,
  );
});

test('the sample has six months, each with its own data', () => {
  const state = sampleState('pt', new Date(2026, 1, 15));
  for (let ago = 0; ago < 6; ago += 1) {
    const summary = summaryOf(state, shiftMonth(state.filterDate, -ago));
    assert.equal(summary.budgets.length, 6);
    assert.ok(summary.spent > 2000);
  }
});

test('the address keeps the month, the category and what was already there', () => {
  const href = writeView('https://app.test/?exemplo=', { month: DEC, budgetId: 'a' });
  assert.equal(href, 'https://app.test/?exemplo=&mes=2026-12&categoria=a');
  assert.deepEqual(readView(new URL(href).search), { month: DEC, budgetId: 'a' });
  assert.equal(writeView(href, { month: JAN }), 'https://app.test/?exemplo=&mes=2027-01');
  assert.deepEqual(readView('?mes=2026-13'), { month: undefined, budgetId: undefined });
});
