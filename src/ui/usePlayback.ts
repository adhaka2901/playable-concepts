import { useCallback, useEffect, useState } from 'react';
import {
  Easing,
  ReduceMotion,
  cancelAnimation,
  useAnimatedReaction,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { useReduceMotion } from './useReduceMotion';

export interface Playback {
  /** Smooth position, 0 to ticks. Drawings read this on the animation thread. */
  position: SharedValue<number>;
  /** The last whole tick reached. Numbers and captions read this. */
  tick: number;
  playing: boolean;
  finished: boolean;
  play: () => void;
  pause: () => void;
  replay: () => void;
  stepForward: () => void;
  reset: () => void;
}

/**
 * Runs an animation made of whole ticks. With reduced motion switched on it
 * jumps from tick to tick, so every number is still shown but nothing glides.
 */
export function usePlayback(ticks: number, msPerTick: number, startTick: number): Playback {
  const first = Math.min(ticks, Math.max(0, Math.floor(startTick)));
  const position = useSharedValue(first);
  const [tick, setTick] = useState(first);
  const [target, setTarget] = useState<number | null>(null);
  const reduceMotion = useReduceMotion();
  const playing = target !== null;

  useAnimatedReaction(
    () => Math.floor(position.get() + 1e-6),
    (now, before) => {
      if (before !== null && now !== before) scheduleOnRN(setTick, now);
    },
  );

  useEffect(() => {
    if (target === null) return;
    const done = () => setTarget(null);

    if (reduceMotion) {
      const timer = setInterval(() => {
        const next = Math.min(target, Math.floor(position.get() + 1e-6) + 1);
        position.set(next);
        if (next >= target) done();
      }, msPerTick);
      return () => clearInterval(timer);
    }

    position.set(
      withTiming(
        target,
        {
          duration: (target - position.get()) * msPerTick,
          easing: Easing.linear,
          reduceMotion: ReduceMotion.Never,
        },
        (completed) => {
          if (completed) scheduleOnRN(done);
        },
      ),
    );
    return () => cancelAnimation(position);
  }, [target, reduceMotion, msPerTick, position]);

  const jumpTo = useCallback(
    (value: number) => {
      cancelAnimation(position);
      position.set(value);
      setTick(value);
    },
    [position],
  );

  const reset = useCallback(() => {
    setTarget(null);
    jumpTo(0);
  }, [jumpTo]);

  const replay = useCallback(() => {
    jumpTo(0);
    // Restart even when already playing: leave the old run first.
    setTarget(null);
    setTimeout(() => setTarget(ticks), 0);
  }, [jumpTo, ticks]);

  const finished = tick >= ticks && !playing;

  return {
    position,
    tick: Math.min(tick, ticks),
    playing,
    finished,
    play: finished ? replay : () => setTarget(ticks),
    pause: () => setTarget(null),
    replay,
    stepForward: () => setTarget(Math.min(ticks, tick + 1)),
    reset,
  };
}
