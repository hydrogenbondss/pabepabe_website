import { SITE } from '../data/site.js';
import { escapeHtml } from './escape.js';

export { escapeHtml };

const money = new Intl.NumberFormat(SITE.locale, {
  style: 'currency',
  currency: SITE.currency,
  currencyDisplay: 'narrowSymbol',
  maximumFractionDigits: 0,
});

/** 286000 → 'HK$2,860' */
export function formatPrice(cents) {
  return 'HK' + money.format(Math.round(cents / 100));
}

/** Tagged template that escapes interpolations unless wrapped in raw(). */
export function html(strings, ...values) {
  return strings.reduce((out, str, i) => {
    if (i === 0) return str;
    const v = values[i - 1];
    const text = Array.isArray(v) ? v.map(item => (item?.__raw ?? escapeHtml(item))).join('')
      : v?.__raw ?? escapeHtml(v);
    return out + text + str;
  }, '');
}

export function raw(markup) {
  return { __raw: markup };
}

export function pluralise(n, one, many = one + 's') {
  return `${n} ${n === 1 ? one : many}`;
}
