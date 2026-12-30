import { createElement, type ComponentType, type ReactElement } from 'react';
import type { SharedValue } from 'react-native-reanimated';

import type { Palette } from '@/theme';

export interface Option {
  id: string;
  label: string;
}

export interface StageProps<S> {
  settings: S;
  /** The last whole tick reached. */
  tick: number;
  /** Smooth position between ticks, for animated parts. */
  position: SharedValue<number>;
}

export interface ControlsProps<S> {
  settings: S;
  onChange: (settings: S) => void;
  disabled: boolean;
}

export interface Readout {
  label: string;
  value: string;
  color?: keyof Palette;
}

export interface RuleLine {
  /** What this line does, in plain words. */
  say: string;
  /** The same thing in symbols. */
  symbols: string;
  /** The same thing with the numbers from Play. */
  numbers: string;
}

/** What a concept folder exports. S is the shape of its controls. */
export interface ConceptSpec<S> {
  id: string;
  title: string;
  tagline: string;
  /** Earlier concepts this one uses, and how. */
  buildsOn: { id: string; how: string }[];
  /** A small drawing on a 100 × 100 canvas, used on the map and the Problem step. */
  Picture: ComponentType;
  /** One string per sentence, 3 at most. */
  problem: string[];
  words: { term: string; meaning: string }[];
  predict: {
    question: string;
    options: Option[];
    correct: string;
    explanation: string;
    /** True when these settings are the ones the question asks about. */
    isTestedBy: (settings: S) => boolean;
  };
  play: {
    /** Starting settings. They must be the ones the question asks about. */
    initial: S;
    /** Checks saved settings. Return null if they are not usable. */
    parse: (raw: unknown) => S | null;
    ticks: (settings: S) => number;
    msPerTick: number;
    Stage: ComponentType<StageProps<S>>;
    Controls: ComponentType<ControlsProps<S>>;
    readouts: (settings: S, tick: number) => Readout[];
    caption: (settings: S, tick: number) => string;
    /** What the drawing takes for granted, shown under it. */
    assumptions: (settings: S) => string;
    /** Things worth trying after the first run. */
    tryNext: string;
  };
  rule: (settings: S, tick: number) => { intro: string; lines: RuleLine[]; takeaway: string };
  code: (settings: S) => { source: string; prints: string };
  review: { question: string; options: Option[]; correct: string; explanation: string };
}

/** One concept with its settings already filled in, so screens never see S. */
export interface Session {
  settings: unknown;
  ticks: number;
  testsGuess: boolean;
  readouts: (tick: number) => Readout[];
  caption: (tick: number) => string;
  assumptions: string;
  rule: (tick: number) => ReturnType<ConceptSpec<unknown>['rule']>;
  code: { source: string; prints: string };
  stage: (tick: number, position: SharedValue<number>) => ReactElement;
  controls: (onChange: (settings: unknown) => void, disabled: boolean) => ReactElement;
}

type Shared = 'id' | 'title' | 'tagline' | 'buildsOn' | 'Picture' | 'problem' | 'words' | 'review';

export interface Concept extends Pick<ConceptSpec<never>, Shared> {
  predict: Omit<ConceptSpec<never>['predict'], 'isTestedBy'>;
  msPerTick: number;
  tryNext: string;
  initial: unknown;
  open: (savedSettings: unknown) => Session;
}

/** Hides S behind functions, so concepts with different controls fit in one list. */
export function defineConcept<S>(spec: ConceptSpec<S>): Concept {
  const { play } = spec;
  return {
    id: spec.id,
    title: spec.title,
    tagline: spec.tagline,
    buildsOn: spec.buildsOn,
    Picture: spec.Picture,
    problem: spec.problem,
    words: spec.words,
    review: spec.review,
    predict: spec.predict,
    msPerTick: play.msPerTick,
    tryNext: play.tryNext,
    initial: play.initial,
    open: (saved) => {
      const settings = play.parse(saved) ?? play.initial;
      return {
        settings,
        ticks: play.ticks(settings),
        testsGuess: spec.predict.isTestedBy(settings),
        readouts: (tick) => play.readouts(settings, tick),
        caption: (tick) => play.caption(settings, tick),
        assumptions: play.assumptions(settings),
        rule: (tick) => spec.rule(settings, tick),
        code: spec.code(settings),
        stage: (tick, position) => createElement(play.Stage, { settings, tick, position }),
        controls: (onChange, disabled) => createElement(play.Controls, { settings, onChange, disabled }),
      };
    },
  };
}

export const asRecord = (raw: unknown): Record<string, unknown> =>
  typeof raw === 'object' && raw !== null ? { ...raw } : {};

export const pick = <T extends number | string>(values: readonly T[], raw: unknown): T | undefined =>
  values.find((value) => value === raw);
