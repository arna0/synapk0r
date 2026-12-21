import { expect, test } from '@playwright/test';

test('without WebGL, IT opens a separate text practice or returns home', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, route => route.abort());
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...options) {
      if (['webgl', 'webgl2', 'experimental-webgl'].includes(type)) return null;
      return getContext.call(this, type, ...options);
    };
  });

  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/?lang=en&module=it', { waitUntil: 'domcontentloaded' });

  const notice = page.locator('#noWebglNotice');
  const practice = notice.getByRole('link', { name: 'Open text-based practice' });
  await expect(notice).toBeVisible();
  await expect(practice).toBeVisible();
  await expect(page.getByRole('dialog', { name: '3D can’t start on this device' })).toBeVisible();
  await expect(practice).toHaveAttribute('href', 'assessment.html?lang=en&profession=it&mode=practice');
  await expect(practice).toBeFocused();
  await expect(page.locator('#introOverlay')).toBeHidden();
  await expect(page.locator('#threeCanvas canvas')).toHaveCount(0);
  expect(await page.evaluate(() => ({
    canvas2d: !!document.createElement('canvas').getContext('2d'),
    renderer: !!renderer,
    scene: !!scene,
    timers: runTimers.size
  }))).toEqual({ canvas2d: true, renderer: false, scene: false, timers: 0 });

  await page.keyboard.press('Tab');
  await expect(notice.getByRole('button', { name: 'Main menu' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(notice).toHaveCount(0);
  await expect(page.locator('#homeScreen')).toBeVisible();

  const itCard = page.locator('.module-card').filter({
    has: page.getByRole('heading', { name: 'IT engineer', exact: true })
  });
  await itCard.getByRole('button', { name: 'Start simulation' }).click();
  await expect(practice).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(page.getByRole('heading', { name: 'Case assessments', exact: true })).toBeVisible();
  await expect(page.locator('#profession')).toHaveValue('it');
  await expect(page.locator('#mode')).toHaveValue('practice');
  await expect(page.locator('#language')).toHaveValue('en');
  await page.locator('#sample').check();
  await page.getByRole('button', { name: 'Start practice', exact: true }).click();
  await expect(page.locator('input[name="answer"]')).toHaveCount(3);
  expect(errors).toEqual([]);
});
