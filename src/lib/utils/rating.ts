/**
 * Format a number to display as a star rating string.
 * e.g. 4.3 → "4.3"
 */
export function formatRating(rating: number): string {
  return rating.toFixed(1);
}

/**
 * Calculate the percentage for a given rating band.
 */
export function ratingPercent(count: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((count / total) * 100);
}

/**
 * Compute average rating from a distribution object.
 */
export function computeAverage(distribution: Record<string, number>): number {
  const entries = Object.entries(distribution);
  const total = entries.reduce((sum, [, count]) => sum + count, 0);
  if (total === 0) return 0;
  const weighted = entries.reduce(
    (sum, [stars, count]) => sum + Number(stars) * count,
    0
  );
  return weighted / total;
}
