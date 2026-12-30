import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { addDays, daysBetween, fromDay, toDay, type Day } from '@/math/review';

/** Today's date, kept fresh if the app is left open past midnight. */
export function useToday(): Day {
  const [today, setToday] = useState(() => toDay(new Date()));
  useEffect(() => {
    const refresh = () => setToday(toDay(new Date()));
    const timer = setInterval(refresh, 60_000);
    const subscription = AppState.addEventListener('change', refresh);
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, []);
  return today;
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function describeDay(day: Day, today: Day): string {
  if (day <= today) return 'today';
  if (day === addDays(today, 1)) return 'tomorrow';
  const date = fromDay(day);
  return `in ${daysBetween(today, day)} days, on ${date.getDate()} ${MONTHS[date.getMonth()]}`;
}
