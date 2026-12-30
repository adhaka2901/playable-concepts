import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/** Follows the system setting, including changes made while the app is open. */
export function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    let current = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((on) => current && setReduce(on));
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => {
      current = false;
      subscription.remove();
    };
  }, []);
  return reduce;
}
