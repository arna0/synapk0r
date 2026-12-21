// SynapKor — Module "Barista": quest 1 (recipe), quest 2 (guest conflict), quest 3 (purchasing).

// The panel belongs to the machine, so rebuilding the room releases its texture with the other props.
const SHOT_DISPLAY = {
  ready:      { label: ['ГОТОВА', 'READY', 'ДАЙЫН'],       range: '25–30', zone: -1 },
  brewing:    { label: ['ПРОЛИВ', 'BREWING', 'ДЕМДЕЛУДЕ'], range: '25–30', zone: -1 },
  under:      { label: ['РАНО', 'TOO SHORT', 'ЕРТЕ'],      range: '< 25',  zone: 0 },
  'in-range': { label: ['В НОРМЕ', 'IN RANGE', 'ДӘЛ'],     range: '25–30', zone: 1 },
  over:       { label: ['ПОЗДНО', 'TOO LONG', 'КЕШ'],      range: '> 30',  zone: 2 },
};

function addBaristaShotDisplay(machine) {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 128;
  const map = new THREE.CanvasTexture(canvas);
  map.encoding = THREE.sRGBEncoding;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 0.1625),
    new THREE.MeshBasicMaterial({ map, toneMapped: false }));
  screen.name = 'shotDisplay';
  screen.position.set(0, 0.45, 0.322); // flush with the existing black bezel; gauges flank the display
  screen.raycast = () => {}; // let every pointer hit the original machine geometry
  machine.add(screen);
  setBaristaShotDisplay('ready', machine);
}

function setBaristaShotDisplay(mode, machine = typeof machineObj === 'undefined' ? null : machineObj) {
  const screen = machine?.getObjectByName('shotDisplay');
  if (!screen) return;
  if (!Object.hasOwn(SHOT_DISPLAY, mode)) mode = 'ready';
  const {label, range, zone} = SHOT_DISPLAY[mode];
  const texture = screen.material.map, ctx = texture.image.getContext('2d');
  if (!ctx) return;
  screen.userData.mode = mode;
  ctx.fillStyle = '#0a2528'; ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = '#1c5152'; ctx.fillRect(0, 0, 512, 4);
  ctx.fillStyle = '#f1fff6'; ctx.textBaseline = 'middle';
  ctx.font = 'bold 40px system-ui,sans-serif';
  ctx.fillText(gameText(...label), 17, 43, 260);
  ctx.textAlign = 'right'; ctx.fillStyle = '#bcf6dc'; ctx.font = 'bold 39px monospace';
  ctx.fillText(range + ' ' + gameText('с', 's', 'с'), 495, 43, 208);
  ctx.textAlign = 'left';
  // Position and text carry the meaning even when the three colors cannot be distinguished.
  const colors = ['#ffc175', '#87edc3', '#fea491'];
  for (let i = 0; i < 3; i++) {
    const x = 17 + i * 162;
    ctx.fillStyle = i === zone ? colors[i] : '#48716f';
    ctx.fillRect(x, 93, 153, i === zone ? 15 : 8);
    if (i === zone) {
      ctx.fillStyle = '#fff9e8'; ctx.beginPath();
      ctx.moveTo(x + 68, 74); ctx.lineTo(x + 86, 74); ctx.lineTo(x + 77, 88);
      ctx.closePath(); ctx.fill();
    }
  }
  texture.needsUpdate = true;
}

if (typeof window !== 'undefined') window.addEventListener?.('synapkor:language', () => {
  if (typeof currentProfession !== 'undefined' && currentProfession === 'barista' && typeof machineObj !== 'undefined') {
    const screen = machineObj?.getObjectByName('shotDisplay');
    if (screen) setBaristaShotDisplay(screen.userData.mode, machineObj);
  }
});

// ================= QUEST 1: HARD SKILLS PIPELINE =================
function handleFPSObjectClick(name) {
  if (isActionInProgress) return;
  if (state.quest === 1) {
    const currentTarget = state.stepsConfig[state.step];
    if (currentTarget && name === currentTarget.id) {
      isActionInProgress = true;
      executeStepAction(state.step, () => {
        runLater(() => {
          isActionInProgress = false;
        }, 300);
      });
    } else {
      state.misclicks++;
      sessionEvents.push({ t: Math.round((gameNow() - sessionStartedAt) / 100) / 10, action: `WRONG_OBJECT_${name}_EXPECTED_${currentTarget ? currentTarget.id : 'none'}`, ok: false });
      playTone(160, 'sawtooth', 0.25, 0.12);
      if (currentTarget) {
        showGuideToast(`Сейчас нужен другой предмет: «${OBJECT_LABELS[currentTarget.id]}» — ${currentTarget.name.toLowerCase()}`);
      }
    }
  }
}

function executeStepAction(stepIdx, onComplete) {
  const config = state.stepsConfig[stepIdx];
  const finish = () => {
    showComboPopup(config.popup);
    advanceStep();
    onComplete?.();
  };
  switch (stepIdx) {
    case 0:
      playTone(520, 'sine', 0.15, 0.1);
      animateHandPunch(() => animateProp(portafilterObj, { position: [-1.18, 1.28, -0.27] }, 520, finish, 0.12));
      break;
    case 1:
      playGrinderSound();
      showActionProgressBar('ПОМОЛ ЗЕРНА (18 грамм)...', 1400, () => {
        playSuccessChime();
        animateProp(portafilterObj, { position: [-0.42, 1.18, 0.05] }, 480, finish, 0.09);
      });
      break;
    case 2:
      animateHandPunch(() => {
        animateProp(tamperObj, { position: [-0.42, 1.30, 0.05] }, 320, () => {
          animateProp(tamperObj, { position: [-0.42, 1.22, 0.05] }, 260, () => {
            playTamperThud();
            window.triggerCameraShake?.(0.02);
            animateProp(tamperObj, { position: [-0.18, 1.16, 0.05] }, 360, () => {
              animateProp(portafilterObj, { position: [-0.70, 1.32, -0.17] }, 480, finish, 0.08);
            }, 0.08);
          });
        }, 0.04);
      });
      break;
    case 3:
      setBaristaShotDisplay('brewing');
      playEspressoFlowSound();
      espressoStreamParticles.visible = true;
      cupLiquidMesh.visible = true;
      cupLiquidMesh.material.color.setHex(0x3E271E);
      animateProp(cupLiquidMesh, { scale: [1, 0.30, 1] }, 1800);
      showActionProgressBar('ЭКСТРАКЦИЯ ЭСПРЕССО (9 БАР)...', 2000, () => {
        espressoStreamParticles.visible = false;
        setBaristaShotDisplay(state.extractionOutcome);
        playSuccessChime(); finish();
      });
      break;
    case 4:
      playSteamSound();
      animateProp(pitcherObj, { position: [-0.04, 1.18, -0.19] }, 420);
      steamParticles.visible = true;
      showActionProgressBar('ВЗБИВАНИЕ ОВСЯНОГО МОЛОКА...', 1800, () => {
        steamParticles.visible = false;
        playSuccessChime();
        animateProp(pitcherObj, { position: [-0.62, 1.36, -0.15], rotation: [0, 0, -0.40] }, 550, () => {
          cupLiquidMesh.material.color.setHex(0xE5D4C0);
          animateProp(cupLiquidMesh, { scale: [1, 0.75, 1] }, 650);
          runLater(() => animateProp(pitcherObj, { position: [0.20, 1.16, -0.05], rotation: [0, 0, 0] }, 550, finish, 0.05), 700);
        }, 0.08);
      });
      break;
    case 5:
      playIceDropSound();
      iceCubesGroup.visible = true;
      animateProp(cupLiquidMesh, { scale: [1, 0.90, 1] }, 420);
      animateHandPunch(() => animateProp(cupObj, { position: [0.0, 1.16, 0.12] }, 650, () => {
        advanceStep(); renderQuestSuccess(); onComplete?.();
      }, 0.045));
      break;
  }
}

function advanceStep() {
  const done = state.stepsConfig[state.step];
  if (done) sessionEvents.push({ t: Math.round((gameNow() - sessionStartedAt) / 100) / 10, action: `STEP_DONE_${done.id}`, ok: true });
  state.step++;
  renderHUD();
}

function renderQuestSuccess() {
  renderHUDComplete();
  runLater(() => {
    const gameActive = document.getElementById('gameScreen').classList.contains('active');
    if (currentProfession === 'barista' && state.quest === 1 && gameActive) startQuest2Conflict();
  }, 1400);
}

// ================= QUEST 2: SOFT SKILLS =================
function startQuest2Conflict() {
  state.quest = 2;
  state.quest2StartedAt = gameNow();
  document.getElementById('vrQuestTitle').innerText = 'КВЕСТ 2: КОНФЛИКТ С ГОСТЕМ';
  if (customerObj) customerObj.visible = true;

  player.pos.set(0, 1.65, 0.75);
  player.yaw = 0;
  player.pitch = 0.05;

  playTone(280, 'sawtooth', 0.4, 0.12);

  const hud = document.getElementById('hudDockInner') || document.getElementById('hudBottom');
  hud.innerHTML = `
    <div class="speech-bubble" id="typewriterBox">
      😡 <strong>Клиент (в упор):</strong> <span id="typewriterText"></span>
    </div>
    <div>
      <button type="button" class="dialog-option release-choice" onclick="handleConflictAnswer('A')">
        <div class="dialog-tag">A</div>
        <div>«Вы сами так заказали, проверяйте чек перед оплатой»</div>
      </button>
      <button type="button" class="dialog-option release-choice" onclick="handleConflictAnswer('B')">
        <div class="dialog-tag">B</div>
        <div>«Простите за ошибку! Я переделаю за 1 минуту и угощу вас фирменным десертом»</div>
      </button>
      <button type="button" class="dialog-option release-choice" onclick="handleConflictAnswer('C')">
        <div class="dialog-tag">C</div>
        <div>«Подождите, я позову управляющего смены»</div>
      </button>
    </div>
  `;

  const fullText = "«Я трижды повторил: БЕЗ САХАРА! Вы испортили мой заказ, я требую жалобную книгу!»";
  let charIdx = 0;
  const txtSpan = document.getElementById('typewriterText');
  let typeIntv = runEvery(() => {
    if (txtSpan) {
      txtSpan.innerText += fullText[charIdx];
      charIdx++;
      if (charIdx >= fullText.length) clearInterval(typeIntv);
    } else {
      clearInterval(typeIntv);
    }
  }, 25);
}

function handleConflictAnswer(opt) {
  if (state.quest !== 2 || state.conflictChoice) return;
  state.conflictChoice = opt;
  sessionEvents.push({ t: Math.round((gameNow() - sessionStartedAt) / 100) / 10, action: 'CUSTOMER_DECISION_' + opt, ok: opt === 'B' });
  state.conflictResponseSec = Math.round((gameNow() - state.quest2StartedAt) / 100) / 10;
  playSuccessChime();
  if (customerObj) customerObj.visible = false;
  if (opt === 'B' && (fit.scores.timing ?? 0) < 85) {
    isActionInProgress = true;
    const before = fit.scores.timing ?? 0;
    const remakeEventStart = sessionEvents.length;
    setBaristaShotDisplay('brewing');
    mgShot(() => {
      setBaristaShotDisplay(state.extractionOutcome);
      isActionInProgress = false;
      // The assessment retains earlier mistakes; recovery uses this attempt's own score.
      const attempt = sessionEvents.slice(remakeEventStart).reverse().find(event => /^MINIGAME_TIMING_\d+$/.test(event.action));
      const after = attempt ? Number(attempt.action.split('_').pop()) : before;
      sessionEvents.push({ t: Math.round((gameNow() - sessionStartedAt) / 100) / 10, action: 'BARISTA_REMAKE', ok: after > before, before_score: before, after_score: after });
      startQuest3Management();
    });
    return;
  }
  startQuest3Management();
}

// ================= QUEST 3: MANAGEMENT =================
function startQuest3Management() {
  state.quest = 3;
  document.getElementById('vrQuestTitle').innerText = 'КВЕСТ 3: КАССА И ЗАКУПКА';

  const order = baristaOrder();
  const hud = document.getElementById('hudDockInner') || document.getElementById('hudBottom');
  const statement = gameText(
    `Спрос: ${order.demand} кг. На складе: ${order.stock} кг. Бюджет: ${formatTenge(order.budget)}.`,
    `Demand: ${order.demand} kg. In stock: ${order.stock} kg. Budget: ${formatTenge(order.budget)}.`,
    `Сұраныс: ${order.demand} кг. Қоймада: ${order.stock} кг. Бюджет: ${formatTenge(order.budget)}.`
  );
  const title = gameText('Заказ зерна на неделю', 'Weekly coffee order', 'Апталық кофе дәні тапсырысы');
  hud.innerHTML = `<div class="release-order-prompt"><strong>${title}</strong><p>${statement}</p></div><div>
    ${Object.entries(order.options).map(([id, [mass, price]], i) =>
      `<button type="button" class="dialog-option release-choice" onclick="handleBudgetAnswer('${id}')">
        <span class="dialog-tag">${i + 1}</span>
        <span>${mass} ${gameText('кг', 'kg', 'кг')} · ${formatTenge(price)}</span>
      </button>`
    ).join('')}
  </div>`;
}

function handleBudgetAnswer(opt) {
  if (state.quest !== 3 || state.budgetChoice) return;
  state.budgetChoice = opt;
  sessionEvents.push({ t: Math.round((gameNow() - sessionStartedAt) / 100) / 10, action: 'PURCHASE_DECISION_' + opt.toUpperCase(), ok: opt === 'optimal' });
  triggerEpicVictory();
}
