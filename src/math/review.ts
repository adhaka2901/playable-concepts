/**
 * Review dates are plain local calendar days ("2026-03-09"), not times, so a
 * review is ready when you wake up and clock changes cannot shift it.
 */
export type Day = string;

/** Days to wait before each review. */
export const REVIEW_GAPS = [1, 3, 7] as const;

export interface ReviewState {
  /** Which gap we are waiting out: 0 = 1 day, 1 = 3 days, 2 = 7 days, 3 = all done. */
  stage: number;
  /** Next review day, or null once every review has been passed. */
  due: Day | null;
}

export function toDay(date: Date): Day {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function fromDay(day: Day): Date {
  const [year = 1970, month = 1, date = 1] = day.split('-').map(Number);
  return new Date(year, month - 1, date);
}

export function addDays(day: Day, count: number): Day {
  const date = fromDay(day);
  date.setDate(date.getDate() + count);
  return toDay(date);
}

export function daysBetween(from: Day, to: Day): number {
  const utc = (day: Day) => {
    const d = fromDay(day);
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  };
  return Math.round((utc(to) - utc(from)) / 86_400_000);
}

/**
 * The first answer, right or wrong, books a review for tomorrow. After that a
 * right answer moves on to the next gap and a wrong one goes back to 1 day.
 */
export function answerReview(previous: ReviewState | null, correct: boolean, today: Day): ReviewState {
  const stage = previous && correct ? previous.stage + 1 : 0;
  const gap = REVIEW_GAPS[stage];
  return gap === undefined
    ? { stage: REVIEW_GAPS.length, due: null }
    : { stage, due: addDays(today, gap) };
}

export function isDue(review: ReviewState | null, today: Day): boolean {
  return review?.due != null && review.due <= today;
}
