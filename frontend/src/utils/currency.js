export const THB_SYMBOL = '\u0E3F';

const toNumber = (value) => Number(value || 0);

export const formatTHB = (value, locale = 'en-US') =>
  `${THB_SYMBOL}${toNumber(value).toLocaleString(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
