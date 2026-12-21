import { expect, test } from '@playwright/test';

test('a real early stop leaves a short-shot reading on the machine until a new shift', async ({ page }) => {
  // Exercise the actual guided actions without desktop shadow compilation on
  // software WebGL. The restart builds a second room within this same test.
  test.setTimeout(220000);
  await page.setViewportSize({ width: 740, height: 700 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, route => route.abort());
  await page.goto('/?lang=en&module=barista', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Got it, start' }).click({ timeout: 30000 });
  const roomReady = () => page.waitForFunction(() =>
    !!scene.getObjectByName('baristaEnvironment')?.userData.enhancementComplete, undefined, { timeout: 45000 });
  await roomReady();
  const screen = () => page.evaluate(() => {
    const panel = machineObj.getObjectByName('shotDisplay');
    return panel && { mode: panel.userData.mode, texture: panel.material.map.image.toDataURL(), id: panel.uuid };
  });
  const ready = await screen();
  expect(ready.mode).toBe('ready');
  const guide = page.locator('#guidedAction');
  // All four interactions follow the normal guided keyboard/mouse path, not a seeded step or score.
  const step = n => expect.poll(() => page.evaluate(() => state.step), { timeout: 20000 }).toBe(n);
  await guide.click(); await step(1);
  await guide.click();
  const grind = page.getByRole('dialog', { name: 'Grinding' }).getByRole('button', { name: 'Hold' });
  await grind.press('Space', { delay: 350 });
  await step(2);
  await guide.click(); await step(3);
  await guide.click();
  const shot = page.getByRole('dialog', { name: 'Pulling the shot' });
  await expect(shot).toBeVisible();
  expect((await screen()).mode).toBe('brewing');
  await shot.getByRole('button', { name: 'Stop' }).click();
  await step(4);
  const result = await screen();
  expect(result.mode).toBe('under');
  expect(result.texture).not.toBe(ready.texture);
  expect(result.id).toBe(ready.id);
  expect(await page.evaluate(() => state.extractionOutcome)).toBe('under');
  await page.evaluate(() => startBaristaVR());
  await page.waitForFunction(previous => {
    const room = scene.getObjectByName('baristaEnvironment');
    return room?.userData.enhancementComplete && room.getObjectByName('shotDisplay')?.uuid !== previous;
  }, result.id, { timeout: 45000 });
  expect((await screen()).mode).toBe('ready');
  expect(errors).toEqual([]);
});
