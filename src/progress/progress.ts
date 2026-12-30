import { answerReview, type Day, type ReviewState } from '@/math/review';

export const STEPS = ['Problem', 'Predict', 'Play', 'Rule', 'Code', 'Review'] as const;
export const LAST_STEP = STEPS.length - 1;
export const REVIEW_STEP = LAST_STEP;

export interface SavedPlay {
  settings: unknown;
  tick: number;
}

export interface ConceptProgress {
  /** Where to resume, 0 to 5. */
  step: number;
  /** The furthest step opened so far. */
  furthest: number;
  guess: string | null;
  /** True once the animation has tested the guess. The guess is fixed from then on. */
  guessChecked: boolean;
  play: SavedPlay | null;
  review: ReviewState | null;
}

export type Progress = Readonly<Record<string, ConceptProgress>>;

export const NEW_CONCEPT: ConceptProgress = {
  step: 0, furthest: 0, guess: null, guessChecked: false, play: null, review: null,
};

export function progressFor(progress: Progress, id: string): ConceptProgress {
  return progress[id] ?? NEW_CONCEPT;
}

export function isFinished(concept: ConceptProgress): boolean {
  return concept.review !== null;
}

export function goToStep(concept: ConceptProgress, step: number): ConceptProgress {
  const target = Math.min(LAST_STEP, Math.max(0, step));
  return { ...concept, step: target, furthest: Math.max(concept.furthest, target) };
}

export function recordAnswer(concept: ConceptProgress, correct: boolean, today: Day): ConceptProgress {
  return { ...concept, review: answerReview(concept.review, correct, today) };
}

const VERSION = 1;

export function serialize(progress: Progress): string {
  return JSON.stringify({ version: VERSION, concepts: progress });
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const stepOr0 = (value: unknown): number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= LAST_STEP ? value : 0;

function parseReview(value: unknown): ReviewState | null {
  if (!isRecord(value) || typeof value.stage !== 'number') return null;
  if (value.due === null) return { stage: value.stage, due: null };
  return typeof value.due === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.due)
    ? { stage: value.stage, due: value.due }
    : null;
}

function parseConcept(value: unknown): ConceptProgress {
  if (!isRecord(value)) return NEW_CONCEPT;
  const step = stepOr0(value.step);
  return {
    step,
    furthest: Math.max(step, stepOr0(value.furthest)),
    guess: typeof value.guess === 'string' ? value.guess : null,
    guessChecked: value.guessChecked === true,
    play:
      isRecord(value.play) && typeof value.play.tick === 'number'
        ? { settings: value.play.settings, tick: value.play.tick }
        : null,
    review: parseReview(value.review),
  };
}

/** Anything unreadable becomes a fresh start instead of a crash. */
export function parse(text: string | null): Progress {
  if (text === null) return {};
  try {
    const data: unknown = JSON.parse(text);
    if (!isRecord(data) || data.version !== VERSION || !isRecord(data.concepts)) return {};
    return Object.fromEntries(Object.entries(data.concepts).map(([id, c]) => [id, parseConcept(c)]));
  } catch {
    return {};
  }
}
