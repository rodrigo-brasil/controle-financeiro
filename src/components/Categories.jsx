import { missingFromPrevious } from '../state/budgets.js';
import { useBudgets } from '../state/BudgetsContext.jsx';
import { useLanguage } from '../text/LanguageContext.jsx';
import { colorOf } from './colors.js';
import { Icon } from './Icon.jsx';

export function Categories({ selected, onSelect, onNew, onEdit, onSample }) {
  const { state, dispatch, summary } = useBudgets();
  const { text } = useLanguage();
  const missing = missingFromPrevious(state);
  // The default category shows up when it has something to say.
  const shown = summary.budgets.filter((budget) => !budget.isDefault || budget.spent > 0 || budget.max > 0);
  const hasOwn = summary.budgets.length > 1;

  return (
    <section className="card" aria-labelledby="categories-title">
      <div className="card__head">
        <h2 id="categories-title">{text.categories}</h2>
        <button type="button" className="button" onClick={onNew}>
          <Icon name="plus" />
          {text.newCategory}
        </button>
      </div>

      {!hasOwn && (
        <div className="empty">
          <p>
            <strong>{text.noCategories}</strong> {text.noCategoriesHint}
          </p>
          {onSample && (
            <button type="button" className="button" onClick={onSample}>
              {text.seeSample}
            </button>
          )}
        </div>
      )}

      {shown.length > 0 && (
        <ul className="categories">
          {shown.map((budget) => (
            <Category
              key={budget.id}
              budget={budget}
              isSelected={budget.id === selected}
              onSelect={() => onSelect(budget.id)}
              onEdit={() => onEdit(budget)}
            />
          ))}
        </ul>
      )}

      {missing.length > 0 && (
        <button
          type="button"
          className="link"
          onClick={() => dispatch({ type: 'budgets/copied', ids: missing.map(() => crypto.randomUUID()) })}
        >
          {text.copyPrevious(missing.length)}
        </button>
      )}
    </section>
  );
}

function Category({ budget, isSelected, onSelect, onEdit }) {
  const { text, money } = useLanguage();
  const { name, spent, max } = budget;
  const isOver = max > 0 && spent > max;

  let status = text.noLimit;
  if (isOver) status = text.exceeded(money(spent - max));
  else if (max) status = text.remaining(money(max - spent));

  return (
    <li className="category" style={{ '--color': colorOf(budget) }}>
      <button type="button" className="category__main" aria-pressed={isSelected} onClick={onSelect}>
        <span className="category__name">{name}</span>
        <span className="category__amount">{max ? text.spentOf(money(spent), money(max)) : money(spent)}</span>
        {max > 0 && (
          <span className="meter" aria-hidden="true">
            <span style={{ '--share': Math.min(1, spent / max) }} />
          </span>
        )}
        <span className={isOver ? 'category__status category__status--over' : 'category__status'}>
          {isOver && <Icon name="warning" />}
          {status}
        </span>
      </button>
      <button type="button" className="round" aria-label={text.edit(name)} onClick={onEdit}>
        <Icon name="edit" />
      </button>
    </li>
  );
}
