// The month and the category on screen live in the address: ?mes=2026-12&categoria=id

export function readView(search) {
  const params = new URLSearchParams(search);
  const [, year, month] = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(params.get('mes') ?? '') ?? [];
  return {
    month: year ? { month: Number(month) - 1, year: Number(year) } : undefined,
    budgetId: params.get('categoria') ?? undefined,
  };
}

/** Returns the address with the view in it, keeping its other parameters. */
export function writeView(href, { month, budgetId }) {
  const url = new URL(href);
  url.searchParams.set('mes', `${month.year}-${String(month.month + 1).padStart(2, '0')}`);
  if (budgetId) url.searchParams.set('categoria', budgetId);
  else url.searchParams.delete('categoria');
  return url.href;
}
