import { useState } from 'react';
import { parseAmount } from '../lib/money.js';
import { defaultOf, nameTaken } from '../state/budgets.js';
import { useBudgets } from '../state/BudgetsContext.jsx';
import { useLanguage } from '../text/LanguageContext.jsx';
import { Dialog, Field, focusError } from './Dialog.jsx';

export function BudgetDialog({ budget, onClose, onRemove }) {
  const { state, dispatch } = useBudgets();
  const { text, amountInput } = useLanguage();
  const [errors, setErrors] = useState({});

  function handleSubmit(form) {
    const name = form.elements.name.value.trim();
    const limit = form.elements.max.value.trim();
    const max = limit ? parseAmount(limit) : 0;
    const found = {};
    if (!name) found.name = text.required;
    else if (nameTaken(state, name, budget?.id)) found.name = text.taken;
    if (max === undefined) found.max = text.badAmount;
    setErrors(found);
    if (focusError(form, found)) return;

    dispatch(
      budget
        ? { type: 'budget/edited', id: budget.id, name, max }
        : { type: 'budget/added', id: crypto.randomUUID(), name, max },
    );
    onClose();
  }

  function handleRemove() {
    onRemove({ type: 'budget/removed', id: budget.id }, text.categoryRemoved(defaultOf(state).name));
    onClose();
  }

  return (
    <Dialog
      title={budget ? text.editCategory : text.newCategory}
      onClose={onClose}
      onSubmit={handleSubmit}
      onRemove={budget && !budget.isDefault ? handleRemove : undefined}
    >
      <Field
        label={text.name}
        name="name"
        defaultValue={budget?.name}
        placeholder={text.namePlaceholder}
        error={errors.name}
        autoComplete="off"
      />
      <Field
        label={text.limit}
        name="max"
        inputMode="decimal"
        defaultValue={budget?.max ? amountInput(budget.max) : ''}
        hint={text.limitHint}
        error={errors.max}
        autoComplete="off"
      />
    </Dialog>
  );
}
