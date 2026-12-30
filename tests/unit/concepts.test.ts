import { readdirSync } from 'node:fs';
import { concepts } from '@/concepts/registry';
import { upcoming } from '@/concepts/upcoming';
import { forward, update } from '@/math/backprop';
import { LEARNING_RATES, outcome, run } from '@/math/gradientDescent';
import { formatPercent } from '@/math/format';
import { correctionLeft } from '@/math/vanishing';
import { SECOND_WEIGHTS, TARGETS, network } from '@/concepts/backpropagation/settings';

describe('every concept', () => {
  it('is on the map in the approved order, with 7 coming later', () => {
    expect(concepts.map((c) => c.id)).toEqual(['gradient-descent', 'backpropagation', 'vanishing-gradients']);
    expect(upcoming).toHaveLength(7);
  });

  it('lives in a folder named after its id, which the GitHub Pages build relies on', () => {
    const folders = readdirSync('src/concepts', { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
    expect(folders.sort()).toEqual(concepts.map((c) => c.id).sort());
  });

  it('only builds on concepts that come before it', () => {
    const seen = new Set<string>();
    for (const concept of [...concepts, ...upcoming]) {
      concept.buildsOn.forEach(({ id }) => expect(seen).toContain(id));
      expect(seen).not.toContain(concept.id);
      seen.add(concept.id);
    }
  });

  describe.each(concepts.map((c) => [c.id, c] as const))('%s', (_id, concept) => {
    it('states the problem in 3 sentences at most', () => {
      expect(concept.problem.length).toBeLessThanOrEqual(3);
      concept.problem.forEach((sentence) => expect(sentence.match(/[.!?](\s|$)/g)).toHaveLength(1));
    });

    it('has a real right answer in both questions', () => {
      for (const q of [concept.predict, concept.review]) {
        expect(q.options.map((o) => o.id)).toContain(q.correct);
        expect(new Set(q.options.map((o) => o.id)).size).toBe(q.options.length);
      }
    });

    it('starts Play on the settings the question asks about', () => {
      expect(concept.open(null).testsGuess).toBe(true);
    });

    it('keeps code short enough to read on a phone', () => {
      const { source, prints } = concept.open(null).code;
      for (const line of `${source}\n${prints}`.split('\n')) expect(line.length).toBeLessThanOrEqual(44);
    });

    it('survives unusable saved settings', () => {
      for (const bad of [undefined, 'x', 3, {}, { learningRate: 99 }, { layers: -1 }]) {
        expect(concept.open(bad).settings).toEqual(concept.initial);
      }
    });

    it('has words and numbers for every tick', () => {
      const session = concept.open(null);
      for (let tick = 0; tick <= session.ticks; tick += 1) {
        const all = [session.caption(tick), ...session.readouts(tick).map((r) => r.value), JSON.stringify(session.rule(tick))].join(' ');
        expect(all).not.toMatch(/NaN|undefined|Infinity/);
      }
    });
  });
});

describe('the predicted answers agree with the math', () => {
  it('gradient descent at 1.1 escapes', () => {
    expect(concepts[0]!.predict.correct).toBe(outcome(run(1.1)));
  });

  it('five sigmoid layers leave about a tenth of a percent', () => {
    expect(concepts[2]!.predict.correct).toBe('tenth');
    expect(formatPercent(correctionLeft('sigmoid', 5, 0)[4]!)).toBe('0.10%');
  });

  it('the learning rate buttons do what their hint says', () => {
    expect([0.01, 0.3, 0.9].map((lr) => outcome(run(lr)))).toEqual(['crawls', 'settles', 'overshoots']);
    expect(LEARNING_RATES).toEqual(expect.arrayContaining([0.01, 0.3, 0.9, 1.1]));
  });

  it('one backpropagation update never raises the loss, for any setting you can pick', () => {
    for (const w2 of SECOND_WEIGHTS) {
      for (const target of TARGETS) {
        const net = network({ w2, target });
        expect(forward(update(net)).loss).toBeLessThanOrEqual(forward(net).loss);
      }
    }
  });
});
