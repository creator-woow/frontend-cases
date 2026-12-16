const integerFormat = new Intl.NumberFormat('en');

const decimalFormat = new Intl.NumberFormat('en', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export const formatInteger = (value: number) => integerFormat.format(value);

export const formatDecimal = (value: number) => decimalFormat.format(value);

export const pluralize = (count: number, one: string, many: string) =>
  `${formatInteger(count)} ${count === 1 ? one : many}`;
