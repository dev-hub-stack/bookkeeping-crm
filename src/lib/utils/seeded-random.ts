/**
 * Seeded random number generator to ensure consistent data between server and client
 */
export class SeededRandom {
  private seed: number;

  constructor(seed: number = 12345) {
    this.seed = seed;
  }

  // Linear congruential generator
  next(): number {
    this.seed = (this.seed * 1664525 + 1013904223) % 4294967296;
    return this.seed / 4294967296;
  }

  // Generate random integer between min and max (inclusive)
  nextInt(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }

  // Choose random element from array
  choice<T>(array: T[]): T {
    return array[this.nextInt(0, array.length - 1)];
  }

  // Generate random date between start and end
  nextDate(start: Date, end: Date): Date {
    const startTime = start.getTime();
    const endTime = end.getTime();
    const randomTime = startTime + this.next() * (endTime - startTime);
    return new Date(randomTime);
  }

  // Generate ID
  id(): string {
    return this.next().toString(36).substr(2, 9);
  }

  // Generate date (alias for nextDate)
  date(start: Date, end: Date): Date {
    return this.nextDate(start, end);
  }
}

// Export a singleton instance for consistent data generation
export const seededRandom = new SeededRandom(12345);