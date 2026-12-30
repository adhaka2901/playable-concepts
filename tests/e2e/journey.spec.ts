import { button, checkLayout, expect, openPlay, plans, test } from './helpers';

test('finish all 3 concepts, reload, and progress is still there', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByText('0 of 3 concepts finished')).toBeVisible();
  await expect(page.getByText('Coming later')).toBeVisible();
  await checkLayout(page);

  for (const [i, plan] of plans.entries()) {
    await openPlay(page, plan);
    await checkLayout(page);

    await button(page, 'Play').click();
    await expect(button(page, 'Pause')).toBeVisible();
    await expect(page.getByText(plan.ending).first()).toBeVisible({ timeout: plan.runMs });
    await expect(page.getByText(plan.guessIsRight ? 'Your guess was right' : 'Your guess was different')).toBeVisible();

    await button(page, 'Next: Rule').click();
    await expect(page.getByText(plan.rule)).toBeVisible();
    await checkLayout(page);

    // Leaves off here: a reload must come back to the same step with the same numbers.
    await page.reload();
    await expect(page.getByText(plan.rule)).toBeVisible();

    await button(page, 'Next: Code').click();
    await expect(page.getByText(plan.code)).toBeVisible();
    await checkLayout(page);

    await button(page, 'Next: Review').click();
    await page.getByRole('radio', { name: plan.answer }).click();
    await checkLayout(page);
    await button(page, 'Check answer').click();
    await expect(page.getByText('This question comes back tomorrow.')).toBeVisible();

    await button(page, 'Back to the map').first().click();
    await expect(page.getByText(`${i + 1} of 3 concepts finished`)).toBeVisible();
  }

  await page.reload();
  await expect(page.getByText('3 of 3 concepts finished')).toBeVisible();
  await expect(page.getByText('Finished, next review tomorrow')).toHaveCount(3);
});

test('reviews come due after 1, 3 and 7 days, and a wrong answer goes back to 1 day', async ({ page }) => {
  const plan = plans[0]!;
  await page.clock.install({ time: new Date('2027-03-01T10:00:00-05:00') });
  await page.goto('./');
  await page.evaluate(() => {
    localStorage.setItem('playable-concepts/progress', JSON.stringify({
      version: 1,
      concepts: { 'gradient-descent': { step: 5, furthest: 5, guess: 'faster', guessChecked: true, play: null, review: { stage: 0, due: '2027-03-02' } } },
    }));
  });

  const reviewOn = async (day: string, answer: string, next: string) => {
    await page.clock.setSystemTime(new Date(`2027-${day}T09:00:00-05:00`));
    await page.goto('./');
    await button(page, 'Review gradient descent').click();
    await page.getByRole('radio', { name: answer }).click();
    await button(page, 'Check answer').click();
    await expect(page.getByText(next, { exact: true })).toBeVisible();
  };

  await page.goto('./');
  await expect(page.getByText('Nothing today. Gradient descent comes up tomorrow.')).toBeVisible();
  await reviewOn('03-02', plan.answer, 'This question comes back in 3 days, on 5 March.');
  await reviewOn('03-05', plan.answer, 'This question comes back in 7 days, on 12 March.');
  await reviewOn('03-12', 'Raise the learning rate', 'This question comes back tomorrow.');
  await reviewOn('03-13', plan.answer, 'This question comes back in 3 days, on 16 March.');
  await reviewOn('03-16', plan.answer, 'This question comes back in 7 days, on 23 March.');
  await reviewOn('03-23', plan.answer, 'You have passed all three reviews. This one is done.');
});

test('the controls change the run, and the numbers follow', async ({ page }) => {
  await openPlay(page, plans[2]!);
  // The assumptions must be on screen without scrolling.
  await expect(page.getByText('We assume every weight is 1')).toBeInViewport({ ratio: 1 });
  await expect(page.getByText('now 0.')).toBeVisible();

  const drawing = page.getByRole('img').first();
  const stepTo = async (n: number) => {
    for (let i = 0; i < n; i += 1) {
      await button(page, 'One step').click();
      await expect(page.getByText(`${i + 1} of ${n}`)).toBeVisible();
    }
  };
  await stepTo(5);
  for (const share of ['25%', '6.25%', '1.56%', '0.39%', '0.10%']) await expect(drawing.getByText(share, { exact: true })).toBeVisible();

  await page.getByRole('radio', { name: 'ReLU' }).click();
  await expect(page.getByText('0 of 5')).toBeVisible();
  await stepTo(5);
  await expect(drawing.getByText('0%', { exact: true })).toHaveCount(5);

  await button(page, 'Raise neuron input').click();
  await button(page, 'Lower layers').click();
  await stepTo(4);
  // The loss itself plus 4 layers.
  await expect(drawing.getByText('100%', { exact: true })).toHaveCount(5);
});

test('the ball glides, pauses in place, and replays from the start', async ({ page }) => {
  await openPlay(page, plans[0]!);
  const ball = page.getByRole('img').first().locator('circle').last();
  const x = async () => Number(await ball.getAttribute('cx'));
  const start = await x();

  await button(page, 'Play').click();
  const seen = new Set<number>();
  for (let i = 0; i < 12; i += 1) {
    seen.add(await x());
    await page.waitForTimeout(60);
  }
  expect(seen.size).toBeGreaterThan(6);

  await button(page, 'Pause').click();
  await page.waitForTimeout(100);
  const paused = await x();
  expect(paused).not.toBe(start);
  await page.waitForTimeout(400);
  expect(await x()).toBe(paused);

  await button(page, 'Replay').click();
  await expect(page.getByText(/It flies off/).first()).toBeVisible({ timeout: 6_000 });
});

test('works with the keyboard alone', async ({ page }) => {
  await page.goto('./');
  const focusOn = async (name: RegExp) => {
    await expect(page.getByLabel(name).filter({ visible: true }).first()).toBeEnabled();
    for (let i = 0; i < 40; i += 1) {
      await page.keyboard.press('Tab');
      const label = await page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? '');
      if (name.test(label)) return;
    }
    throw new Error(`Tab never reached ${name}`);
  };
  await focusOn(/^Gradient descent/);
  await page.keyboard.press('Enter');
  await focusOn(/^Next: Predict/);
  await page.keyboard.press('Space');
  await focusOn(/^Reach the bottom sooner/);
  await page.keyboard.press('Space');
  await expect(page.getByRole('radio', { name: /^Reach the bottom/ })).toBeChecked();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('radio', { name: /^Jump over/ })).toBeChecked();
  await expect(page.getByRole('radio', { name: /^Jump over/ })).toBeFocused();
  await focusOn(/^Next: Play/);
  // The focus ring must be visible.
  const outline = await page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle);
  expect(outline).not.toBe('none');
  await page.keyboard.press('Enter');
  await focusOn(/^Play$/);
  await page.keyboard.press('Space');
  await expect(page.getByText('Your guess was right')).toBeVisible({ timeout: 8_000 });
  await focusOn(/^Lower learning rate/);
  await page.keyboard.press('Enter');
  await expect(page.getByText('0 of 12')).toBeVisible();
});

test('reduced motion jumps between steps instead of gliding', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openPlay(page, plans[0]!);
  const ball = page.getByRole('img').first().locator('circle').last();
  await button(page, 'Play').click();
  const seen = new Set<string | null>();
  for (let i = 0; i < 60; i += 1) {
    seen.add(await ball.getAttribute('cx'));
    await page.waitForTimeout(70);
  }
  await expect(page.getByText('Your guess was different')).toBeVisible();
  // Four steps from the start: five resting places and nothing between them.
  expect(seen.size).toBeLessThanOrEqual(5);
  expect(seen.size).toBeGreaterThan(2);
});

test('a concept link opens directly and survives a refresh', async ({ page }) => {
  for (const plan of plans) {
    const response = await page.goto(`./concept/${plan.id}`);
    expect(response?.status()).toBe(200);
    await expect(page.getByText('Why we need it')).toBeVisible();
    await page.reload();
    await expect(page.getByText(plan.title, { exact: true }).first()).toBeVisible();
  }
});

test('an unknown address offers the way back', async ({ page, problems }) => {
  await page.goto('./concept/nope');
  await expect(button(page, 'Open the map')).toBeVisible();
  if (process.env.SITE_FOLDER) {
    // GitHub Pages answers an unknown address with status 404. That one is right, and nothing else is.
    expect(problems.filter((p) => p.includes('/concept/nope') || p.includes('status of 404'))).toEqual(problems);
    expect(problems.length).toBeLessThanOrEqual(2);
    problems.length = 0;
  }
  await button(page, 'Open the map').click();
  await expect(page.getByText('0 of 3 concepts finished')).toBeVisible();
});
