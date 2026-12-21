import { expect, test } from '@playwright/test';

test('a patient’s speech does not follow the player into the café', async ({ page }) => {
  // Two cold software-rendered rooms can take longer than a single-room test.
  test.setTimeout(120_000);
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, route => route.abort());
  await page.goto('/?lang=en&module=doctor', { waitUntil: 'domcontentloaded' });
  const start = page.getByRole('button', { name: 'Got it, start' });
  await start.click();
  const bubble = page.locator('.npc-bubble');
  await expect(bubble).toContainText(/doctor|cough/i, { timeout: 30_000 });

  const exit = page.getByRole('button', { name: /Back to menu|✕/ }).first();
  const marker = 'A line from the previous room';
  await exit.evaluate((button, line) => {
    const el = document.querySelector('.npc-bubble');
    window.npcSwitchTrace = { sawCustomer: false, showedOldLine: false };
    // Observe every DOM update: checking only after the customer's greeting
    // would miss old speech that flashed while the customer was walking.
    new MutationObserver(() => {
      if (NPC.module !== 'barista' || el.style.display === 'none') return;
      window.npcSwitchTrace.sawCustomer = true;
      if (el.textContent === line) window.npcSwitchTrace.showedOldLine = true;
    }).observe(el, { attributes: true, childList: true, characterData: true, subtree: true });
    // Keep the line live across slow WebGL startup, right up to the real exit.
    button.addEventListener('click', () => npcSay(line, 180_000), { capture: true, once: true });
  }, marker);
  await exit.click();
  await expect(page.locator('#homeScreen')).toBeVisible();
  await page.locator('article').filter({ has: page.getByRole('heading', { name: 'Barista', exact: true }) })
    .getByRole('button').click();
  await start.click();

  await page.waitForFunction(() => NPC.module === 'barista' && NPC.obj?.parent, null, { timeout: 30_000 });
  // The first real display update, regardless of GPU speed, must not revive
  // the patient's line. The observer also remembers any flash before this point.
  await page.evaluate(() => npcTick(0));
  expect(await page.evaluate(() => window.npcSwitchTrace.showedOldLine)).toBe(false);
  // Drive the customer's ordinary walk/arrival callback rather than waiting
  // for dozens of costly software-rendered frames in CI.
  await page.evaluate(() => {
    for (let i = 0; i < 100 && NPC.state === 'walking'; i++) npcTick(0.05);
  });
  await expect(bubble).toContainText(/iced oat latte/i);
  await expect(bubble).toBeVisible();
  expect(await page.evaluate(() => window.npcSwitchTrace.sawCustomer)).toBe(true);
});
