import { addDays, answerReview, daysBetween, isDue, toDay } from '@/math/review';

describe('review dates', () => {
  it('comes due after 1, 3 and 7 days, then finishes', () => {
    const first = answerReview(null, true, '2026-01-10');
    expect(first).toEqual({ stage: 0, due: '2026-01-11' });
    const second = answerReview(first, true, '2026-01-11');
    expect(second).toEqual({ stage: 1, due: '2026-01-14' });
    const third = answerReview(second, true, '2026-01-14');
    expect(third).toEqual({ stage: 2, due: '2026-01-21' });
    expect(answerReview(third, true, '2026-01-21')).toEqual({ stage: 3, due: null });
  });

  it('a wrong answer goes back to 1 day from any stage', () => {
    expect(answerReview(null, false, '2026-01-10')).toEqual({ stage: 0, due: '2026-01-11' });
    for (const stage of [0, 1, 2]) {
      expect(answerReview({ stage, due: '2026-01-10' }, false, '2026-01-10')).toEqual({
        stage: 0, due: '2026-01-11',
      });
    }
  });

  it('counts from the day you answer, not the day it was due', () => {
    expect(answerReview({ stage: 0, due: '2026-01-11' }, true, '2026-01-20').due).toBe('2026-01-23');
  });

  it('is due on the day and after, not before', () => {
    const review = { stage: 0, due: '2026-01-11' };
    expect(isDue(review, '2026-01-10')).toBe(false);
    expect(isDue(review, '2026-01-11')).toBe(true);
    expect(isDue(review, '2026-02-01')).toBe(true);
    expect(isDue({ stage: 3, due: null }, '2026-02-01')).toBe(false);
    expect(isDue(null, '2026-02-01')).toBe(false);
  });

  it('crosses months, leap days, years and clock changes', () => {
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
    expect(addDays('2026-03-07', 3)).toBe('2026-03-10');
    expect(daysBetween('2026-03-07', '2026-03-10')).toBe(3);
  });

  it('uses the local calendar day', () => {
    expect(toDay(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });
});
