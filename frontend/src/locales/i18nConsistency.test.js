import en from './en.json';
import th from './th.json';

const flatten = (obj, prefix = '') =>
  Object.entries(obj).reduce((acc, [key, value]) => {
    const nextKey = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(acc, flatten(value, nextKey));
    } else {
      acc[nextKey] = value;
    }
    return acc;
  }, {});

describe('i18n locale consistency', () => {
  test('en and th have identical translation keys', () => {
    const enKeys = Object.keys(flatten(en)).sort();
    const thKeys = Object.keys(flatten(th)).sort();
    expect(thKeys).toEqual(enKeys);
  });
});

