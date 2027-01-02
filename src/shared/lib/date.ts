export function getCurrentYear(referenceDate: Date = new Date()): number {
  return referenceDate.getFullYear();
}

export const CURRENT_YEAR = getCurrentYear();
