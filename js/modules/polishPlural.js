export const getPolishPlural = (value, singular, few, many) => {
  const normalized = Math.abs(Number(value));
  const lastTwoDigits = normalized % 100;
  const lastDigit = normalized % 10;

  if (normalized === 1) return singular;
  if (lastTwoDigits >= 12 && lastTwoDigits <= 14) return many;
  if (lastDigit >= 2 && lastDigit <= 4) return few;
  return many;
};
