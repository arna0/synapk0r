import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

test('the room distinguishes a repair from a verified checkout', () => {
  const text = [], graph = [];
  const pen = {
    fillRect(x, y) { if (x === 0 && y === 0) { text.length = 0; graph.length = 0; } },
    fillText(line) { text.push(line); },
    beginPath() {}, moveTo() {}, stroke() {},
    lineTo(x, y) { graph.push(y); }
  };
  const color = () => ({ setHex(hex) { this.value = hex; } });
  const beacon = { color: color(), intensity: 0 };
  const dome = { material: { color: color(), emissive: color() } };
  const c = vm.createContext({
    panel: { ctx: pen, canvas: { width: 640, height: 360 }, tex: {} }, beacon, dome,
    gameText: (ru, en) => en, gameNow: () => 12000, scenarioNow: () => 12,
    SCENARIOS: { it: {} }, scenarioState: { restorationTime: null }, state: {}, sessionEvents: [], clearInterval() {},
    document: { getElementById: () => ({}) }, registerScenario() {},
  });
  const run = js => vm.runInContext(js, c);
  for (const name of ['incident-data', 'it']) {
    run(readFileSync(new URL('../js/' + name + '.js', import.meta.url), 'utf8'));
  }
  run('itDashScreen=panel; itAlarmLight=beacon; itAlarmDome=dome');
  for (const [stage, id] of [['triage','checkout-impact'],['evidence','network-unreachable'],['diagnose','disconnected-cable']]) {
    assert.equal(run(`itAcceptExercise('it.${stage}', {correct:true,choiceId:'${id}'})`), true);
  }
  assert.ok(text.some(line => line.includes('503')));
  const outageGraph = [...graph];
  assert.equal(beacon.color.value, 0xFF2D2D);
  run('updateItEnvironment(0)');
  const low = beacon.intensity;
  run('updateItEnvironment(Math.PI / 10)');
  assert.ok(beacon.intensity > low, 'the initial outage pulses');
  assert.equal(run("itAcceptExercise('it.repair', {correct:true,choiceId:'wrong'})"), false);
  assert.ok(text.some(line => line.includes('503')));
  assert.equal(run("itAcceptExercise('it.repair', {correct:true,choiceId:'reconnect-eth0'})"), true);
  assert.ok(text.some(line => /repair applied/i.test(line)), 'render the accepted repair on the monitoring screen');
  assert.ok(text.some(line => /not verified|unverified/i.test(line)), 'do not declare recovery');
  assert.ok(text.some(line => /before repair/.test(line)));
  assert.equal(beacon.color.value, 0xFFB020);
  assert.deepEqual(graph, outageGraph, 'keep the observed outage history until checkout is verified');
  run('updateItEnvironment(0)');
  const steady = beacon.intensity;
  run('updateItEnvironment(Math.PI / 10)');
  assert.ok(steady > 0 && steady === beacon.intensity, 'pending light remains on without pulsing');
  assert.equal(run("itAcceptExercise('it.verify',{correct:true,checks:['health']})"), false);
  assert.equal(c.scenarioState.restorationTime, null);
  assert.ok(text.some(line => /not verified|unverified/i.test(line)));
  assert.equal(run("itAcceptExercise('it.verify',{correct:true,checks:['health','checkout']})"), true);
  assert.ok(text.some(line => /checkout verified/i.test(line)));
  assert.notDeepEqual(graph, outageGraph, 'only confirmed recovery extends the graph');
  run('updateItEnvironment(1)');
  assert.equal(beacon.intensity, 0);
  assert.equal(c.scenarioState.restorationTime, 12);
  run('createItScenario().reset(); refreshItRoomStatus()');
  assert.ok(text.some(line => /outage/i.test(line)), 'a new shift starts in alert mode');
  assert.equal(beacon.color.value, 0xFF2D2D);
});
