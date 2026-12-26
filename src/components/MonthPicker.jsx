import { useEffect, useRef, useState } from 'react';
import { shiftMonth } from '../lib/dates.js';
import { useLanguage } from '../text/LanguageContext.jsx';
import { Icon } from './Icon.jsx';

export function MonthPicker({ value, onChange }) {
  const { text, longMonth, shortMonth } = useLanguage();
  const [year, setYear] = useState(null); // the year on show, or null while closed
  const root = useRef(null);
  const button = useRef(null);
  const isOpen = year !== null;

  useEffect(() => {
    if (!isOpen) return undefined;
    const onPointer = (event) => {
      if (!root.current.contains(event.target)) setYear(null);
    };
    const onKey = (event) => {
      if (event.key !== 'Escape') return;
      setYear(null);
      button.current.focus();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [isOpen]);

  const step = (by) => {
    setYear(null);
    onChange(shiftMonth(value, by));
  };

  return (
    <div className="month" ref={root}>
      <button type="button" className="round" aria-label={text.previousMonth} onClick={() => step(-1)}>
        <Icon name="left" />
      </button>
      <button
        type="button"
        className="month__name"
        ref={button}
        aria-expanded={isOpen}
        title={text.chooseMonth}
        onClick={() => setYear(isOpen ? null : value.year)}
      >
        <span aria-live="polite">{longMonth(value)}</span>
        <Icon name="down" />
      </button>
      <button type="button" className="round" aria-label={text.nextMonth} onClick={() => step(1)}>
        <Icon name="right" />
      </button>

      {isOpen && (
        <div className="month__panel" role="group" aria-label={text.chooseMonth}>
          <div className="month__year">
            <button type="button" className="round" aria-label={text.previousYear} onClick={() => setYear(year - 1)}>
              <Icon name="left" />
            </button>
            <strong aria-live="polite">{year}</strong>
            <button type="button" className="round" aria-label={text.nextYear} onClick={() => setYear(year + 1)}>
              <Icon name="right" />
            </button>
          </div>
          {Array.from({ length: 12 }, (_, month) => (
            <button
              key={month}
              type="button"
              className="month__option"
              aria-label={longMonth({ month, year })}
              aria-current={month === value.month && year === value.year ? 'date' : undefined}
              onClick={() => {
                onChange({ month, year });
                setYear(null);
                button.current.focus();
              }}
            >
              {shortMonth({ month, year })}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
