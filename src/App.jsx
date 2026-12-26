import { useCallback, useEffect, useMemo, useState } from 'react';
import { BudgetDialog } from './components/BudgetDialog.jsx';
import { Categories } from './components/Categories.jsx';
import { ExpenseDialog } from './components/ExpenseDialog.jsx';
import { Expenses } from './components/Expenses.jsx';
import { History } from './components/History.jsx';
import { MonthPicker } from './components/MonthPicker.jsx';
import { Summary } from './components/Summary.jsx';
import { Toast } from './components/Toast.jsx';
import { BudgetsProvider, useBudgets } from './state/BudgetsContext.jsx';
import { readView, writeView } from './lib/view.js';
import { budgetsOf, reducer } from './state/budgets.js';
import { sampleState } from './state/sample.js';
import { useLanguage } from './text/LanguageContext.jsx';

const inSample = () => new URLSearchParams(location.search).has('exemplo');

export default function App() {
  const { lang } = useLanguage();
  const [showSample, setShowSample] = useState(inSample);
  const sample = useMemo(() => (showSample ? sampleState(lang) : undefined), [showSample, lang]);

  function changeSample(show) {
    const url = new URL(location.href);
    if (show) url.searchParams.set('exemplo', '');
    else url.searchParams.delete('exemplo');
    history.replaceState(null, '', url);
    setShowSample(show);
  }

  return (
    <BudgetsProvider key={showSample ? `sample-${lang}` : 'own'} sample={sample}>
      <Page isSample={showSample} onSample={changeSample} />
    </BudgetsProvider>
  );
}

function Page({ isSample, onSample }) {
  const { text, toggle } = useLanguage();
  const { state, dispatch, saved } = useBudgets();
  // { kind: 'expense' | 'budget', item?, budgetId? }
  const [dialog, setDialog] = useState(null);
  const [toast, setToast] = useState(null);
  const [selected, setSelected] = useState(() => readView(location.search).budgetId);

  const selectedId = budgetsOf(state).some(({ id }) => id === selected) ? selected : null;
  const isEmpty = !isSample && state.expenses.length === 0 && state.budgets.every((budget) => budget.isDefault);

  useEffect(() => {
    history.replaceState(null, '', writeView(location.href, { month: state.filterDate, budgetId: selectedId }));
  }, [state.filterDate, selectedId]);

  function goTo(month) {
    setSelected(null);
    dispatch({ type: 'month/changed', month });
  }

  // Offers the way back until something else changes, so undoing never drops newer data.
  function removeWithUndo(action, message) {
    const after = reducer(state, action);
    dispatch({ type: 'restored', state: after });
    setToast({ message, after, undo: () => dispatch({ type: 'restored', state }) });
  }
  const shownToast = toast?.after && toast.after !== state ? null : toast;

  const close = () => setDialog(null);
  const closeToast = useCallback(() => setToast(null), []);

  return (
    <>
      <header className="top">
        <h1>{text.title}</h1>
        <MonthPicker value={state.filterDate} onChange={goTo} />
        <button className="link" type="button" lang={text.locale === 'pt-BR' ? 'en' : 'pt-BR'} onClick={toggle}>
          {text.otherLang}
        </button>
      </header>

      <main>
        {isSample && (
          <div className="note">
            <p>{text.sampleNote}</p>
            <button className="link" type="button" onClick={() => onSample(false)}>
              {text.leaveSample}
            </button>
          </div>
        )}
        {!saved && (
          <p className="note" role="alert">
            {text.notSaved}
          </p>
        )}

        <Summary onNewExpense={() => setDialog({ kind: 'expense', budgetId: selectedId })} />

        <div className="columns">
          <div>
            <Categories
              selected={selectedId}
              onSelect={(id) => setSelected(id === selectedId ? null : id)}
              onNew={() => setDialog({ kind: 'budget' })}
              onEdit={(item) => setDialog({ kind: 'budget', item })}
              onSample={isEmpty ? () => onSample(true) : undefined}
            />
            <History onMonth={goTo} />
          </div>
          <Expenses
            key={`${state.filterDate.year}-${state.filterDate.month}-${selectedId}`}
            selected={selectedId}
            onShowAll={() => setSelected(null)}
            onEdit={(item) => setDialog({ kind: 'expense', item })}
          />
        </div>
      </main>

      <footer>
        <p>{text.privacy}</p>
        <a href="https://rodrigobrasil.dev.br/">{text.madeBy}</a>
        <a href="https://github.com/rodrigo-brasil/controle-financeiro">{text.code}</a>
      </footer>

      {dialog?.kind === 'expense' && (
        <ExpenseDialog
          expense={dialog.item}
          budgetId={dialog.budgetId}
          onClose={close}
          onMessage={(message) => setToast({ message })}
          onRemove={removeWithUndo}
        />
      )}
      {dialog?.kind === 'budget' && <BudgetDialog budget={dialog.item} onClose={close} onRemove={removeWithUndo} />}
      <Toast toast={shownToast} onClose={closeToast} />
    </>
  );
}
