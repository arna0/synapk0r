import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, route => route.abort());
});

test('home demo requests no video before opening, and Escape unloads it and restores focus', async ({ page }) => {
  const requests = [];
  page.on('request', req => { if (new URL(req.url()).pathname.endsWith('/demo.mp4')) requests.push(req.url()); });
  await page.goto('/?lang=en', { waitUntil: 'load' });
  const open = page.getByRole('button', { name: 'Watch demo · 60 sec' });
  await expect(open).toBeVisible();
  await expect(page.getByRole('link', { name: 'Choose a profession' })).toBeVisible();
  const player = page.locator('#homeDemoVideo');
  expect(await player.getAttribute('src')).toBeNull();
  expect(requests).toEqual([]);
  await open.focus();
  const initialScroll = await page.locator('#homeScreen').evaluate(el => el.scrollTop);
  const media = page.waitForResponse(response => new URL(response.url()).pathname.endsWith('/docs/demo.mp4'));
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'IT shift: demo' });
  await expect(dialog).toBeVisible();
  expect((await media).ok()).toBeTruthy();
  await expect(dialog.getByRole('button', { name: 'Close demo' })).toBeFocused();
  expect(await player.evaluate(video => video.paused && !video.autoplay && video.controls)).toBeTruthy();
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(open).toBeFocused();
  await expect(player).not.toHaveAttribute('src', /.+/);
  expect(await player.evaluate(video => video.paused)).toBeTruthy();
  expect(await page.locator('#homeScreen').evaluate(el => el.scrollTop)).toBe(initialScroll);
});

for (const [lang, opener, tryIT, intro] of [
  ['ru', 'Посмотреть демо · 60 с', 'Пройти IT-сценарий', 'Дежурство IT-инженера'],
  ['kk', 'Демоны көру · 60 с', 'IT-сценарийді бастау', /IT.?инженер.*кезекшілігі/],
  ['en', 'Watch demo · 60 sec', 'Try the IT scenario', 'IT engineer on call'],
]) {
  test('demo leads into the same localized IT scenario: ' + lang, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/?lang=' + lang, { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: opener }).click();
    const dialog = page.getByRole('dialog');
    const cta = dialog.getByRole('button', { name: tryIT });
    await expect(cta).toBeInViewport({ ratio: 1 });
    expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBeTruthy();
    await cta.click();
    await expect(dialog).not.toBeVisible();
    await expect(page.locator('#introTitle')).toHaveText(intro);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
  });
}

test('unavailable media has a text alternative and download without blocking the IT shift', async ({ page }) => {
  await page.route('**/docs/demo.mp4', route => route.abort());
  await page.goto('/?lang=en', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Watch demo · 60 sec' }).click();
  const dialog = page.getByRole('dialog', { name: 'IT shift: demo' });
  await expect(dialog.getByText(/An online store is down/)).toBeVisible();
  await expect(dialog.getByRole('status')).toContainText('The video could not be played.');
  await expect(dialog.getByRole('link', { name: 'Download video' })).toHaveAttribute('href', '../docs/demo.mp4');
  await expect(dialog.getByRole('button', { name: 'Try the IT scenario' })).toBeEnabled();
});
