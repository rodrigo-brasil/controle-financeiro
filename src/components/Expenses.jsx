import { dateOf } from '../lib/dates.js';
import { sum } from '../lib/money.js';
import { expensesOf } from '../state/budgets.js';
import { useBudgets } from '../state/BudgetsContext.jsx';
import { useLanguage } from '../text/LanguageContext.jsx';
import { colorOf } from './colors.js';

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

      {days.map(({ date, items }) => (
        <div className="day" key={date}>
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
    </section>
  );
}
