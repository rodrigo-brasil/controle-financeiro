import { useState } from 'react';
import { monthOf, sameMonth, suggestedDay } from '../lib/dates.js';
import { parseAmount } from '../lib/money.js';
import { budgetsOf, defaultOf } from '../state/budgets.js';
import { useBudgets } from '../state/BudgetsContext.jsx';
import { useLanguage } from '../text/LanguageContext.jsx';
import { Dialog, Field, focusError } from './Dialog.jsx';

export function ExpenseDialog({ expense, budgetId, onClose, onMessage, onRemove }) {
  const { state, dispatch } = useBudgets();
  const { text, amountInput, longMonth } = useLanguage();
  const [errors, setErrors] = useState({});

  function handleSubmit(form) {
    const { description, amount, budget, date } = form.elements;
    const value = parseAmount(amount.value);
    const found = {};
    if (!description.value.trim()) found.description = text.required;
    if (value === undefined) found.amount = text.badAmount;
    else if (value === 0) found.amount = text.zeroAmount;
    if (!date.value) found.date = text.required;
    setErrors(found);
    if (focusError(form, found)) return;

    dispatch({
      type: expense ? 'expense/edited' : 'expense/added',
      expense: {
        id: expense?.id ?? crypto.randomUUID(),
        description: description.value.trim(),
        amount: value,
        budgetId: budget.value,
        date: date.value,
      },
    });
    const month = monthOf(date.value);
    if (!sameMonth(month, state.filterDate)) onMessage(text.savedElsewhere(longMonth(month)));
    onClose();
  }

  function handleRemove() {
    onRemove({ type: 'expense/removed', id: expense.id }, text.expenseRemoved);
    onClose();
  }

  return (
    <Dialog
      title={expense ? text.editExpense : text.newExpense}
      onClose={onClose}
      onSubmit={handleSubmit}
      onRemove={expense && handleRemove}
    >
      <Field
        label={text.description}
        name="description"
        defaultValue={expense?.description}
        placeholder={text.descriptionPlaceholder}
        error={errors.description}
        autoComplete="off"
      />
      <div className="field-row">
        <Field
          label={text.amount}
          name="amount"
          inputMode="decimal"
          defaultValue={expense && amountInput(expense.amount)}
          placeholder={amountInput(0)}
          error={errors.amount}
          autoComplete="off"
        />
        <Field
          label={text.date}
          name="date"
          type="date"
          defaultValue={expense?.date ?? suggestedDay(state.filterDate)}
          error={errors.date}
        />
      </div>
      <Field
        as="select"
        label={text.category}
        name="budget"
        defaultValue={expense?.budgetId ?? budgetId ?? defaultOf(state).id}
      >
        {budgetsOf(state).map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </Field>
    </Dialog>
  );
}
