import { button, expect, openPlay, plans, test } from './helpers';

/** Saves pictures to screenshots/ for a person to look at. */
for (const colorScheme of ['light', 'dark'] as const) {
  test(`screenshots in ${colorScheme}`, async ({ page }, info) => {
    await page.emulateMedia({ colorScheme });
    const size = info.project.name.split(' ')[0];
    const shot = async (name: string) => {
      await page.waitForTimeout(300);
      await page.screenshot({ path: `screenshots/${size}-${colorScheme}-${name}.png` });
    };
    /** Makes the window as tall as the content, so nothing hides below the fold. */
    const fullShot = async (name: string) => {
      const viewport = page.viewportSize()!;
      const extra = await page.evaluate(() =>
        Math.max(0, ...[...document.querySelectorAll('*')]
          .filter((n) => getComputedStyle(n).overflowY === 'auto' && n.clientHeight > 200)
          .map((n) => n.scrollHeight - n.clientHeight)));
      await page.setViewportSize({ width: viewport.width, height: viewport.height + extra });
      await shot(name);
      await page.setViewportSize(viewport);
    };

    await page.goto('./');
    await expect(page.getByText('0 of 3 concepts finished')).toBeVisible();
    await fullShot('home-new');
    for (const plan of plans) {
      await openPlay(page, plan);
      await shot(`${plan.id}-play-start`);
      await button(page, 'Play').click();
      await page.waitForTimeout(plan.runMs * 0.4);
      await shot(`${plan.id}-play-middle`);
      await expect(page.getByText(plan.ending).first()).toBeVisible({ timeout: plan.runMs });
      await fullShot(`${plan.id}-play-end`);
      for (const step of ['Rule', 'Code', 'Review']) {
        await button(page, `Next: ${step}`).click();
        await fullShot(`${plan.id}-${step.toLowerCase()}`);
      }
      if (plan.id === 'vanishing-gradients') break;
      await page.getByRole('radio', { name: plan.answer }).click();
      await button(page, 'Check answer').click();
    }
    await page.goto('./');
    await expect(page.getByText('2 of 3 concepts finished')).toBeVisible();
    await fullShot('home-progress');
  });
}
