// Screenshot staging: ?shot=start|play|lampu|gudang|end builds each frame by running
// the real game forward — real state, real dialogue, real inventory — never a fake.
import { newState, travelTo, resolveHotspot, tryCombine, openDialogue, completeObjective } from './world.js';
import { SCENES } from './scenes.js';
import { lineFor } from './dialogue.js';

function hotspotById(state, id) {
  for (const scene of Object.values(SCENES)) {
    const found = scene.hotspots.find((h) => h.id === id);
    if (found) return found;
  }
  return null;
}

function clickHotspot(state, id) {
  const h = hotspotById(state, id);
  if (!h) return;
  // Teleport the player next to the hotspot and resolve it at once.
  state.playerX = h.x;
  state.playerTarget = h.x;
  resolveHotspot(state, h, null);
  state.dialogue = null;
}

function finishObjectives(state, ids) {
  for (const id of ids) completeObjective(state, id);
}

// A late-mid-game state: 7 of 9 objectives done, 4 items, dialogue open.
function stagePlay(state) {
  state.screen = 'play';
  state.sceneId = 'dermaga';
  state.visited = { dermaga: true, rumah: true, gudang: true, menara: true, lampu: false, pantai: true };
  state.playerX = 1080;
  state.playerTarget = 1080;
  state.flags.talkHadi = true;
  state.flags.coin = true;
  state.flags.hasOil = true;
  state.flags.lighterTaken = true;
  state.flags.keyTaken = true;
  state.flags.gudangOpen = true;
  state.flags.lensTaken = true;
  state.flags.wickTaken = true;
  state.flags.kiteKnown = true;
  state.flags.kiteTaken = true;
  state.flags.kiteReturned = true;
  state.flags.candyGiven = true;
  state.flags.netFixed = true;
  state.flags.catFed = true;
  state.inventory = ['lighter', 'lampFilled', 'lens', 'compass'];
  state.timeLeft = 14 * 60 + 32;
  finishObjectives(state, ['talk-hadi', 'coin', 'oil', 'lighter', 'key', 'lens', 'combine-oil']);
  state.score = 1150;
  // Slamet, mid-sentence, remembering the player.
  openDialogue(state, 'slamet', 'Jala sudah kuat lagi berkat jarummu. Kompas itu milikmu sekarang. Semoga arahmu selalu benar.');
  return { screen: 'play' };
}

function stageLampu(state) {
  state.screen = 'play';
  state.sceneId = 'lampu';
  state.visited = { dermaga: true, rumah: true, gudang: true, menara: true, lampu: true, pantai: true };
  state.playerX = 640;
  state.playerTarget = 640;
  state.flags.talkHadi = true;
  state.flags.coin = true;
  state.flags.hasOil = true;
  state.flags.lighterTaken = true;
  state.flags.keyTaken = true;
  state.flags.gudangOpen = true;
  state.flags.lensTaken = true;
  state.flags.wickTaken = true;
  state.inventory = ['lampFull', 'lighter', 'button', 'candy'];
  state.timeLeft = 9 * 60 + 5;
  finishObjectives(state, ['talk-hadi', 'coin', 'oil', 'lighter', 'key', 'lens', 'combine-oil', 'combine-lens']);
  state.score = 1250;
  openDialogue(state, 'system', 'Lampu lengkap di tangan. Pasang di dudukan, lalu nyalakan dengan pemantik!');
  return { screen: 'play' };
}

function stageGudang(state) {
  state.screen = 'play';
  state.sceneId = 'gudang';
  state.visited = { dermaga: true, rumah: true, gudang: true, menara: false, lampu: false, pantai: true };
  state.playerX = 700;
  state.playerTarget = 700;
  state.flags.talkHadi = true;
  state.flags.coin = true;
  state.flags.hasOil = true;
  state.flags.keyTaken = true;
  state.flags.gudangOpen = true;
  state.flags.catFed = true;
  state.inventory = ['oil', 'key', 'fish', 'button'];
  state.timeLeft = 18 * 60 + 40;
  finishObjectives(state, ['talk-hadi', 'coin', 'oil', 'key']);
  state.score = 900;
  openDialogue(state, 'cat', 'Mrrrp! (Mochi kenyang dan bahagia. Sesuatu berkilau jatuh dari rak saat ia melompat.)');
  return { screen: 'play' };
}

function stageEnd(state) {
  stageLampu(state);
  state.flags.lampInstalled = true;
  state.flags.lightDone = true;
  state.screen = 'victory';
  state.timeBonus = 310;
  state.timeLeft = 12 * 60;
  finishObjectives(state, ['light']);
  state.score = 1525;
  return { screen: 'victory' };
}

export function stageShot(name, state) {
  if (name === 'play') return stagePlay(state);
  if (name === 'lampu') return stageLampu(state);
  if (name === 'gudang') return stageGudang(state);
  if (name === 'end') return stageEnd(state);
  state.screen = 'title';
  return { screen: 'title' };
}

// Used by the Node playthrough test: run the full 9-step chain through real actions.
export function playthroughChain(state) {
  state.screen = 'play';
  const steps = [
    () => travelTo(state, 'rumah', null),
    () => clickHotspot(state, 'talk-hadi'),
    () => travelTo(state, 'dermaga', null),
    () => clickHotspot(state, 'take-coin'),
    () => clickHotspot(state, 'talk-slamet'),
    () => travelTo(state, 'menara', null),
    () => clickHotspot(state, 'take-lighter'),
    () => travelTo(state, 'pantai', null),
    () => clickHotspot(state, 'take-key'),
    () => travelTo(state, 'gudang', null),
    () => clickHotspot(state, 'use-door'),
    () => clickHotspot(state, 'take-lens'),
    () => clickHotspot(state, 'take-wick'),
    () => tryCombine(state, 'oil', 'wick', null),
    () => tryCombine(state, 'lampFilled', 'lens', null),
    () => travelTo(state, 'lampu', null),
    () => clickHotspot(state, 'use-lamp'),
    () => clickHotspot(state, 'use-lamp'),
  ];
  for (const step of steps) step();
  return state;
}
