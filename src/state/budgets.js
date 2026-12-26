import { monthOf, sameMonth, shiftMonth } from '../lib/dates.js';
import { sum } from '../lib/money.js';

export const COLORS = 8;

/*
 * State: { budgets, expenses, filterDate }
 *   budget   { id, name, max, isDefault?, color?, filterDate: { month, year } }
 *   expense  { id, description, amount, budgetId, date: '2026-12-31' }
 * Every month has its own budgets, and one of them is the default, without a limit.
 */

/* Reading */

export const budgetsOf = (state, month = state.filterDate) =>
  state.budgets.filter((budget) => sameMonth(budget.filterDate, month));

export const defaultOf = (state, month = state.filterDate) =>
  budgetsOf(state, month).find((budget) => budget.isDefault);

export function summaryOf(state, month = state.filterDate) {
  const budgets = budgetsOf(state, month).map((budget) => ({
    ...budget,
    spent: sum(state.expenses.filter(({ budgetId }) => budgetId === budget.id).map(({ amount }) => amount)),
  }));
  budgets.sort((a, b) => Boolean(a.isDefault) - Boolean(b.isDefault)); // the default one goes last
  const planned = sum(budgets.map(({ max }) => max));
  const spent = sum(budgets.map((budget) => budget.spent));
  return { budgets, planned, spent, left: sum([planned, -spent]) };
}

/** Expenses of the month, newest first. */
export function expensesOf(state, month = state.filterDate) {
  const byId = new Map(budgetsOf(state, month).map((budget) => [budget.id, budget]));
  return state.expenses
    .filter(({ budgetId }) => byId.has(budgetId))
    .map((expense) => ({ ...expense, budget: byId.get(expense.budgetId) }))
    .reverse()
    .sort((a, b) => b.date.localeCompare(a.date));
}

export const nameTaken = (state, name, exceptId) =>
  budgetsOf(state).some(
    (budget) => budget.id !== exceptId && budget.name.trim().toLowerCase() === name.trim().toLowerCase(),
  );

/** Budgets of the month before that this month does not have yet. */
export const missingFromPrevious = (state) =>
  budgetsOf(state, shiftMonth(state.filterDate, -1)).filter(
    (budget) => !budget.isDefault && !nameTaken(state, budget.name),
  );

/* Changing */

function withDefault(state, month = state.filterDate) {
  if (defaultOf(state, month)) return state;
  const budget = {
    id: `geral-${month.year}-${month.month + 1}`,
    name: 'Geral',
    isDefault: true,
    max: 0,
    filterDate: { ...month },
  };
  return { ...state, budgets: [...state.budgets, budget] };
}

// The first color that the month does not use, so a color never changes owner.
function freeColor(budgets, month) {
  const used = new Set(budgets.filter((budget) => sameMonth(budget.filterDate, month)).map(({ color }) => color));
  const free = Array.from({ length: COLORS }, (_, color) => color).find((color) => !used.has(color));
  return free ?? null; // past eight, the category stays gray
}

function addBudget(budgets, budget) {
  return [...budgets, { ...budget, color: freeColor(budgets, budget.filterDate) }];
}

/** Fills what older versions of the app did not save. */
export function prepare(state) {
  const budgets = state.budgets.reduce(
    (done, budget) => (budget.isDefault || budget.color !== undefined ? [...done, budget] : addBudget(done, budget)),
    [],
  );
  return withDefault({ ...state, budgets });
}

// An expense dated in another month goes to the budget with the same name there, or to its default.
function placeExpense(state, expense) {
  const month = monthOf(expense.date);
  const budget = state.budgets.find(({ id }) => id === expense.budgetId);
  if (budget && sameMonth(budget.filterDate, month)) return [state, expense];
  const ready = withDefault(state, month);
  const target = budgetsOf(ready, month).find(({ name }) => name === budget?.name) ?? defaultOf(ready, month);
  return [ready, { ...expense, budgetId: target.id }];
}

export function reducer(state, action) {
  switch (action.type) {
    case 'month/changed':
      return withDefault({ ...state, filterDate: action.month });

    case 'budget/added': {
      const { id, name, max } = action;
      const budget = { id, name: name.trim(), max, filterDate: { ...state.filterDate } };
      return { ...state, budgets: addBudget(state.budgets, budget) };
    }
    case 'budget/edited': {
      const { id, name, max } = action;
      return {
        ...state,
        budgets: state.budgets.map((budget) => (budget.id === id ? { ...budget, name: name.trim(), max } : budget)),
      };
    }
    case 'budget/removed': {
      const removed = state.budgets.find(({ id }) => id === action.id);
      if (!removed || removed.isDefault) return state;
      const ready = withDefault(state, removed.filterDate);
      const target = defaultOf(ready, removed.filterDate);
      return {
        ...ready,
        budgets: ready.budgets.filter(({ id }) => id !== removed.id),
        expenses: ready.expenses.map((expense) =>
          expense.budgetId === removed.id ? { ...expense, budgetId: target.id } : expense,
        ),
      };
    }
    case 'budgets/copied': {
      const copies = missingFromPrevious(state).map((budget, index) => ({
        ...budget,
        id: action.ids[index],
        filterDate: { ...state.filterDate },
      }));
      const used = new Set(budgetsOf(state).map(({ color }) => color));
      const budgets = copies.reduce(
        (done, copy) => (used.has(copy.color) ? addBudget(done, copy) : [...done, copy]),
        state.budgets,
      );
      return { ...state, budgets };
    }

    case 'expense/added': {
      const [ready, expense] = placeExpense(state, action.expense);
      return { ...ready, expenses: [...ready.expenses, expense] };
    }
    case 'expense/edited': {
      const [ready, expense] = placeExpense(state, action.expense);
      return { ...ready, expenses: ready.expenses.map((item) => (item.id === expense.id ? expense : item)) };
    }
    case 'expense/removed':
      return { ...state, expenses: state.expenses.filter(({ id }) => id !== action.id) };

    case 'restored':
      return action.state;
    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}
