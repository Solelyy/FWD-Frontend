// Invalid or missing submission dates belong after valid dates. Stable sorting
// preserves the API order for records with equal (or invalid) timestamps.
export function sortRequestsBySubmissionDate<T>(
  records: readonly T[],
  getSubmissionDate: (record: T) => string | null | undefined,
): T[] {
  const timestamp = (record: T) => {
    const date = getSubmissionDate(record);
    if (!date) return Number.NEGATIVE_INFINITY;

    const time = new Date(date).getTime();
    return Number.isNaN(time) ? Number.NEGATIVE_INFINITY : time;
  };

  return [...records].sort((a, b) => timestamp(b) - timestamp(a) || 0);
}
