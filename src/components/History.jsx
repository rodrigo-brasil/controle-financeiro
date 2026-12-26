import { shiftMonth } from '../lib/dates.js';
import { summaryOf } from '../state/budgets.js';
import { useBudgets } from '../state/BudgetsContext.jsx';
import { useLanguage } from '../text/LanguageContext.jsx';

const MONTHS = 6;

export function History({ onMonth }) {
  const { state } = useBudgets();
  const { text, money, shortMonth } = useLanguage();
  const months = Array.from({ length: MONTHS }, (_, index) => {
    const month = shiftMonth(state.filterDate, index - MONTHS + 1);
    return { month, ...summaryOf(state, month) };
  });
  // One month alone says nothing about change.
  if (months.filter(({ spent }) => spent > 0).length < 2) return null;
  const top = Math.max(...months.flatMap(({ spent, planned }) => [spent, planned]));

  return (
    <section className="card" aria-labelledby="history-title">
      <div className="card__head">
        <h2 id="history-title">{text.history}</h2>
        <ul className="legend legend--history">
          <li>{text.legendSpent}</li>
          <li className="legend__line">{text.legendPlanned}</li>
        </ul>
      </div>
      <ol className="history">
        {months.map(({ month, spent, planned }, index) => {
          const details = text.historyBar(`${shortMonth(month)} ${month.year}`, money(spent), money(planned));
          return (
            <li key={`${month.year}-${month.month}`}>
              <button
                type="button"
                className="tip"
                aria-label={details}
                data-tip={details}
                aria-current={index === MONTHS - 1 ? 'date' : undefined}
                onClick={() => onMonth(month)}
              >
                <span className="history__plot" style={{ '--spent': spent / top, '--planned': planned / top }}>
                  {spent > 0 && <span className="history__bar" />}
                  {planned > 0 && <span className="history__planned" />}
                </span>
                <span className="history__month">{shortMonth(month)}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
