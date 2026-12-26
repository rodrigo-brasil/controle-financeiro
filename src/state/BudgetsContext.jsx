import { createContext, useContext, useEffect, useMemo, useReducer, useState } from 'react';
import { readView } from '../lib/view.js';
import { reducer, summaryOf } from './budgets.js';
import { load, save } from './storage.js';

const BudgetsContext = createContext();
export const useBudgets = () => useContext(BudgetsContext);

function firstState(sample) {
  const state = sample ?? load();
  const { month } = readView(location.search);
  return month ? reducer(state, { type: 'month/changed', month }) : state;
}

/** With `sample`, starts from that state and saves nothing. */
export function BudgetsProvider({ sample, children }) {
  const [state, dispatch] = useReducer(reducer, sample, firstState);
  const [saved, setSaved] = useState(true);

  useEffect(() => {
    if (!sample) setSaved(save(state));
  }, [state, sample]);

  const value = useMemo(() => ({ state, dispatch, saved, summary: summaryOf(state) }), [state, saved]);
  return <BudgetsContext value={value}>{children}</BudgetsContext>;
}
