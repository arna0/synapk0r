import { expect, test } from '@playwright/test';

test('incident wall is legible at portrait spawn and shares the original monitor interaction', async ({ page }) => {
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, route => route.abort());
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?lang=en&module=it', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Got it, start' }).click();
  await page.waitForFunction(() => scene?.getObjectByName('itEnvironment')?.userData.enhancementComplete);
  const result = await page.evaluate(() => {
    const wall = scene.getObjectByName('itWallDashboard');
    if (!wall) return null;
    const target = interactiveObjects.find(object => object.name === 'monitorDash');
    const desk = target.children.find(object => object !== wall && object.material?.map === itDashScreen.tex);
    const center = wall.getWorldPosition(new THREE.Vector3());
    // Test the production pick list at a reachable spot without moving the camera.
    const eye = new THREE.Vector3(0, player.baseEyeHeight, player.minZ);
    const hit = new THREE.Raycaster(eye, center.clone().sub(eye).normalize(), 0, 2.5)
      .intersectObjects(interactiveObjects, true)[0]?.object;
    updateItEnvironment(0);
    const redAtRest = itAlarmLight.intensity;
    updateItEnvironment(Math.PI / 10);
    const steadyAlert = redAtRest > 0 && redAtRest === itAlarmLight.intensity;
    const size = wall.geometry.parameters;
    const corners = [[-1, 1], [1, -1]].map(([x, y]) =>
      wall.localToWorld(new THREE.Vector3(x * size.width / 2, y * size.height / 2, 0)).project(camera).toArray());
    const rect = document.getElementById('viewportWrap').getBoundingClientRect();
    const bottomOfGuide = document.getElementById('guidePanel').getBoundingClientRect().bottom;
    return { steadyAlert, picked: hit === wall && wall.parent === target, shared: !!desk && wall.material.map === itDashScreen.tex,
      x: corners.map(c => c[0]), top: rect.top + (1 - corners[0][1]) * rect.height / 2, bottomOfGuide,
      targets: interactiveObjects.map(x => x.name).sort() };
  });
  expect(result, 'the real incident wall is present').not.toBeNull();
  expect(result.steadyAlert, 'reduced motion keeps the red beacon visible without flashing').toBe(true);
  expect(result.picked).toBe(true);
  expect(result.shared).toBe(true);
  // Most of the portrait width, but neither end of the dashboard is clipped.
  expect(result.x[0]).toBeGreaterThan(-1);
  expect(result.x[1]).toBeLessThan(1);
  expect(result.x[1] - result.x[0]).toBeGreaterThan(1.3);
  expect(result.top).toBeGreaterThan(result.bottomOfGuide);
  expect(result.targets).toEqual(['monitorDash', 'patchCable', 'serverDb', 'terminal']);
});
