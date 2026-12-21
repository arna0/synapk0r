import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';

const source = readFileSync(new URL('../js/barista.js', import.meta.url), 'utf8');

test('the machine shows only the accepted shot result and redraws it in the selected language', () => {
  let lang = 1, finishPull, drawn = [], uploadCount = 0, languageChanged;
  const pen = {
    fillRect(x,y) { if (x === 0 && y === 0) drawn = []; }, fillText(s) { drawn.push(s); },
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, fill() {}, stroke() {}, arc() {}, strokeRect() {}
  };
  const canvas = {getContext: () => pen};
  const machine = { add(object) { this.screen = object; }, getObjectByName(name) { return this.screen?.name === name ? this.screen : undefined; }};
  const state = { step: 3, stepsConfig: [...Array(6)].map(() => ({ id: 'espressoMachine' })), quest: 1 };
  const noop = () => {};
  const env = {
    state, machineObj: machine, currentProfession: 'barista', document: {createElement: () => canvas},
    window: {addEventListener: (_name, listener) => {languageChanged = listener;}},
    THREE: {
      CanvasTexture: class {constructor(image) {this.image = image;} set needsUpdate(value) {if(value) uploadCount++;}},
      MeshBasicMaterial: class {constructor(options) { Object.assign(this,options); }},
      PlaneGeometry: class {}, Mesh: class {constructor(geo,mat) {this.material = mat; this.userData = {}; this.position = {set: noop};}}
    },
    gameText: (...values) => values[lang], playEspressoFlowSound: noop, espressoStreamParticles: {},
    cupLiquidMesh: {material: {color: {setHex: noop}}}, animateProp: noop, showActionProgressBar: (_t,_d,done) => {finishPull = done;},
    sessionEvents: [], sessionStartedAt: 0, gameNow: () => 0, showComboPopup: noop, renderHUD: noop, playSuccessChime: noop,
  };
  const c = vm.createContext(env), run = js => vm.runInContext(js,c);
  run(source);
  run('addBaristaShotDisplay(machineObj)');
  assert.ok(drawn.includes('READY'));
  assert.ok(drawn.includes('25–30 s'));
  const panel = machine.screen, initialUploads = uploadCount;
  assert.equal(typeof panel.raycast, 'function');
  const intersections = []; panel.raycast({}, intersections);
  assert.deepEqual(intersections, [], 'the decorative screen does not add a hit target');
  for (const [outcome, label, range] of [['under','TOO SHORT','< 25 s'], ['in-range','IN RANGE','25–30 s'], ['over','TOO LONG','> 30 s']]) {
    state.step = 3;
    run('executeStepAction(3)');
    assert.ok(drawn.includes('BREWING'));
    state.extractionOutcome = outcome;
    assert.ok(!drawn.includes(label), 'the machine does not guess before confirmation');
    finishPull();
    assert.ok(drawn.includes(label), JSON.stringify(drawn));
    assert.ok(drawn.includes(range));
    assert.equal(state.step, 4);
    assert.equal(machine.screen, panel, 'reuse geometry, texture and material');
  }
  // Idle rooms do not update every frame. The accepted result survives a language switch.
  assert.equal(uploadCount, initialUploads + 6);
  lang = 0; languageChanged();
  assert.ok(drawn.includes('ПОЗДНО'));
  lang = 2; languageChanged();
  assert.ok(drawn.includes('КЕШ'));
});
