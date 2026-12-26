import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { TEXTS } from './texts.js';

const LanguageContext = createContext();
export const useLanguage = () => useContext(LanguageContext);

function firstLanguage() {
  let saved;
  try {
    saved = localStorage.getItem('lang');
  } catch {
    // Without storage the browser language decides.
  }
  const wanted = new URLSearchParams(location.search).get('lang') ?? saved ?? navigator.language;
  return wanted.toLowerCase().startsWith('pt') ? 'pt' : 'en';
}

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(firstLanguage);

  useEffect(() => {
    document.documentElement.lang = TEXTS[lang].locale;
    document.title = TEXTS[lang].title;
  }, [lang]);

  const value = useMemo(() => {
    const text = TEXTS[lang];
    const formatter = (options) => new Intl.NumberFormat(text.locale, options);
    const dates = (options) => {
      const format = new Intl.DateTimeFormat(text.locale, options);
      return (date) => format.format(date);
    };
    const money = formatter({ style: 'currency', currency: 'BRL' });
    const percent = formatter({ style: 'percent' });
    const input = formatter({ minimumFractionDigits: 2, useGrouping: false });
    const longMonth = dates({ month: 'long', year: 'numeric' });
    const shortMonth = dates({ month: 'short' });
    return {
      lang,
      text,
      toggle() {
        const next = lang === 'pt' ? 'en' : 'pt';
        setLang(next);
        try {
          localStorage.setItem('lang', next);
        } catch {
          // The choice lasts until the page closes.
        }
      },
      money: (amount) => money.format(amount),
      percent: (share) => percent.format(share),
      amountInput: (amount) => input.format(amount),
      day: dates({ weekday: 'long', day: 'numeric', month: 'long' }),
      longMonth: ({ month, year }) => longMonth(new Date(year, month, 1)),
      shortMonth: ({ month, year }) => shortMonth(new Date(year, month, 1)).replace('.', ''),
    };
  }, [lang]);

  return <LanguageContext value={value}>{children}</LanguageContext>;
}
