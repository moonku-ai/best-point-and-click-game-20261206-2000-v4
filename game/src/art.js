// Procedural art: every sprite is drawn in code — no image files. Characters read
// by silhouette: distinct coat, hat, scarf and size for each person.
import { PALETTE } from './config.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.closePath();
}

// --- sky, sea, ground -------------------------------------------------------
export function drawNightSky(ctx, width, height, stars, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, height * 0.62);
  grad.addColorStop(0, PALETTE.skyTop);
  grad.addColorStop(0.6, PALETTE.skyMid);
  grad.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height * 0.62);
  // Stars, some twinkling.
  for (const star of stars) {
    const tw = 0.55 + 0.45 * Math.sin(time * 1.7 + star.phase);
    ctx.globalAlpha = star.a * tw;
    ctx.fillStyle = '#dfe8f2';
    ctx.fillRect(star.x, star.y, star.s, star.s);
  }
  ctx.globalAlpha = 1;
  // Moon with glow.
  ctx.fillStyle = PALETTE.moonGlow;
  circle(ctx, 1060, 92, 64);
  ctx.fill();
  ctx.fillStyle = PALETTE.moon;
  circle(ctx, 1060, 92, 34);
  ctx.fill();
  ctx.fillStyle = 'rgba(180, 195, 215, 0.5)';
  circle(ctx, 1048, 84, 7);
  ctx.fill();
  circle(ctx, 1072, 102, 5);
  ctx.fill();
  // Drifting clouds.
  ctx.fillStyle = 'rgba(20, 45, 70, 0.85)';
  for (let i = 0; i < 3; i += 1) {
    const cx = ((i * 430 + time * 6) % (width + 320)) - 160;
    const cy = 60 + i * 46;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 120, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 70, cy + 8, 90, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawSea(ctx, width, y, height, time) {
  const grad = ctx.createLinearGradient(0, y, 0, y + height);
  grad.addColorStop(0, PALETTE.sea);
  grad.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, y, width, height);
  // Moon path shimmer.
  ctx.fillStyle = 'rgba(233, 238, 245, 0.10)';
  for (let i = 0; i < 7; i += 1) {
    const wob = Math.sin(time * 1.3 + i * 1.7) * 14;
    ctx.fillRect(1010 + wob, y + 8 + i * 13, 90 - i * 8, 4);
  }
  // Wave lines.
  ctx.strokeStyle = 'rgba(191, 227, 216, 0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row += 1) {
    ctx.beginPath();
    for (let x = 0; x <= width; x += 32) {
      const wy = y + 14 + row * 22 + Math.sin(x * 0.02 + time * 1.4 + row * 2) * 4;
      if (x === 0) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();
  }
}

export function drawRocks(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.rock;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x + w * 0.15, y + h * 0.25);
  ctx.lineTo(x + w * 0.4, y);
  ctx.lineTo(x + w * 0.65, y + h * 0.3);
  ctx.lineTo(x + w * 0.85, y + h * 0.1);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.rockLight;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.4, y);
  ctx.lineTo(x + w * 0.65, y + h * 0.3);
  ctx.lineTo(x + w * 0.5, y + h * 0.35);
  ctx.closePath();
  ctx.fill();
}

// --- lighthouse -------------------------------------------------------------
export function drawLighthouse(ctx, x, baseY, height, lit, time) {
  const w = 64;
  const top = baseY - height;
  // Tower with red-white bands.
  ctx.fillStyle = '#f2ead8';
  ctx.fillRect(x - w / 2, top + 40, w, height - 40);
  ctx.fillStyle = '#c65a4a';
  ctx.fillRect(x - w / 2, top + 40 + (height - 40) * 0.3, w, 26);
  ctx.fillRect(x - w / 2, top + 40 + (height - 40) * 0.65, w, 26);
  ctx.fillStyle = PALETTE.stoneDark;
  ctx.fillRect(x - w / 2 - 6, baseY - 4, w + 12, 8);
  // Gallery + lamp room.
  ctx.fillStyle = '#2c3542';
  ctx.fillRect(x - 44, top + 8, 88, 34);
  ctx.fillStyle = lit ? PALETTE.lanternGlass : '#3c4757';
  ctx.fillRect(x - 30, top + 12, 60, 26);
  ctx.fillStyle = '#2c3542';
  ctx.beginPath();
  ctx.moveTo(x - 36, top + 12);
  ctx.lineTo(x, top - 14);
  ctx.lineTo(x + 36, top + 12);
  ctx.closePath();
  ctx.fill();
  // Rotating beam when lit.
  if (lit) {
    const angle = Math.sin(time * 0.7) * 0.5;
    ctx.save();
    ctx.translate(x, top + 24);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, 560, 0);
    beam.addColorStop(0, 'rgba(255, 217, 138, 0.55)');
    beam.addColorStop(1, 'rgba(255, 217, 138, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(560, -70);
    ctx.lineTo(560, 70);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = 'rgba(255, 217, 138, 0.25)';
    circle(ctx, x, top + 24, 46);
    ctx.fill();
  }
}

// --- people -----------------------------------------------------------------
function drawHead(ctx, x, y, skin, hair, hat) {
  ctx.fillStyle = skin;
  circle(ctx, x, y, 15);
  ctx.fill();
  if (hat === 'cap') {
    ctx.fillStyle = '#3c4757';
    ctx.beginPath();
    ctx.arc(x, y - 3, 15, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(x - 15, y - 6, 30, 5);
    ctx.fillRect(x + 8, y - 6, 14, 4);
  } else if (hat === 'straw') {
    ctx.fillStyle = '#d8b25a';
    ctx.beginPath();
    ctx.ellipse(x, y - 6, 22, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b8923f';
    ctx.beginPath();
    ctx.arc(x, y - 8, 11, Math.PI, 0);
    ctx.fill();
  } else if (hat === 'hair') {
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.arc(x, y - 4, 15, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(x - 15, y - 4, 6, 12);
    ctx.fillRect(x + 9, y - 4, 6, 12);
  } else if (hat === 'ribbon') {
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.arc(x, y - 4, 14, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#e05a7a';
    ctx.beginPath();
    ctx.moveTo(x - 4, y - 18);
    ctx.lineTo(x + 4, y - 18);
    ctx.lineTo(x, y - 10);
    ctx.closePath();
    ctx.fill();
  }
  // Eyes.
  ctx.fillStyle = '#101820';
  ctx.fillRect(x - 7, y - 1, 3, 4);
  ctx.fillRect(x + 4, y - 1, 3, 4);
}

function drawBody(ctx, x, y, coat, scarf, scale, walking, phase) {
  const s = scale;
  // Legs (walking swing).
  const swing = walking ? Math.sin(phase) * 5 * s : 0;
  ctx.strokeStyle = '#2c3542';
  ctx.lineWidth = 7 * s;
  ctx.beginPath();
  ctx.moveTo(x - 3 * s, y);
  ctx.lineTo(x - 3 * s + swing, y + 26 * s);
  ctx.moveTo(x + 3 * s, y);
  ctx.lineTo(x + 3 * s - swing, y + 26 * s);
  ctx.stroke();
  // Coat: trapezoid, wider at the hem.
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(x - 13 * s, y - 26 * s);
  ctx.lineTo(x + 13 * s, y - 26 * s);
  ctx.lineTo(x + 19 * s, y + 2 * s);
  ctx.lineTo(x - 19 * s, y + 2 * s);
  ctx.closePath();
  ctx.fill();
  // Arms.
  ctx.strokeStyle = coat;
  ctx.lineWidth = 6 * s;
  ctx.beginPath();
  ctx.moveTo(x - 12 * s, y - 22 * s);
  ctx.lineTo(x - 17 * s, y - 2 * s);
  ctx.moveTo(x + 12 * s, y - 22 * s);
  ctx.lineTo(x + 17 * s, y - 2 * s);
  ctx.stroke();
  // Scarf.
  if (scarf) {
    ctx.fillStyle = scarf;
    ctx.fillRect(x - 11 * s, y - 28 * s, 22 * s, 6 * s);
    ctx.fillRect(x + 6 * s, y - 24 * s, 6 * s, 14 * s);
  }
  // Neck bridge so the head never floats.
  ctx.fillStyle = '#e8b98a';
  ctx.fillRect(x - 4 * s, y - 32 * s, 8 * s, 8 * s);
}

// Nadia: blue raincoat, amber scarf. The player character.
export function drawNadia(ctx, x, groundY, scale, walking, phase, facingLeft) {
  ctx.save();
  if (facingLeft) {
    ctx.translate(x, 0);
    ctx.scale(-1, 1);
    ctx.translate(-x, 0);
  }
  drawBody(ctx, x, groundY - 26 * scale, '#3f7fb8', PALETTE.lampAmber, scale, walking, phase);
  drawHead(ctx, x, groundY - 62 * scale, '#e8b98a', '#2c3542', 'hair');
  // Raincoat hood rim.
  ctx.strokeStyle = '#2c5a80';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, groundY - 62 * scale, 17, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
  ctx.restore();
}

export function drawHadi(ctx, x, groundY, scale) {
  drawBody(ctx, x, groundY - 26 * scale, '#6b4a2f', null, scale, false, 0);
  drawHead(ctx, x, groundY - 62 * scale, '#d8a67e', null, 'cap');
  // Beard.
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath();
  ctx.moveTo(x - 11, groundY - 58 * scale);
  ctx.lineTo(x + 11, groundY - 58 * scale);
  ctx.lineTo(x, groundY - 40 * scale);
  ctx.closePath();
  ctx.fill();
}

export function drawSlamet(ctx, x, groundY, scale) {
  drawBody(ctx, x, groundY - 26 * scale, '#4a7a6a', null, scale, false, 0);
  drawHead(ctx, x, groundY - 62 * scale, '#c99a6e', null, 'straw');
  // Fishing rod leaning.
  ctx.strokeStyle = '#8a613c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 22, groundY - 70);
  ctx.lineTo(x + 34, groundY + 4);
  ctx.stroke();
}

export function drawRani(ctx, x, groundY, scale) {
  const s = scale * 0.72;
  drawBody(ctx, x, groundY - 26 * s, '#e05a7a', null, s, false, 0);
  drawHead(ctx, x, groundY - 62 * s, '#eec39a', '#2c3542', 'ribbon');
}

export function drawCat(ctx, x, groundY, scale, time) {
  const bob = Math.sin(time * 2) * 1.5;
  ctx.fillStyle = '#c9a86a';
  // Body.
  ctx.beginPath();
  ctx.ellipse(x, groundY - 12 + bob, 20 * scale, 11 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head + ears.
  circle(ctx, x + 20 * scale, groundY - 26 + bob, 10 * scale);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 13 * scale, groundY - 33 + bob);
  ctx.lineTo(x + 16 * scale, groundY - 42 + bob);
  ctx.lineTo(x + 20 * scale, groundY - 33 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 22 * scale, groundY - 33 + bob);
  ctx.lineTo(x + 26 * scale, groundY - 42 + bob);
  ctx.lineTo(x + 29 * scale, groundY - 33 + bob);
  ctx.closePath();
  ctx.fill();
  // Tail, curved.
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 5 * scale;
  ctx.beginPath();
  ctx.moveTo(x - 18 * scale, groundY - 12 + bob);
  ctx.quadraticCurveTo(x - 32 * scale, groundY - 22 + bob, x - 26 * scale, groundY - 34 + bob);
  ctx.stroke();
  ctx.fillStyle = '#101820';
  ctx.fillRect(x + 17 * scale, groundY - 28 + bob, 2, 3);
}

export function drawGull(ctx, x, y, scale, time) {
  const flap = Math.sin(time * 6) * 0.5;
  ctx.fillStyle = '#e8eef5';
  ctx.beginPath();
  ctx.ellipse(x, y, 16 * scale, 9 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, x + 15 * scale, y - 4, 7 * scale);
  ctx.fill();
  ctx.fillStyle = '#e07856';
  ctx.beginPath();
  ctx.moveTo(x + 21 * scale, y - 5);
  ctx.lineTo(x + 28 * scale, y - 2);
  ctx.lineTo(x + 21 * scale, y - 1);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#dfe8f2';
  ctx.lineWidth = 4 * scale;
  ctx.beginPath();
  ctx.moveTo(x - 6 * scale, y - 2);
  ctx.quadraticCurveTo(x - 22 * scale, y - 16 - flap * 10, x - 30 * scale, y - 4);
  ctx.stroke();
}

// --- portraits for the dialogue box ------------------------------------------
export function drawPortrait(ctx, who, x, y, size) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, size / 2, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#14324a';
  ctx.fillRect(x - size / 2, y - size / 2, size, size);
  const s = size / 96;
  if (who === 'nadia') drawNadia(ctx, x, y + size * 0.42, s * 1.15, false, 0, false);
  else if (who === 'hadi') drawHadi(ctx, x, y + size * 0.42, s * 1.15);
  else if (who === 'slamet') drawSlamet(ctx, x, y + size * 0.42, s * 1.15);
  else if (who === 'rani') drawRani(ctx, x, y + size * 0.42, s * 1.15);
  else if (who === 'cat') drawCat(ctx, x, y + size * 0.3, s * 1.6, 0);
  else if (who === 'gull') drawGull(ctx, x, y, s * 2.2, 0);
  else if (who === 'note') {
    ctx.fillStyle = '#7fc4b8';
    ctx.font = `bold ${Math.floor(size * 0.5)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✉', x, y + 2);
  } else {
    // Narration is Nadia's own thought — show her.
    drawNadia(ctx, x, y + size * 0.42, s * 1.15, false, 0, false);
  }
  ctx.restore();
  ctx.strokeStyle = PALETTE.panelBorder;
  ctx.lineWidth = 2;
  circle(ctx, x, y, size / 2);
  ctx.stroke();
}

// --- item icons (drawn into the DOM inventory via small canvases) -------------
export function drawItemIcon(ctx, icon, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = 2;
  if (icon === 'coin') {
    ctx.fillStyle = '#c8ccd4';
    circle(ctx, 0, 0, 11 * s);
    ctx.fill();
    ctx.strokeStyle = '#8a8f98';
    circle(ctx, 0, 0, 11 * s);
    ctx.stroke();
    ctx.fillStyle = '#8a8f98';
    ctx.font = `bold ${Math.floor(13 * s)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('₤', 0, 1);
  } else if (icon === 'oil') {
    ctx.fillStyle = '#2c3542';
    roundRect(ctx, -7 * s, -10 * s, 14 * s, 22 * s, 3 * s);
    ctx.fill();
    ctx.fillStyle = '#d8a24a';
    roundRect(ctx, -5 * s, -4 * s, 10 * s, 14 * s, 2 * s);
    ctx.fill();
    ctx.fillStyle = '#8a613c';
    ctx.fillRect(-3 * s, -14 * s, 6 * s, 5 * s);
  } else if (icon === 'lighter') {
    ctx.fillStyle = '#c9a86a';
    roundRect(ctx, -6 * s, -8 * s, 12 * s, 20 * s, 2 * s);
    ctx.fill();
    ctx.fillStyle = '#e07856';
    circle(ctx, 0, -12 * s, 4 * s);
    ctx.fill();
  } else if (icon === 'key') {
    ctx.strokeStyle = '#e8c96a';
    ctx.lineWidth = 3 * s;
    circle(ctx, -5 * s, 0, 6 * s);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1 * s, 0);
    ctx.lineTo(12 * s, 0);
    ctx.moveTo(8 * s, 0);
    ctx.lineTo(8 * s, 6 * s);
    ctx.moveTo(12 * s, 0);
    ctx.lineTo(12 * s, 6 * s);
    ctx.stroke();
  } else if (icon === 'lens') {
    ctx.strokeStyle = '#9fd8e8';
    ctx.lineWidth = 3 * s;
    circle(ctx, 0, 0, 10 * s);
    ctx.stroke();
    ctx.fillStyle = 'rgba(159, 216, 232, 0.35)';
    circle(ctx, 0, 0, 10 * s);
    ctx.fill();
    ctx.strokeStyle = '#e8eef5';
    ctx.beginPath();
    ctx.moveTo(-6 * s, -6 * s);
    ctx.lineTo(2 * s, 2 * s);
    ctx.stroke();
  } else if (icon === 'wick') {
    ctx.strokeStyle = '#f2e3c0';
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(0, 10 * s);
    ctx.quadraticCurveTo(6 * s, 0, 0, -10 * s);
    ctx.stroke();
  } else if (icon === 'lamp' || icon === 'lampfull') {
    ctx.fillStyle = icon === 'lampfull' ? '#ffd98a' : '#ffb347';
    ctx.beginPath();
    ctx.moveTo(-8 * s, 10 * s);
    ctx.lineTo(-4 * s, -6 * s);
    ctx.lineTo(4 * s, -6 * s);
    ctx.lineTo(8 * s, 10 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2c3542';
    ctx.fillRect(-6 * s, 10 * s, 12 * s, 3 * s);
    if (icon === 'lampfull') {
      ctx.strokeStyle = '#9fd8e8';
      ctx.lineWidth = 2 * s;
      circle(ctx, 0, -2 * s, 5 * s);
      ctx.stroke();
    }
  } else if (icon === 'kite') {
    ctx.fillStyle = '#e05a7a';
    ctx.beginPath();
    ctx.moveTo(0, -12 * s);
    ctx.lineTo(9 * s, 0);
    ctx.lineTo(0, 12 * s);
    ctx.lineTo(-9 * s, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fff3d6';
    ctx.beginPath();
    ctx.moveTo(0, -12 * s);
    ctx.lineTo(0, 12 * s);
    ctx.moveTo(-9 * s, 0);
    ctx.lineTo(9 * s, 0);
    ctx.stroke();
  } else if (icon === 'candy') {
    ctx.fillStyle = '#f2b8c6';
    circle(ctx, 0, 0, 7 * s);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-7 * s, 0);
    ctx.lineTo(-13 * s, -5 * s);
    ctx.lineTo(-13 * s, 5 * s);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(7 * s, 0);
    ctx.lineTo(13 * s, -5 * s);
    ctx.lineTo(13 * s, 5 * s);
    ctx.closePath();
    ctx.fill();
  } else if (icon === 'fish') {
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 11 * s, 5 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(10 * s, 0);
    ctx.lineTo(16 * s, -5 * s);
    ctx.lineTo(16 * s, 5 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#101820';
    circle(ctx, -6 * s, -1 * s, 1.5 * s);
    ctx.fill();
  } else if (icon === 'button') {
    ctx.fillStyle = '#ffd700';
    circle(ctx, 0, 0, 9 * s);
    ctx.fill();
    ctx.fillStyle = '#8a6d00';
    circle(ctx, -3 * s, -3 * s, 1.5 * s);
    ctx.fill();
    circle(ctx, 3 * s, -3 * s, 1.5 * s);
    ctx.fill();
    circle(ctx, -3 * s, 3 * s, 1.5 * s);
    ctx.fill();
    circle(ctx, 3 * s, 3 * s, 1.5 * s);
    ctx.fill();
  } else if (icon === 'needle') {
    ctx.strokeStyle = '#b8c4d0';
    ctx.lineWidth = 2.5 * s;
    ctx.beginPath();
    ctx.moveTo(-12 * s, 8 * s);
    ctx.lineTo(12 * s, -8 * s);
    ctx.stroke();
    circle(ctx, -12 * s, 8 * s, 2.5 * s);
    ctx.stroke();
  } else if (icon === 'compass') {
    ctx.fillStyle = '#d8b25a';
    circle(ctx, 0, 0, 11 * s);
    ctx.fill();
    ctx.fillStyle = '#f2ead8';
    circle(ctx, 0, 0, 8 * s);
    ctx.fill();
    ctx.fillStyle = '#e07856';
    ctx.beginPath();
    ctx.moveTo(0, -6 * s);
    ctx.lineTo(2 * s, 0);
    ctx.lineTo(0, 6 * s);
    ctx.lineTo(-2 * s, 0);
    ctx.closePath();
    ctx.fill();
  } else if (icon === 'bottle') {
    ctx.fillStyle = 'rgba(127, 196, 184, 0.75)';
    roundRect(ctx, -6 * s, -8 * s, 12 * s, 20 * s, 3 * s);
    ctx.fill();
    ctx.fillStyle = '#8a613c';
    ctx.fillRect(-3 * s, -13 * s, 6 * s, 6 * s);
    ctx.fillStyle = '#f2ead8';
    ctx.fillRect(-4 * s, -2 * s, 8 * s, 6 * s);
  }
  ctx.restore();
}

// --- hotspot marker ----------------------------------------------------------
export function drawHotspotMarker(ctx, x, y, time, kind) {
  const pulse = 1 + Math.sin(time * 3 + x) * 0.12;
  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = kind === 'talk' ? '#ffb347' : kind === 'take' ? '#7fd08a' : kind === 'travel' ? '#9fd8e8' : '#fff3d6';
  ctx.beginPath();
  ctx.arc(x, y, 7 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.35;
  ctx.beginPath();
  ctx.arc(x, y, 13 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
