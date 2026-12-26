/** The CSS color of a budget. The default one, and any past the eighth, are gray. */
export const colorOf = ({ color }) => (Number.isInteger(color) ? `var(--series-${color + 1})` : 'var(--series-other)');
