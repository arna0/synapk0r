import { expect, test } from '@playwright/test';

test('the optional décor stays off the homepage, retries a failed request and cannot intercept tasks', async ({ page }) => {
  test.setTimeout(120000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, route => route.abort());
  let attempts = 0;
  await page.route('**/models/kaykit-dishrack.js', route => ++attempts === 1 ? route.abort() : route.continue());
  await page.goto('/?lang=en', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#homeScreen')).toBeVisible();
  expect(attempts).toBe(0);
  await page.evaluate(() => startBaristaVR());
  await expect.poll(() => page.evaluate(() => !!scene?.getObjectByName('baristaEnvironment')?.userData.enhancementComplete), { timeout: 45000 }).toBe(true);
  expect(attempts).toBe(1);
  expect(await page.evaluate(() => !scene.getObjectByName('cafeDishRack') && interactiveObjects.length > 0 && renderer.info.render.frame > 0)).toBe(true);
  await page.evaluate(() => { exitToHome(); startBaristaVR(); });
  await expect.poll(() => page.evaluate(() => {
    const prop = scene?.getObjectByName('cafeDishRack');
    return !!prop && prop.geometry.index.count === 2640 && !Array.isArray(prop.material) &&
      !interactiveObjects.some(root => root.getObjectById(prop.id));
  }), { timeout: 45000 }).toBe(true);
  expect(attempts).toBe(2);
  expect(errors).toEqual([]);
});
