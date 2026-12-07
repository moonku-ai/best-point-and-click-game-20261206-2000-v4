// Render: paints the canvas — scene backdrop, NPCs, the player, hotspot markers
// with labels, particles, rain and lightning. DOM panels live in main.js.
import { GAME, PALETTE } from './config.js';
import { SCENES } from './scenes.js';
import { visibleHotspots } from './world.js';
import { drawNadia, drawHadi, drawSlamet, drawRani, drawCat, drawGull, drawHotspotMarker } from './art.js';

const NPC_DRAW = {
  hadi: drawHadi,
  slamet: drawSlamet,
  rani: drawRani,
  cat: drawCat,
  gull: drawGull,
};

function drawCharacter(ctx, npc, state) {
  const fn = NPC_DRAW[npc.who];
  if (!fn) return;
  const groundY = npc.who === 'gull' ? 545 : GAME.groundY;
  if (npc.who === 'gull') fn(ctx, npc.x, groundY, npc.scale, state.time);
  else if (npc.who === 'cat') fn(ctx, npc.x, GAME.groundY, npc.scale, state.time);
  else fn(ctx, npc.x, GAME.groundY, npc.scale);
}

function drawLabel(ctx, text, x, y) {
  ctx.font = '600 15px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 18;
  const lx = Math.max(8, Math.min(1280 - w - 8, x - w / 2));
  const ly = y - 34;
  ctx.fillStyle = 'rgba(8, 20, 38, 0.88)';
  ctx.beginPath();
  ctx.roundRect(lx, ly, w, 26, 7);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelBorder;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, lx + w / 2, ly + 14);
}

function drawParticles(ctx, state) {
  for (const p of state.particles) {
    if (p.kind === 'rain') {
      ctx.strokeStyle = 'rgba(191, 227, 216, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - 3, p.y + 12);
      ctx.stroke();
    } else if (p.kind === 'spray') {
      ctx.fillStyle = `rgba(191, 227, 216, ${Math.max(0, p.life)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'moth') {
      const glow = 0.5 + 0.5 * Math.sin(state.time * 5 + p.phase);
      ctx.fillStyle = `rgba(255, 217, 138, ${0.35 + 0.4 * glow})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function renderScene(ctx, state, hoverHotspot) {
  const scene = SCENES[state.sceneId];
  ctx.clearRect(0, 0, GAME.width, GAME.height);
  scene.paint(ctx, state, state.time);
  // NPCs.
  for (const npc of scene.npcs) drawCharacter(ctx, npc, state);
  // The player, walking with a little bob.
  const bob = state.walking ? Math.abs(Math.sin(state.walkPhase)) * 3 : Math.sin(state.time * 2) * 1;
  drawNadia(ctx, state.playerX, GAME.groundY - bob, 1.3, state.walking, state.walkPhase, state.facingLeft);
  // Hotspot markers + labels (label on hover, or always for travel arrows).
  const spots = visibleHotspots(state);
  for (const h of spots) {
    const markerY = h.kind === 'travel' ? h.y : h.y - h.h / 2 - 14;
    drawHotspotMarker(ctx, h.x, markerY, state.time, h.kind);
    if (h.kind === 'travel') {
      ctx.fillStyle = PALETTE.cream;
      ctx.font = '700 22px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(h.target === 'lampu' ? '↑' : h.x < 200 ? '←' : '→', h.x, h.y + 2);
      drawLabel(ctx, h.label, h.x, h.y + 44);
    } else if (hoverHotspot && hoverHotspot.id === h.id) {
      drawLabel(ctx, h.label, h.x, h.y - h.h / 2 - 6);
    }
  }
  drawParticles(ctx, state);
  // Lightning flash.
  if (state.lightningFlash > 0) {
    ctx.fillStyle = `rgba(233, 238, 245, ${Math.min(0.28, state.lightningFlash)})`;
    ctx.fillRect(0, 0, GAME.width, GAME.height);
  }
  // Vignette: a soft dark edge so the scene reads as painted, not flat.
  const vg = ctx.createRadialGradient(640, 360, 320, 640, 360, 780);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, GAME.width, GAME.height);
}

// Title screen backdrop: the lighthouse beam over the bay.
export function renderTitleBackdrop(ctx, state) {
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, '#081426');
  grad.addColorStop(0.55, '#0d2138');
  grad.addColorStop(1, '#0a2e3d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#e9eef5';
  ctx.beginPath();
  ctx.arc(1060, 92, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f4c5c';
  ctx.fillRect(0, 470, 1280, 250);
  ctx.strokeStyle = 'rgba(191, 227, 216, 0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row += 1) {
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 32) {
      const wy = 490 + row * 30 + Math.sin(x * 0.02 + state.time * 1.4 + row * 2) * 4;
      if (x === 0) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();
  }
  // The lighthouse, beam on.
  ctx.save();
  ctx.translate(640, 0);
  ctx.fillStyle = '#f2ead8';
  ctx.fillRect(-32, 200, 64, 270);
  ctx.fillStyle = '#c65a4a';
  ctx.fillRect(-32, 280, 64, 26);
  ctx.fillRect(-32, 380, 64, 26);
  ctx.fillStyle = '#2c3542';
  ctx.fillRect(-44, 168, 88, 34);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(-30, 172, 60, 26);
  const angle = Math.sin(state.time * 0.6) * 0.4;
  ctx.save();
  ctx.translate(0, 184);
  ctx.rotate(angle);
  const beam = ctx.createLinearGradient(0, 0, 620, 0);
  beam.addColorStop(0, 'rgba(255, 217, 138, 0.5)');
  beam.addColorStop(1, 'rgba(255, 217, 138, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(620, -70);
  ctx.lineTo(620, 70);
  ctx.lineTo(0, 14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.restore();
}
