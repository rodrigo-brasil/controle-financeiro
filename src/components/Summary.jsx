import { useBudgets } from '../state/BudgetsContext.jsx';
import { useLanguage } from '../text/LanguageContext.jsx';
import { colorOf } from './colors.js';
import { Icon } from './Icon.jsx';

export function Summary({ onNewExpense }) {
  const { summary } = useBudgets();
  const { text, money, percent } = useLanguage();
  const { budgets, planned, spent, left } = summary;
  const isOver = planned > 0 && left < 0;
  const whole = Math.max(planned, spent);
  const parts = budgets.filter((budget) => budget.spent > 0);

  let label = text.left;
  let amount = left;
  if (!planned) [label, amount] = [text.spentNoPlan, spent];
  else if (isOver) [label, amount] = [text.over, -left];

  return (
    <section className="summary on-dark" aria-labelledby="summary-label">
      <div className="summary__head">
        <div>
          <h2 id="summary-label">
            {isOver && <Icon name="warning" />}
            {label}
          </h2>
          <p className="summary__amount">{money(amount)}</p>
        </div>
        <button type="button" className="button button--primary" onClick={onNewExpense}>
          <Icon name="plus" />
          {text.newExpense}
        </button>
      </div>

      <div className="bar" role="group" aria-label={text.barLabel}>
        {parts.map((budget) => {
          const details = `${budget.name}: ${money(budget.spent)} (${percent(budget.spent / whole)})`;
          return (
            <span
              key={budget.id}
              className="bar__part tip"
              role="img"
              tabIndex={0}
              aria-label={details}
              data-tip={details}
              style={{ '--share': budget.spent / whole, '--color': colorOf(budget) }}
            />
          );
        })}
        {left > 0 && planned > 0 && <span className="bar__rest" style={{ '--share': left / whole }} />}
        {isOver && <span className="bar__limit" style={{ '--at': planned / whole }} aria-hidden="true" />}
      </div>

      <div className="summary__foot">
        <ul className="legend">
          {parts.map((budget) => (
            <li key={budget.id} style={{ '--color': colorOf(budget) }}>
              {budget.name}
            </li>
          ))}
        </ul>
        <dl>
          <div>
            <dt>{text.spent}</dt>
            <dd>
              {money(spent)}
              {planned > 0 && <small> {text.ofPlanned(percent(spent / planned))}</small>}
            </dd>
          </div>
          <div>
            <dt>{text.planned}</dt>
            <dd>{money(planned)}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
