import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

test('switching roles clears the old speech and reaction on the reused character', async () => {
  let now = 100;
  const viewport = { clientWidth: 800, clientHeight: 600, appendChild() {} };
  const game = { classList: { contains: name => name === 'active' } };
  const ctx = vm.createContext({
    document: {
      getElementById: id => ({ viewportWrap: viewport, gameScreen: game })[id],
      createElement: () => ({ style: {}, dataset: {}, querySelector: () => ({}) }),
    },
    performance: { now: () => now }, setInterval() {}, T: (_, en) => en,
  });
  const run = source => vm.runInContext(source, ctx);
  run('var window = globalThis, self = globalThis, runNumber = 1');
  for (const file of ['vendor/three.min.js', 'js/characters.js', 'js/npc.js']) {
    run(readFileSync(new URL('../' + file, import.meta.url), 'utf8'));
  }
  run('var scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, 4/3, .1, 50); camera.position.set(0, 1, 4); camera.updateMatrixWorld()');
  await run("npcShow('doctor', { role: 'Patient', sit: true, at: [0, 0] })");
  run("npcMood(-0.1, 'shake'); npcSay('First line', 5000); npcTick(0.016)");
  const bubble = run('NPC.bubble');
  assert.equal(bubble.style.display, '');
  assert.equal(bubble.textContent, 'First line');

  run('npcHide(); runNumber++');
  assert.equal(bubble.style.display, 'none');
  await run("npcShow('safety', { role: 'Colleague', at: [0, 0] })");
  run('npcTick(0.016)');
  assert.equal(bubble.style.display, 'none', 'an unexpired line must not reappear on the next role');
  assert.equal(bubble.textContent, '');
  assert.ok(run('NPC.bones.neck.rotation.x === NPC.bones.neck.userData.base.x'), 'the previous shake must not carry over');
  run("npcSay('Second line', 50); npcTick(0.016)");
  assert.equal(bubble.style.display, '');
  assert.equal(bubble.textContent, 'Second line');
  now += 50;
  run('npcTick(0.016)');
  assert.equal(bubble.style.display, 'none');
});
