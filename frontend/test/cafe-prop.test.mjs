import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const js = name => readFileSync(new URL(name, import.meta.url), 'utf8');
const propPath = '../models/kaykit-dishrack.js';
function fixture() {
  const scripts = [];
  const ctx = vm.createContext({
    document: {
      getElementById: () => ({ classList: { contains: () => true } }),
      createElement: () => ({ remove() {} }),
      head: { appendChild: script => scripts.push(script) }
    },
    currentProfession: 'barista',
    requestSceneFrame() {},
    createTextTexture: () => null,
  });
  const run = source => vm.runInContext(source, ctx);
  run('globalThis.window = globalThis');
  run(js('../vendor/three.min.js'));
  run(js('../js/graphics.js'));
  run('globalThis.scene = new THREE.Scene()');
  const room = module => {
    const group = new ctx.THREE.Group();
    group.name = module + 'Environment';
    ctx.scene.add(group);
    ctx.dressRoom(module, group);
    return group;
  };
  return { scripts, room, ctx, load: () => run(js(propPath)) };
}
const settle = () => new Promise(resolve => setImmediate(resolve));

test('only the café requests the local model; one material and textured vertex colors fit the prop budget', async () => {
  const { scripts, room, load } = fixture();
  assert.equal(scripts.length, 0, 'no homepage prefetch');
  room('it');
  assert.equal(scripts.length, 0);
  const cafe = room('barista');
  assert.equal(scripts.length, 1);
  assert.equal(scripts[0].src, 'models/kaykit-dishrack.js');
  load(); scripts[0].onload(); await settle();
  const mesh = cafe.getObjectByName('cafeDishRack');
  assert.ok(mesh?.isMesh);
  assert.equal(mesh.geometry.index.count / 3, 880);
  assert.ok(mesh.geometry.attributes.position.count <= 1020);
  assert.equal(mesh.geometry.attributes.position.count, mesh.geometry.attributes.color.count);
  assert.ok(new Set(mesh.geometry.attributes.color.array).size > 12, 'baked atlas is not a flat tint');
  assert.ok(mesh.material.vertexColors && !Array.isArray(mesh.material) && !mesh.material.map);
  assert.ok(mesh.userData.gfxDone && !mesh.castShadow, 'no generic noise or extra shadow pass');
  mesh.geometry.computeBoundingBox();
  assert.equal(mesh.geometry.boundingBox.min.y, 0);
  assert.ok(mesh.geometry.boundingBox.max.y > 1.09);
  assert.ok(Buffer.byteLength(js(propPath)) <= 52 * 1024);
});

test('a delayed load never adds meshes to a detached room; a new café gets its own disposable geometry', async () => {
  const { scripts, room, ctx, load } = fixture();
  const old = room('barista');
  ctx.scene.remove(old);
  const current = room('barista');
  assert.equal(scripts.length, 1, 'in-flight request is shared');
  load(); scripts[0].onload(); await settle();
  assert.equal(old.getObjectByName('cafeDishRack'), undefined);
  const mounted = current.getObjectByName('cafeDishRack');
  assert.ok(mounted);
  ctx.scene.remove(current);
  const next = room('barista');
  await settle();
  assert.equal(scripts.length, 1, 'later visits reuse decoded CPU data only');
  assert.notEqual(next.getObjectByName('cafeDishRack')?.geometry, mounted.geometry);
});

test('missing or corrupted prop leaves the café usable, then retries on a new visit', async () => {
  const { scripts, room, ctx, load } = fixture();
  const a = room('barista');
  scripts[0].onerror(); await settle();
  assert.equal(a.getObjectByName('cafeDishRack'), undefined);
  assert.ok(a.getObjectByName('roomDetails').children.length > 10, 'original scene remains intact');
  ctx.scene.remove(a);
  const b = room('barista');
  load();
  ctx.SynapKorDishRackData.i[0] = 65000;
  scripts[1].onload(); await settle();
  assert.equal(b.getObjectByName('cafeDishRack'), undefined, 'out-of-range index rejected');
  ctx.scene.remove(b);
  const c = room('barista');
  load(); scripts[2].onload(); await settle();
  assert.ok(c.getObjectByName('cafeDishRack'));
});
