import { prepare } from './budgets.js';

// The same keys as the first version of the app, so nobody loses what they saved.
const KEYS = { budgets: 'budgets', expenses: 'expenses', filterDate: 'FilterDate' };

const isMonth = (value) => Number.isInteger(value?.month) && Number.isInteger(value?.year);

const CHECKS = {
  budgets: (value) =>
    Array.isArray(value)
      ? value
          .filter((budget) => budget?.id && isMonth(budget.filterDate))
          .map((budget) => ({ ...budget, name: String(budget.name), max: Number(budget.max) || 0 }))
      : [],
  expenses: (value) =>
    Array.isArray(value)
      ? value
          .filter((expense) => expense?.id && /^\d{4}-\d{2}-\d{2}$/.test(expense.date))
          .map((expense) => ({
            ...expense,
            description: String(expense.description),
            amount: Number(expense.amount) || 0,
          }))
      : [],
  filterDate: (value) => (isMonth(value) ? value : { month: new Date().getMonth(), year: new Date().getFullYear() }),
};

export function load(storage = globalThis.localStorage) {
  const read = (name) => {
    try {
      return CHECKS[name](JSON.parse(storage.getItem(KEYS[name])));
    } catch {
      return CHECKS[name](undefined);
    }
  };
  return prepare({ budgets: read('budgets'), expenses: read('expenses'), filterDate: read('filterDate') });
}

/** Returns false when the browser refused to save. */
export function save(state, storage = globalThis.localStorage) {
  try {
    for (const [name, key] of Object.entries(KEYS)) storage.setItem(key, JSON.stringify(state[name]));
    return true;
  } catch {
    return false;
  }
}
