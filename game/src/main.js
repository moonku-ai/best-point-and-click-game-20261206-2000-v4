// Mercusuar Terakhir — boot, fixed-timestep loop, and all DOM panels (top bar,
// scene navigator, objectives, inventory, dialogue, title/pause/victory).
import { GAME, OBJECTIVES, SCENE_ORDER, SCENE_NAMES } from './config.js';
import { AudioEngine } from './audio.js';
import { InputState } from './input.js';
import { ITEMS } from './items.js';
import { SPEAKERS } from './dialogue.js';
import { newState, update, clickScene, hotspotAt, travelTo, tryCombine, useInventoryItem, saveGame, loadGame, hasSave, objectiveDone, currentHint, openDialogue, sceneName } from './world.js';
import { renderScene, renderTitleBackdrop } from './render.js';
import { drawItemIcon, drawPortrait } from './art.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const topbar = document.getElementById('topbar');
const navigatorEl = document.getElementById('navigator');
const objectivesEl = document.getElementById('objectives');
const objectiveList = document.getElementById('objectiveList');
const inventoryEl = document.getElementById('inventory');
const invEmpty = document.getElementById('invEmpty');
const dialogueEl = document.getElementById('dialogue');
const portraitCanvas = document.getElementById('portrait');
const portraitCtx = portraitCanvas.getContext('2d');
const dlgName = document.getElementById('dlgName');
const dlgRole = document.getElementById('dlgRole');
const dlgText = document.getElementById('dlgText');
const toastEl = document.getElementById('toast');
const sceneNameEl = document.getElementById('sceneName');
const timerEl = document.getElementById('timer');
const scoreEl = document.getElementById('score');

const audio = new AudioEngine();
const input = new InputState(canvas);

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 7) || 7;
const shot = params.get('shot');
const state = newState(seed);
let hoverHotspot = null;
let lastSave = 0;
let lastHud = '';

function show(el, on) {
  el.classList.toggle('show', on);
  if (el.classList.contains('overlay')) el.style.display = '';
}

function setHudVisible(on) {
  topbar.hidden = !on;
  navigatorEl.hidden = !on;
  objectivesEl.hidden = !on;
  inventoryEl.hidden = !on;
  if (!on) dialogueEl.classList.remove('show');
}

function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function renderObjectives() {
  let html = '';
  let nextMarked = false;
  for (const obj of OBJECTIVES) {
    const done = objectiveDone(state, obj.id);
    const cls = done ? 'done' : !nextMarked ? 'next' : '';
    if (!done && !nextMarked) nextMarked = true;
    html += `<li class="${cls}">${obj.text}</li>`;
  }
  objectiveList.innerHTML = html;
}

function renderNavigator() {
  let html = '<span class="navlabel">Adegan</span>';
  for (const id of SCENE_ORDER) {
    const locked = !state.visited[id];
    const active = state.sceneId === id;
    html += `<button type="button" class="dot${active ? ' active' : ''}${locked ? ' locked' : ''}" data-scene="${id}" ${locked ? 'disabled' : ''} title="${SCENE_NAMES[id]}">${SCENE_ORDER.indexOf(id) + 1}</button>`;
  }
  navigatorEl.innerHTML = html;
  for (const btn of navigatorEl.querySelectorAll('.dot:not(.locked)')) {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-scene');
      if (target && target !== state.sceneId) {
        audio.ensure();
        travelTo(state, target, audio);
        saveGame(state);
        syncHud();
      }
    });
  }
}

function renderInventory() {
  for (const old of inventoryEl.querySelectorAll('.slot')) old.remove();
  invEmpty.style.display = state.inventory.length ? 'none' : '';
  for (const id of state.inventory) {
    const item = ITEMS[id];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'slot' + (state.selectedItem === id ? ' selected' : '');
    btn.title = item.desc;
    const icon = document.createElement('canvas');
    icon.width = 28;
    icon.height = 28;
    drawItemIcon(icon.getContext('2d'), item.icon, 14, 14, 1);
    const label = document.createElement('span');
    label.textContent = item.short;
    btn.appendChild(icon);
    btn.appendChild(label);
    btn.addEventListener('click', () => {
      audio.ensure();
      audio.click();
      if (id === 'bottle') {
        useInventoryItem(state, id, audio);
        syncHud();
        return;
      }
      if (state.selectedItem && state.selectedItem !== id) {
        const first = state.selectedItem;
        state.selectedItem = null;
        tryCombine(state, first, id, audio);
      } else if (state.selectedItem === id) {
        state.selectedItem = null;
      } else {
        state.selectedItem = id;
      }
      syncHud();
    });
    inventoryEl.appendChild(btn);
  }
}

function renderDialogue() {
  const dlg = state.dialogue;
  if (!dlg) {
    dialogueEl.classList.remove('show');
    return;
  }
  const speaker = SPEAKERS[dlg.speaker] || SPEAKERS.system;
  dlgName.textContent = speaker.name;
  dlgRole.textContent = speaker.role;
  dlgText.textContent = dlg.text;
  portraitCtx.clearRect(0, 0, 96, 96);
  drawPortrait(portraitCtx, dlg.speaker, 48, 48, 88);
  dialogueEl.classList.add('show');
}

function syncHud() {
  if (state.screen !== 'play') return;
  sceneNameEl.textContent = sceneName(state);
  timerEl.textContent = formatTime(state.timeLeft);
  scoreEl.textContent = String(state.score);
  const key = [
    state.sceneId, state.score, Math.ceil(state.timeLeft),
    state.objectivesDone.join(','), state.inventory.join(','), state.selectedItem || '',
    state.visited, state.dialogue ? state.dialogue.text : '',
  ].join('|');
  if (key !== lastHud) {
    lastHud = key;
    renderObjectives();
    renderNavigator();
    renderInventory();
    renderDialogue();
  }
  if (state.toast) {
    toastEl.innerHTML = `<b>✓</b> ${state.toast}`;
    toastEl.classList.add('show');
  } else {
    toastEl.classList.remove('show');
  }
  statusEl.textContent = `${sceneName(state)} — Skor ${state.score}, waktu ${formatTime(state.timeLeft)}, tujuan ${state.objectivesDone.length} dari 9.`;
}

function setScreen(screen) {
  state.screen = screen;
  show(document.getElementById('titleScreen'), screen === 'title');
  show(document.getElementById('pauseScreen'), screen === 'pause');
  show(document.getElementById('victoryScreen'), screen === 'victory');
  show(document.getElementById('howScreen'), false);
  setHudVisible(screen === 'play');
  if (screen === 'victory') {
    const stats = document.getElementById('victoryStats');
    stats.innerHTML = `Skor akhir: <b>${state.score}</b><br>Tujuan selesai: <b>${state.objectivesDone.length} / 9</b><br>Bonus waktu: <b>+${state.timeBonus}</b><br>Sisa waktu: <b>${formatTime(state.timeLeft)}</b>`;
  }
  syncHud();
}

function startGame(fresh) {
  audio.ensure();
  if (fresh) {
    const keep = state.seed;
    Object.assign(state, newState(keep));
  }
  setScreen('play');
  saveGame(state);
}

// --- buttons -----------------------------------------------------------------
document.getElementById('btnStart').addEventListener('click', () => startGame(true));
document.getElementById('btnContinue').addEventListener('click', () => {
  audio.ensure();
  if (loadGame(state)) setScreen('play');
  else startGame(true);
});
document.getElementById('btnHow').addEventListener('click', () => {
  show(document.getElementById('titleScreen'), false);
  show(document.getElementById('howScreen'), true);
});
document.getElementById('btnHowClose').addEventListener('click', () => {
  show(document.getElementById('howScreen'), false);
  show(document.getElementById('titleScreen'), true);
});
document.getElementById('btnPause').addEventListener('click', () => {
  if (state.screen === 'play') {
    audio.ensure();
    setScreen('pause');
  }
});
document.getElementById('btnResume').addEventListener('click', () => setScreen('play'));
document.getElementById('btnRestart').addEventListener('click', () => startGame(true));
document.getElementById('btnMenu').addEventListener('click', () => {
  saveGame(state);
  setScreen('title');
  refreshTitleButtons();
});
document.getElementById('btnAgain').addEventListener('click', () => startGame(true));
document.getElementById('btnHint').addEventListener('click', () => {
  audio.ensure();
  openDialogue(state, 'system', `Petunjuk: ${currentHint(state)}`);
  syncHud();
});
const btnSound = document.getElementById('btnSound');
function refreshSoundButton() {
  btnSound.textContent = audio.muted ? 'Suara: Bisu' : 'Suara: Nyala';
  btnSound.setAttribute('aria-pressed', String(audio.muted));
}
btnSound.addEventListener('click', () => {
  audio.ensure();
  audio.setMuted(!audio.muted);
  refreshSoundButton();
});
dialogueEl.addEventListener('click', () => {
  state.dialogue = null;
  renderDialogue();
  syncHud();
});

function refreshTitleButtons() {
  document.getElementById('btnContinue').hidden = !hasSave();
}

// --- keyboard ------------------------------------------------------------------
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (state.screen === 'play') setScreen('pause');
    else if (state.screen === 'pause') setScreen('play');
  }
  if ((event.key === 'h' || event.key === 'H') && state.screen === 'play') {
    openDialogue(state, 'system', `Petunjuk: ${currentHint(state)}`);
    syncHud();
  }
  if (event.key === 'm' || event.key === 'M') {
    audio.setMuted(!audio.muted);
    refreshSoundButton();
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) saveGame(state);
  else if (state.screen === 'play') saveGame(state);
});

// --- main loop -------------------------------------------------------------------
const STEP = 1 / 60;
let lastTime = performance.now();
let accumulator = 0;

function frame(now) {
  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;
  accumulator += dt;
  while (accumulator >= STEP) {
    accumulator -= STEP;
    if (state.screen === 'play') {
      const click = input.readClick();
      if (click) {
        audio.ensure();
        clickScene(state, click.x, click.y, audio);
      }
      update(state, STEP, audio);
      // Autosave every 10 s of play.
      if (state.time - lastSave > 10) {
        lastSave = state.time;
        saveGame(state);
      }
    } else {
      state.time += STEP;
      input.readClick();
      input.readKey('Escape');
    }
    if (state.screen === 'victory') {
      setScreen('victory');
      state.screen = 'victory';
    }
  }
  // Cursor: what answers back.
  if (state.screen === 'play') {
    hoverHotspot = hotspotAt(state, input.mouseX, input.mouseY);
    if (state.selectedItem && hoverHotspot) canvas.style.cursor = 'crosshair';
    else if (hoverHotspot) canvas.style.cursor = hoverHotspot.kind === 'look' ? 'help' : 'pointer';
    else canvas.style.cursor = 'default';
  }
  if (state.screen === 'title') renderTitleBackdrop(ctx, state);
  else renderScene(ctx, state, hoverHotspot);
  syncHud();
  requestAnimationFrame(frame);
}

// --- boot ------------------------------------------------------------------------
refreshSoundButton();
refreshTitleButtons();
if (!shot) setScreen('title');
if (shot) {
  stageShot(shot, state);
  setHudVisible(state.screen === 'play');
  show(document.getElementById('titleScreen'), state.screen === 'title');
  show(document.getElementById('victoryScreen'), state.screen === 'victory');
  if (state.screen === 'victory') {
    const stats = document.getElementById('victoryStats');
    stats.innerHTML = `Skor akhir: <b>${state.score}</b><br>Tujuan selesai: <b>${state.objectivesDone.length} / 9</b><br>Bonus waktu: <b>+${state.timeBonus}</b><br>Sisa waktu: <b>${formatTime(state.timeLeft)}</b>`;
  }
  syncHud();
}
requestAnimationFrame(frame);
