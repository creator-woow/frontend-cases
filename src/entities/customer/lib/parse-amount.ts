const CURRENCY_AND_SPACES = /[\s  €$£]|eur|usd|gbp/gi;

export const parseAmount = (value: string) => {
  const text = value.replace(CURRENCY_AND_SPACES, '');

  if (!/^\d[\d.,']*$/.test(text)) return null;

  const decimal = /[.,](\d{1,2})$/.exec(text);
  const whole = (decimal ? text.slice(0, decimal.index) : text).replace(
    /\D/g,
    '',
  );

  return Number(`${whole}.${decimal?.[1] ?? 0}`);
};
