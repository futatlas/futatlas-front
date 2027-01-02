import { CURRENT_YEAR, getCurrentYear } from './date';

describe('date', () => {
  it('returns the full year for a provided date and defaults to the current year', () => {
    expect(getCurrentYear(new Date(2028, 5, 15))).toBe(2028);
    expect(CURRENT_YEAR).toBe(new Date().getFullYear());
  });
});
