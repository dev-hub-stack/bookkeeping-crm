/**
 * Date utilities to prevent hydration mismatches
 */

// Fixed base date for consistent data generation
const BASE_DATE = new Date('2024-01-01T00:00:00Z');

export function getCurrentHour(): number {
  if (typeof window === 'undefined') {
    // Return a safe default for SSR
    return 12;
  }
  return new Date().getHours();
}

export function isAfternoon(): boolean {
  return getCurrentHour() >= 12;
}

export function isEvening(): boolean {
  return getCurrentHour() >= 17;
}

export function getTodayString(): string {
  // Always use the current date, but this should only be called client-side
  // to avoid hydration mismatches
  return new Date().toDateString();
}

export function getDaysUntilDue(dueDate: Date): number {
  const today = new Date();
  const diffTime = dueDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString();
}

export function formatTime(date: Date): string {
  return date.toLocaleTimeString();
}

export function getConsistentNow(): number {
  return BASE_DATE.getTime();
}

export function getConsistentDate(): Date {
  return new Date(BASE_DATE);
}