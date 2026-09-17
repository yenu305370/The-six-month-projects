/**
 * Format a number as Ethiopian Birr.
 * e.g. 480 → "ETB 480.00"
 */
export const formatETB = (amount) => {
  return `ETB ${Number(amount || 0).toFixed(2)}`;
};
