// World: game state, the walk-to-click loop, every hotspot action, objectives,
// score, timer, particles, and save/load. No DOM here except localStorage.
import { GAME, SCORE, OBJECTIVES, HINTS, SCENE_NAMES } from './config.js';
import { ITEMS, findRecipe, hasItem, addItem, removeItem } from './items.js';
import { lineFor, NARRATION } from './dialogue.js';
import { SCENES } from './scenes.js';
import { mulberry32, range, clamp } from './random.js';

const SAVE_KEY = 'mercusuarterakhir-save-v1';

export function newState(seed) {
  const rng = mulberry32(seed || 7);
  const stars = [];
  for (let i = 0; i < 90; i += 1) {
    stars.push({ x: rng() * 1280, y: rng() * 300, s: rng() < 0.8 ? 2 : 3, a: 0.4 + rng() * 0.6, phase: rng() * 6 });
  }
  return {
    screen: 'title',
    sceneId: 'dermaga',
    playerX: 640,
    playerTarget: 640,
    walking: false,
    facingLeft: false,
    walkPhase: 0,
    pendingAction: null,
    flags: {},
    inventory: [],
    selectedItem: null,
    objectivesDone: [],
    score: 0,
    timeLeft: GAME.timerSeconds,
    timeBonus: 0,
    dialogue: null,
    toast: null,
    toastTimer: 0,
    particles: [],
    rainTimer: 0,
    lightningTimer: 18 + rng() * 14,
    lightningFlash: 0,
    visited: { dermaga: true, rumah: true },
    stars,
    time: 0,
    seed,
  };
}

export function objectiveDone(state, id) {
  return state.objectivesDone.indexOf(id) !== -1;
}

export function completeObjective(state, id) {
  if (objectiveDone(state, id)) return false;
  state.objectivesDone.push(id);
  state.score += SCORE.step;
  showToast(state, `Tujuan selesai! +${SCORE.step}`);
  return true;
}

export function completeSide(state, points, text) {
  state.score += points;
  showToast(state, `${text} +${points}`);
}

export function showToast(state, text) {
  state.toast = text;
  state.toastTimer = 2.6;
}

export function openDialogue(state, speaker, text) {
  state.dialogue = { speaker, text };
}

export function closeDialogue(state) {
  state.dialogue = null;
}

export function currentHint(state) {
  for (let i = 0; i < OBJECTIVES.length; i += 1) {
    if (!objectiveDone(state, OBJECTIVES[i].id)) return HINTS[i];
  }
  return 'Semua tujuan selesai — nyalakan lampunya!';
}

// --- particles ---------------------------------------------------------------
function spawnRain(state) {
  state.particles.push({
    kind: 'rain',
    x: Math.random() * 1280,
    y: -10,
    vx: -40,
    vy: 520 + Math.random() * 160,
    life: 2,
  });
}

function spawnSpray(state) {
  state.particles.push({
    kind: 'spray',
    x: 60 + Math.random() * 1160,
    y: 566,
    vx: (Math.random() - 0.5) * 30,
    vy: -30 - Math.random() * 40,
    life: 0.9,
    r: 2 + Math.random() * 3,
  });
}

function spawnMoth(state) {
  state.particles.push({
    kind: 'moth',
    x: 300 + Math.random() * 700,
    y: 300 + Math.random() * 200,
    vx: (Math.random() - 0.5) * 24,
    vy: (Math.random() - 0.5) * 18,
    life: 3,
    phase: Math.random() * 6,
  });
}

function updateParticles(state, dt) {
  const outdoor = state.sceneId === 'dermaga' || state.sceneId === 'pantai';
  state.rainTimer -= dt;
  if (state.rainTimer <= 0) {
    state.rainTimer = 0.03;
    if (state.particles.length < 240) {
      spawnRain(state);
      if (outdoor && Math.random() < 0.3) spawnSpray(state);
    }
  }
  if (Math.random() < dt * 0.7 && state.particles.length < 240) spawnMoth(state);
  // Lightning every ~18–32 s outdoors: flash, then thunder.
  state.lightningTimer -= dt;
  if (state.lightningTimer <= 0) {
    state.lightningTimer = 18 + Math.random() * 14;
    if (outdoor) state.lightningFlash = 0.35;
  }
  if (state.lightningFlash > 0) state.lightningFlash -= dt;
  for (let i = state.particles.length - 1; i >= 0; i -= 1) {
    const p = state.particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      state.particles.splice(i, 1);
      continue;
    }
    if (p.kind === 'rain') {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y > 720) state.particles.splice(i, 1);
    } else if (p.kind === 'spray') {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    } else if (p.kind === 'moth') {
      p.x += (p.vx + Math.sin(state.time * 3 + p.phase) * 14) * dt;
      p.y += p.vy * dt;
    }
  }
}

// --- actions -----------------------------------------------------------------
function giveItem(state, id, audio) {
  addItem(state.inventory, id);
  if (audio) audio.pickup();
  showToast(state, `Mendapat: ${ITEMS[id].name}`);
}

function talkTo(state, speaker, audio) {
  const [who, text] = lineFor(speaker, state);
  openDialogue(state, who, text);
  if (audio) audio.talk();
  return true;
}

function resolveTalk(state, hotspot, audio) {
  const f = state.flags;
  if (hotspot.id === 'talk-hadi') {
    if (!f.talkHadi) {
      f.talkHadi = true;
      completeObjective(state, 'talk-hadi');
    }
    return talkTo(state, 'hadi', audio);
  }
  if (hotspot.id === 'talk-slamet') {
    // Buy oil with the silver coin.
    if (!f.hasOil && hasItem(state.inventory, 'coin')) {
      removeItem(state.inventory, 'coin');
      f.hasOil = true;
      giveItem(state, 'oil', null);
      giveItem(state, 'fish', null);
      completeObjective(state, 'oil');
      openDialogue(state, 'slamet', 'Koin perak! Nah, ini baru adil. Ambil minyaknya. Dan ini — ikan asin untuk kucing gudang, kalau kau sempat.');
      if (audio) audio.success();
      return true;
    }
    // Fix his net with the sail needle.
    if (f.hasOil && !f.netFixed && hasItem(state.inventory, 'needle')) {
      removeItem(state.inventory, 'needle');
      f.netFixed = true;
      giveItem(state, 'compass', null);
      completeSide(state, SCORE.sideNet, 'Jala diperbaiki!');
      openDialogue(state, 'slamet', 'Jala sudah kuat lagi berkat jarummu. Kompas itu milikmu sekarang. Semoga arahmu selalu benar.');
      if (audio) audio.success();
      return true;
    }
    return talkTo(state, 'slamet', audio);
  }
  if (hotspot.id === 'talk-rani') {
    if (!f.kiteKnown) {
      f.kiteKnown = true;
      return talkTo(state, 'rani', audio);
    }
    if (hasItem(state.inventory, 'kite')) {
      removeItem(state.inventory, 'kite');
      f.kiteReturned = true;
      f.candyGiven = true;
      giveItem(state, 'candy', null);
      completeSide(state, SCORE.sideRani, 'Layang-layang kembali!');
      openDialogue(state, 'rani', 'Yeay! Layang-layangku kembali! Ini permen jahe buat Kakak! Ayah bilang, pemantik itu jatuh di Kaki Menara, di celah anak tangga.');
      if (audio) audio.success();
      return true;
    }
    return talkTo(state, 'rani', audio);
  }
  if (hotspot.id === 'talk-cat') {
    if (!f.catFed && hasItem(state.inventory, 'fish')) {
      removeItem(state.inventory, 'fish');
      f.catFed = true;
      giveItem(state, 'button', null);
      completeSide(state, SCORE.sideCat, 'Mochi kenyang!');
      openDialogue(state, 'cat', 'Mrrrp! (Mochi kenyang dan bahagia. Sesuatu berkilau jatuh dari rak saat ia melompat.)');
      if (audio) audio.success();
      return true;
    }
    return talkTo(state, 'cat', audio);
  }
  if (hotspot.id === 'talk-gull') return talkTo(state, 'gull', audio);
  return false;
}

function resolveTake(state, hotspot, audio) {
  const f = state.flags;
  if (hotspot.id === 'take-coin') {
    f.coin = true;
    giveItem(state, 'coin', audio);
    completeObjective(state, 'coin');
    return true;
  }
  if (hotspot.id === 'take-kite') {
    f.kiteTaken = true;
    giveItem(state, 'kite', audio);
    return true;
  }
  if (hotspot.id === 'take-lighter') {
    f.lighterTaken = true;
    giveItem(state, 'lighter', audio);
    completeObjective(state, 'lighter');
    return true;
  }
  if (hotspot.id === 'take-key') {
    f.keyTaken = true;
    giveItem(state, 'key', audio);
    completeObjective(state, 'key');
    return true;
  }
  if (hotspot.id === 'take-lens') {
    f.lensTaken = true;
    giveItem(state, 'lens', audio);
    checkLensDone(state);
    return true;
  }
  if (hotspot.id === 'take-wick') {
    f.wickTaken = true;
    giveItem(state, 'wick', audio);
    checkLensDone(state);
    return true;
  }
  if (hotspot.id === 'take-needle') {
    f.needleTaken = true;
    giveItem(state, 'needle', audio);
    return true;
  }
  if (hotspot.id === 'take-bottle') {
    f.bottleTaken = true;
    giveItem(state, 'bottle', audio);
    state.score += SCORE.bottle;
    showToast(state, `Botol pesan dibaca. +${SCORE.bottle}`);
    openDialogue(state, 'note', lineFor('note', state)[1]);
    return true;
  }
  return false;
}

function checkLensDone(state) {
  if (state.flags.lensTaken && state.flags.wickTaken) completeObjective(state, 'lens');
}

function resolveLook(state, hotspot) {
  const map = {
    'look-chest': NARRATION.chestEmpty,
    'look-boat': 'Perahu ayah bergoyang di ombak. Besok pagi ia berlayar lagi — kalau malam ini selamat.',
    'look-sea': 'Laut hitam berkilau di bawah bulan. Di kejauhan, lampu kecil KM Cahaya makin dekat.',
    'look-map': NARRATION.map,
    'look-radio': NARRATION.radio,
    'look-stove': 'Kompor menyala kecil. Aroma jahe dan kayu manis dari dapur.',
    'look-window': 'Dari jendela, menara mercusuar menjulang gelap. Lampunya padam.',
    'look-shelf': 'Kaleng minyak, tali, dan paku. Tidak ada lensa di sini.',
    'look-net': NARRATION.net,
    'look-lantern': 'Lentera bergoyang pelan. Cahayanya hangat, tapi terlalu kecil untuk kapal.',
    'look-toolbox': NARRATION.toolbox,
    'look-door': 'Pintu besi menuju gudang bawah. Terkunci dari luar — aneh.',
    'look-stairs': NARRATION.stairs,
    'look-telescope': NARRATION.telescope,
    'look-window': NARRATION.window,
    'look-window2': NARRATION.window,
    'look-crank': 'Engkol pemutar lensa. Berkarat, tapi masih bisa diputar.',
    'look-net2': NARRATION.net,
    'look-rocks': 'Karang tajam di bawah ombak. Inilah yang harus dihindari KM Cahaya.',
    'look-lighthouse': 'Menara batu setinggi 30 meter. Lampunya padam — dan malam makin gelap.',
  };
  const text = map[hotspot.id] || 'Tidak ada yang istimewa di sini.';
  openDialogue(state, 'system', text);
  return true;
}

function resolveUse(state, hotspot, audio) {
  const f = state.flags;
  if (hotspot.id === 'use-door') {
    if (hasItem(state.inventory, 'key')) {
      f.gudangOpen = true;
      if (audio) audio.success();
      showToast(state, 'Pintu gudang terbuka!');
      return true;
    }
    openDialogue(state, 'system', NARRATION.doorLocked);
    if (audio) audio.error();
    return true;
  }
  if (hotspot.id === 'use-lamp') {
    if (f.lightDone) {
      openDialogue(state, 'system', 'Cahaya mercusuar menyapu laut. KM Cahaya aman.');
      return true;
    }
    if (!f.lampInstalled) {
      if (hasItem(state.inventory, 'lampFull')) {
        removeItem(state.inventory, 'lampFull');
        f.lampInstalled = true;
        if (audio) audio.success();
        openDialogue(state, 'system', NARRATION.lampReady);
        return true;
      }
      openDialogue(state, 'system', NARRATION.lampDark);
      if (audio) audio.error();
      return true;
    }
    // Lamp installed: light it with the lighter.
    if (hasItem(state.inventory, 'lighter')) {
      f.lightDone = true;
      completeObjective(state, 'light');
      state.timeBonus = Math.round((state.timeLeft / GAME.timerSeconds) * SCORE.timeBonusMax);
      state.score += state.timeBonus;
      if (audio) audio.win();
      state.screen = 'victory';
      return true;
    }
    openDialogue(state, 'system', 'Lampu sudah terpasang. Kau butuh api — pemantik!');
    if (audio) audio.error();
    return true;
  }
  return false;
}

// Use a selected inventory item on a hotspot.
function resolveUseItem(state, hotspot, itemId, audio) {
  if (hotspot.id === 'use-door' && itemId === 'key') return resolveUse(state, hotspot, audio);
  if (hotspot.id === 'use-lamp' && itemId === 'lighter') return resolveUse(state, hotspot, audio);
  if (hotspot.id === 'use-lamp' && itemId === 'lampFull') return resolveUse(state, hotspot, audio);
  openDialogue(state, 'system', NARRATION.noUse);
  if (audio) audio.error();
  return true;
}

export function resolveHotspot(state, hotspot, audio) {
  const itemId = state.selectedItem;
  state.selectedItem = null;
  if (hotspot.kind === 'travel') {
    travelTo(state, hotspot.target, audio);
    return true;
  }
  if (itemId && hotspot.kind !== 'talk') return resolveUseItem(state, hotspot, itemId, audio);
  if (hotspot.kind === 'talk') return resolveTalk(state, hotspot, audio);
  if (hotspot.kind === 'take') return resolveTake(state, hotspot, audio);
  if (hotspot.kind === 'look') return resolveLook(state, hotspot);
  if (hotspot.kind === 'use') return resolveUse(state, hotspot, audio);
  return false;
}

export function travelTo(state, target, audio) {
  state.sceneId = target;
  state.visited[target] = true;
  state.dialogue = null;
  state.pendingAction = null;
  state.selectedItem = null;
  // Enter from the side the player came from.
  state.playerX = target === 'pantai' ? 1150 : 120;
  state.playerTarget = state.playerX;
  state.walking = false;
  if (audio) audio.step();
}

// Combine two inventory items.
export function tryCombine(state, idA, idB, audio) {
  const recipe = findRecipe(idA, idB);
  if (!recipe) {
    openDialogue(state, 'system', 'Dua benda itu tidak bisa digabung.');
    if (audio) audio.error();
    return false;
  }
  removeItem(state.inventory, recipe.a);
  removeItem(state.inventory, recipe.b);
  addItem(state.inventory, recipe.result);
  if (audio) audio.combine();
  openDialogue(state, 'system', recipe.text);
  if (recipe.result === 'lampFilled') completeObjective(state, 'combine-oil');
  if (recipe.result === 'lampFull') completeObjective(state, 'combine-lens');
  return true;
}

// Click on the bottle in the inventory to read its letter.
export function useInventoryItem(state, id, audio) {
  if (id === 'bottle') {
    openDialogue(state, 'note', lineFor('note', state)[1]);
    return true;
  }
  return false;
}

export function visibleHotspots(state) {
  const scene = SCENES[state.sceneId];
  if (!scene) return [];
  return scene.hotspots.filter((h) => h.visible(state));
}

export function hotspotAt(state, x, y) {
  const list = visibleHotspots(state);
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const h = list[i];
    if (x >= h.x - h.w / 2 && x <= h.x + h.w / 2 && y >= h.y - h.h / 2 && y <= h.y + h.h / 2) return h;
  }
  return null;
}

// --- update ------------------------------------------------------------------
export function update(state, dt, audio) {
  state.time += dt;
  if (state.screen !== 'play') return;
  if (state.timeLeft > 0) state.timeLeft -= dt;
  if (state.toastTimer > 0) {
    state.toastTimer -= dt;
    if (state.toastTimer <= 0) state.toast = null;
  }
  updateParticles(state, dt);
  // Walk toward the target, then run the pending action on arrival.
  const dx = state.playerTarget - state.playerX;
  if (Math.abs(dx) > 6) {
    state.walking = true;
    state.facingLeft = dx < 0;
    const step = GAME.walkSpeed * dt;
    state.playerX += clamp(dx, -step, step);
    state.walkPhase += dt * 9;
    if (Math.random() < dt * 2 && audio) audio.step();
  } else {
    state.walking = false;
    if (state.pendingAction) {
      const action = state.pendingAction;
      state.pendingAction = null;
      resolveHotspot(state, action.hotspot, audio);
    }
  }
  if (audio) audio.updateMusic(dt, state.timeLeft < 300);
}

export function clickScene(state, x, y, audio) {
  if (state.screen !== 'play') return;
  // A click while dialogue is open dismisses it AND still processes the click
  // (a plain dismiss-only click felt like the game ate your input).
  if (state.dialogue) closeDialogue(state);
  const hotspot = hotspotAt(state, x, y);
  if (hotspot) {
    state.playerTarget = clamp(hotspot.x, 60, 1220);
    state.pendingAction = { hotspot };
    if (audio) audio.click();
    return;
  }
  // Walk to empty ground.
  if (y > 540) {
    state.playerTarget = clamp(x, 60, 1220);
    state.pendingAction = null;
    if (audio) audio.click();
  }
}

// --- save / load ---------------------------------------------------------------
export function saveGame(state) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      sceneId: state.sceneId,
      playerX: state.playerX,
      flags: state.flags,
      inventory: state.inventory,
      objectivesDone: state.objectivesDone,
      score: state.score,
      timeLeft: state.timeLeft,
      visited: state.visited,
    }));
    return true;
  } catch {
    return false;
  }
}

export function loadGame(state) {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object' || !SCENES[data.sceneId]) return false;
    state.sceneId = data.sceneId;
    state.playerX = data.playerX || 640;
    state.playerTarget = state.playerX;
    state.flags = data.flags || {};
    state.inventory = Array.isArray(data.inventory) ? data.inventory.filter((id) => ITEMS[id]) : [];
    state.objectivesDone = Array.isArray(data.objectivesDone) ? data.objectivesDone : [];
    state.score = data.score || 0;
    state.timeLeft = data.timeLeft || GAME.timerSeconds;
    state.visited = data.visited || { dermaga: true, rumah: true };
    state.screen = 'play';
    return true;
  } catch {
    return false;
  }
}

export function hasSave() {
  try {
    return localStorage.getItem(SAVE_KEY) !== null;
  } catch {
    return false;
  }
}

export function sceneName(state) {
  return SCENE_NAMES[state.sceneId] || state.sceneId;
}
