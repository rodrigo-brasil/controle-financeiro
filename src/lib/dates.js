// A month is { month: 0 to 11, year }, the shape already saved in the browser.
// Days are "2026-12-31" texts and never pass through UTC, which would move them in Brazil.

export const sameMonth = (a, b) => a.month === b.month && a.year === b.year;

export function shiftMonth({ month, year }, by) {
  const date = new Date(year, month + by, 1);
  return { month: date.getMonth(), year: date.getFullYear() };
}

export function monthOf(day) {
  const [year, month] = day.split('-').map(Number);
  return { month: month - 1, year };
}

export function dayText(date) {
  const two = (number) => String(number).padStart(2, '0');
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

export function dateOf(day) {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(year, month - 1, date);
}

/** Today when it is in the month, otherwise the first day of the month. */
export function suggestedDay(month, today = new Date()) {
  const text = dayText(today);
  return sameMonth(monthOf(text), month) ? text : dayText(new Date(month.year, month.month, 1));
}
