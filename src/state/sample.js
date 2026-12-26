import { dayText, shiftMonth } from '../lib/dates.js';
import { prepare } from './budgets.js';

const NAMES = {
  pt: {
    home: 'Moradia',
    food: 'Mercado',
    transport: 'Transporte',
    fun: 'Lazer',
    health: 'Saúde',
    rent: 'Aluguel',
    power: 'Conta de luz',
    internet: 'Internet',
    shop: 'Compra da semana',
    fair: 'Feira',
    fuel: 'Gasolina',
    ride: 'Corrida de app',
    cinema: 'Cinema',
    dinner: 'Jantar fora',
    pharmacy: 'Farmácia',
    gift: 'Presente',
  },
  en: {
    home: 'Home',
    food: 'Groceries',
    transport: 'Transport',
    fun: 'Fun',
    health: 'Health',
    rent: 'Rent',
    power: 'Electricity',
    internet: 'Internet',
    shop: 'Weekly shop',
    fair: 'Farmers market',
    fuel: 'Fuel',
    ride: 'Ride',
    cinema: 'Movies',
    dinner: 'Dinner out',
    pharmacy: 'Pharmacy',
    gift: 'Gift',
  },
};

const BUDGETS = [
  ['home', 1900],
  ['food', 1100],
  ['transport', 450],
  ['fun', 350],
  ['health', 300],
];

// [budget, description, amount, day]. Amounts change a little from month to month.
const EXPENSES = [
  ['home', 'rent', 1500, 1],
  ['home', 'internet', 109.9, 2],
  ['food', 'shop', 286.4, 3],
  ['transport', 'fuel', 160, 4],
  ['food', 'fair', 74.5, 6],
  ['home', 'power', 168.35, 8],
  ['fun', 'cinema', 62, 9],
  ['food', 'shop', 254.8, 10],
  ['health', 'pharmacy', 88.7, 11],
  ['fun', 'dinner', 148.9, 13],
  ['transport', 'ride', 27.6, 14],
  ['food', 'shop', 231.15, 17],
  [null, 'gift', 120, 18],
  ['transport', 'fuel', 150, 20],
  ['fun', 'dinner', 172.3, 22],
  ['food', 'fair', 68.2, 23],
];
const VARIATION = [0, 0.09, -0.13, 0.04, -0.07, -0.16];

/** Six months of invented data, ending in the current one. */
export function sampleState(lang, today = new Date()) {
  const names = NAMES[lang];
  const current = { month: today.getMonth(), year: today.getFullYear() };
  const budgets = [];
  const expenses = [];

  VARIATION.forEach((variation, ago) => {
    const month = shiftMonth(current, -ago);
    const id = (name) => `${name ?? 'default'}-${ago}`;
    budgets.push({
      id: id(null),
      name: lang === 'pt' ? 'Geral' : 'General',
      isDefault: true,
      max: 0,
      filterDate: month,
    });
    BUDGETS.forEach(([name, max], color) =>
      budgets.push({ id: id(name), name: names[name], max, color, filterDate: month }),
    );
    EXPENSES.forEach(([budget, name, amount, day], index) => {
      const fixed = name === 'rent' || name === 'internet';
      expenses.push({
        id: `${ago}-${index}`,
        description: names[name],
        amount: fixed ? amount : Math.round(amount * (1 + variation) * 100) / 100,
        budgetId: id(budget),
        date: dayText(new Date(month.year, month.month, day)),
      });
    });
  });
  return prepare({ budgets, expenses, filterDate: current });
}
