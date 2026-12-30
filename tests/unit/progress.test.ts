import { NEW_CONCEPT, goToStep, isFinished, parse, recordAnswer, serialize } from '@/progress/progress';
import { describeDay } from '@/progress/useToday';

describe('progress', () => {
  it('remembers the furthest step when you go back', () => {
    const there = goToStep(NEW_CONCEPT, 3);
    expect(goToStep(there, 1)).toMatchObject({ step: 1, furthest: 3 });
    expect(goToStep(there, 99).step).toBe(5);
  });

  it('comes back the same after saving', () => {
    const concept = recordAnswer(
      { ...goToStep(NEW_CONCEPT, 5), guess: 'a', guessChecked: true, play: { settings: { layers: 4 }, tick: 2 } },
      true, '2026-01-10',
    );
    expect(isFinished(concept)).toBe(true);
    expect(parse(serialize({ x: concept }))).toEqual({ x: concept });
  });

  it.each([null, '', 'not json', '[]', '{"version":9,"concepts":{}}', '{"version":1}'])('reads %p as a fresh start', (text) => {
    expect(parse(text)).toEqual({});
  });

  it('repairs a damaged concept instead of crashing', () => {
    const text = JSON.stringify({ version: 1, concepts: { x: { step: 40, review: { stage: 1, due: 'soon' } }, y: 3 } });
    expect(parse(text)).toEqual({ x: NEW_CONCEPT, y: NEW_CONCEPT });
  });

  it('describes days in plain words', () => {
    expect(describeDay('2026-01-10', '2026-01-10')).toBe('today');
    expect(describeDay('2026-01-11', '2026-01-10')).toBe('tomorrow');
    expect(describeDay('2026-01-13', '2026-01-10')).toBe('in 3 days, on 13 January');
  });
});
