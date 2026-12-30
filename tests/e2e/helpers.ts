import { expect, test as base, type Page } from '@playwright/test';

/** Fails any test in which the page logs an error, throws, or fails to load a file. */
export const test = base.extend<{ problems: string[] }>({
  problems: [
    async ({ page }, use) => {
      const problems: string[] = [];
      page.on('console', (m) => m.type() === 'error' && problems.push(`console: ${m.text()}`));
      page.on('pageerror', (e) => problems.push(`exception: ${e.message}`));
      page.on('response', (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
      await use(problems);
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});

export interface Plan {
  id: string;
  title: string;
  guess: string;
  guessIsRight: boolean;
  /** Text shown when the first run ends. */
  ending: RegExp;
  runMs: number;
  /** A line from Rule and from Code that must show the numbers from Play. */
  rule: string;
  code: string;
  answer: string;
}

export const plans: Plan[] = [
  {
    id: 'gradient-descent', title: 'Gradient descent',
    guess: 'Reach the bottom sooner, because the steps are bigger', guessIsRight: false,
    ending: /It flies off/, runMs: 5_000, rule: '1.1 × 8.64 = 9.5', code: 'learning_rate = 1.1',
    answer: 'Lower the learning rate',
  },
  {
    id: 'backpropagation', title: 'Backpropagation',
    guess: 'Weight 2, next to the output', guessIsRight: true,
    ending: /The loss goes from 4 to 0.29/, runMs: 22_000, rule: '12 × 2 = 24', code: 'w1 correction = 24.00',
    answer: 'Each correction is worked out from the one just after it',
  },
  {
    id: 'vanishing-gradients', title: 'Vanishing gradients',
    guess: 'About 0.1%', guessIsRight: true,
    ending: /layer 1 gets 0\.10%/, runMs: 10_000, rule: '0.25 × 0.25 × 0.25 × 0.25 × 0.25 = 0.10%', code: 'layer 1: 0.10%',
    answer: 'Switch to ReLU, and keep the neurons on',
  },
];

export const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

export async function openPlay(page: Page, plan: Plan) {
  await page.goto('./');
  await page.getByRole('link', { name: plan.title }).click();
  await button(page, 'Next: Predict').click();
  await expect(button(page, 'Next: Play')).toBeDisabled();
  await page.getByRole('radio', { name: plan.guess }).click();
  await button(page, 'Next: Play').click();
}

/** Nothing scrolls sideways, and every control is at least 44 × 44. */
export async function checkLayout(page: Page) {
  const report = await page.evaluate(() => ({
    sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    small: [...document.querySelectorAll('[role=button],[role=radio],[role=link],a')]
      .map((node) => ({ name: node.getAttribute('aria-label') ?? node.textContent, box: node.getBoundingClientRect() }))
      .filter(({ box }) => box.width > 0 && (box.width < 44 || box.height < 44))
      .map(({ name, box }) => `${name}: ${box.width}x${box.height}`),
  }));
  expect(report).toEqual({ sideways: 0, small: [] });
}

export { expect };
