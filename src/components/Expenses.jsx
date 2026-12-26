import { useEffect, useRef, useState } from 'react';
import { dateOf } from '../lib/dates.js';
import { sum } from '../lib/money.js';
import { expensesOf } from '../state/budgets.js';
import { useBudgets } from '../state/BudgetsContext.jsx';
import { useLanguage } from '../text/LanguageContext.jsx';
import { colorOf } from './colors.js';

const SHOWN = 10;

export function Expenses({ selected, onShowAll, onEdit }) {
  const { state } = useBudgets();
  const { text, money, day } = useLanguage();
  const expenses = expensesOf(state).filter(({ budgetId }) => !selected || budgetId === selected);
  const selectedName = state.budgets.find(({ id }) => id === selected)?.name;

  const days = [];
  for (const expense of expenses) {
    if (days.at(-1)?.date !== expense.date) days.push({ date: expense.date, items: [] });
    days.at(-1).items.push(expense);
  }

  // Whole days only, so the total of a day always matches its expenses.
  const [showsAll, setShowsAll] = useState(false);
  let count = 0;
  const firstDays = days.filter(({ items }) => {
    const fits = count < SHOWN;
    if (fits) count += items.length;
    return fits;
  });
  const hidden = expenses.length - count;
  const shownDays = showsAll ? days : firstDays;

  // The button leaves the screen, so the focus goes to what it revealed.
  const firstRevealed = useRef(null);
  useEffect(() => {
    if (showsAll) firstRevealed.current?.focus({ preventScroll: true });
  }, [showsAll]);

  return (
    <section className="card" aria-labelledby="expenses-title">
      <div className="card__head">
        <h2 id="expenses-title" aria-live="polite">
          {selected ? text.expensesIn(selectedName) : text.expenses}
        </h2>
        {selected && (
          <button type="button" className="link" onClick={onShowAll}>
            {text.showAll}
          </button>
        )}
      </div>

      {!days.length && (
        <div className="empty">
          <p>
            <strong>{text.noExpenses}</strong> {text.noExpensesHint}
          </p>
        </div>
      )}

      {shownDays.map(({ date, items }, index) => (
        <div className="day" key={date} ref={index === firstDays.length ? firstRevealed : undefined} tabIndex={-1}>
          <h3>
            {day(dateOf(date))}
            {items.length > 1 && <span>{money(sum(items.map(({ amount }) => amount)))}</span>}
          </h3>
          <ul>
            {items.map((expense) => (
              <li key={expense.id}>
                <button
                  type="button"
                  className="expense"
                  style={{ '--color': colorOf(expense.budget) }}
                  onClick={() => onEdit(expense)}
                >
                  <span className="expense__text">
                    <span>{expense.description}</span>
                    <small>{expense.budget.name}</small>
                  </span>
                  <span className="expense__amount">{money(expense.amount)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {hidden > 0 && !showsAll && (
        <button type="button" className="button" onClick={() => setShowsAll(true)}>
          {text.showMore(hidden)}
        </button>
      )}
    </section>
  );
}
