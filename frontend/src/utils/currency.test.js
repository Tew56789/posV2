import { formatTHB } from './currency';

describe('formatTHB', () => {
  test('formats with en-US separators', () => {
    expect(formatTHB(1234.5, 'en-US')).toBe('\u0E3F1,234.50');
  });

  test('formats with th-TH separators', () => {
    expect(formatTHB(1234.5, 'th-TH')).toBe('\u0E3F1,234.50');
  });

  test('handles empty values as zero', () => {
    expect(formatTHB(undefined, 'en-US')).toBe('\u0E3F0.00');
  });
});

