// Scenes: each one paints its own backdrop and lists its hotspots. A hotspot is
// data only — world.js decides what a click on it does.
import { PALETTE } from './config.js';
import { drawNightSky, drawSea, drawRocks, drawLighthouse, roundRect, circle } from './art.js';

// Travel arrow hotspot between scenes.
function travel(id, x, y, target, label) {
  return { id, x, y, w: 70, h: 70, label, kind: 'travel', target, visible: () => true };
}

function hs(id, x, y, w, h, label, kind, visible) {
  return { id, x, y, w, h, label, kind, visible: visible || (() => true) };
}

export const SCENES = {
  dermaga: {
    npcs: [
      { who: 'slamet', x: 950, scale: 1.25 },
      { who: 'rani', x: 720, scale: 1.25 },
    ],
    paint(ctx, state, time) {
      drawNightSky(ctx, 1280, 720, state.stars, time);
      // Lighthouse silhouette across the bay, unlit until the end.
      drawLighthouse(ctx, 1150, 470, 300, state.flags.lightDone, time);
      drawSea(ctx, 1280, 470, 130, time);
      // Wooden pier.
      ctx.fillStyle = PALETTE.woodDark;
      ctx.fillRect(0, 560, 1280, 160);
      ctx.fillStyle = PALETTE.wood;
      for (let i = 0; i < 16; i += 1) {
        ctx.fillRect(i * 82 + 2, 560, 78, 14);
      }
      ctx.fillStyle = PALETTE.woodLight;
      ctx.fillRect(0, 560, 1280, 6);
      // Pier posts into the sea.
      ctx.fillStyle = PALETTE.woodDark;
      ctx.fillRect(90, 574, 16, 60);
      ctx.fillRect(640, 574, 16, 60);
      ctx.fillRect(1180, 574, 16, 60);
      // Lamp post with the stuck kite.
      ctx.fillStyle = '#2c3542';
      ctx.fillRect(300, 380, 10, 182);
      ctx.fillStyle = state.flags.lightDone ? PALETTE.lanternGlass : '#3c4757';
      circle(ctx, 305, 372, 16);
      ctx.fill();
      if (!state.flags.kiteTaken) {
        ctx.fillStyle = '#e05a7a';
        ctx.beginPath();
        ctx.moveTo(305, 330);
        ctx.lineTo(335, 356);
        ctx.lineTo(305, 382);
        ctx.lineTo(275, 356);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#fff3d6';
        ctx.beginPath();
        ctx.moveTo(305, 330);
        ctx.lineTo(305, 382);
        ctx.moveTo(275, 356);
        ctx.lineTo(335, 356);
        ctx.stroke();
      }
      // Old chest.
      ctx.fillStyle = PALETTE.woodLight;
      roundRect(ctx, 170, 520, 90, 52, 6);
      ctx.fill();
      ctx.fillStyle = PALETTE.woodDark;
      ctx.fillRect(170, 540, 90, 8);
      ctx.fillStyle = '#d8b25a';
      ctx.fillRect(206, 534, 18, 14);
      // Fishing boat bobbing.
      const bob = Math.sin(time * 1.1) * 3;
      ctx.fillStyle = '#4a3220';
      ctx.beginPath();
      ctx.moveTo(950, 500 + bob);
      ctx.lineTo(1120, 500 + bob);
      ctx.lineTo(1090, 528 + bob);
      ctx.lineTo(980, 528 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#8a613c';
      ctx.fillRect(1020, 452 + bob, 8, 50);
      ctx.fillStyle = '#e8e0d0';
      ctx.beginPath();
      ctx.moveTo(1028, 456 + bob);
      ctx.lineTo(1028, 500 + bob);
      ctx.lineTo(1075, 500 + bob);
      ctx.closePath();
      ctx.fill();
      // Rope coil + barrel and crate for a lived-in pier.
      ctx.strokeStyle = '#c9a86a';
      ctx.lineWidth = 4;
      circle(ctx, 560, 585, 16);
      ctx.stroke();
      circle(ctx, 560, 585, 9);
      ctx.stroke();
      ctx.fillStyle = '#7a5a34';
      ctx.beginPath();
      ctx.ellipse(620, 585, 18, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8a613c';
      ctx.fillRect(600, 570, 40, 6);
      ctx.fillRect(600, 592, 40, 6);
    },
    hotspots: [
      hs('talk-slamet', 920, 470, 90, 130, 'Pak Slamet', 'talk'),
      hs('talk-rani', 690, 490, 80, 110, 'Rani', 'talk'),
      hs('take-coin', 170, 500, 95, 80, 'Peti Tua', 'take', (s) => !s.flags.coin),
      hs('look-chest', 170, 500, 95, 80, 'Peti Tua', 'look', (s) => s.flags.coin),
      hs('take-kite', 275, 320, 70, 70, 'Layang-layang', 'take', (s) => !s.flags.kiteTaken && s.flags.kiteKnown),
      hs('look-boat', 950, 450, 170, 90, 'Perahu', 'look'),
      hs('look-sea', 60, 470, 120, 60, 'Laut Malam', 'look'),
      travel('go-rumah', 1210, 500, 'rumah', 'Rumah Penjaga →'),
      travel('go-pantai', 30, 500, 'pantai', '← Pantai Karang'),
    ],
  },

  rumah: {
    npcs: [{ who: 'hadi', x: 900, scale: 1.3 }],
    paint(ctx, state, time) {
      drawNightSky(ctx, 1280, 720, state.stars, time);
      // Keeper's house: stone wall, warm window, wooden door.
      ctx.fillStyle = '#3c4757';
      ctx.fillRect(0, 180, 1280, 380);
      ctx.fillStyle = '#46536a';
      for (let y = 200; y < 540; y += 34) ctx.fillRect(0, y, 1280, 3);
      // Roof.
      ctx.fillStyle = '#2c3542';
      ctx.beginPath();
      ctx.moveTo(0, 180);
      ctx.lineTo(640, 90);
      ctx.lineTo(1280, 180);
      ctx.closePath();
      ctx.fill();
      // Warm window.
      ctx.fillStyle = '#2c3542';
      ctx.fillRect(150, 260, 150, 130);
      ctx.fillStyle = PALETTE.lanternGlass;
      ctx.fillRect(160, 270, 130, 110);
      ctx.fillStyle = '#2c3542';
      ctx.fillRect(220, 270, 8, 110);
      ctx.fillRect(160, 320, 130, 8);
      // Curtain shadow of a cat on the sill.
      ctx.fillStyle = '#2c3542';
      ctx.beginPath();
      ctx.moveTo(180, 380);
      ctx.lineTo(195, 350);
      ctx.lineTo(210, 380);
      ctx.closePath();
      ctx.fill();
      // Door.
      ctx.fillStyle = PALETTE.woodDark;
      ctx.fillRect(1010, 280, 130, 280);
      ctx.fillStyle = PALETTE.wood;
      ctx.fillRect(1020, 290, 110, 260);
      ctx.fillStyle = '#d8b25a';
      circle(ctx, 1115, 420, 6);
      ctx.fill();
      // Map table.
      ctx.fillStyle = PALETTE.wood;
      ctx.fillRect(430, 480, 220, 16);
      ctx.fillStyle = PALETTE.woodDark;
      ctx.fillRect(445, 496, 12, 70);
      ctx.fillRect(620, 496, 12, 70);
      ctx.fillStyle = '#f2ead8';
      ctx.save();
      ctx.translate(540, 470);
      ctx.rotate(-0.04);
      ctx.fillRect(-80, -28, 160, 56);
      ctx.strokeStyle = '#4a7a6a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-70, 10);
      ctx.quadraticCurveTo(0, -20, 70, 5);
      ctx.stroke();
      ctx.fillStyle = '#c65a4a';
      ctx.beginPath();
      ctx.moveTo(40, -12);
      ctx.lineTo(48, 0);
      ctx.lineTo(32, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      // Radio on the shelf.
      ctx.fillStyle = '#2c3542';
      ctx.fillRect(760, 430, 90, 60);
      ctx.fillStyle = PALETTE.lanternGlass;
      circle(ctx, 778, 455, 8);
      ctx.fill();
      ctx.strokeStyle = '#c8ccd4';
      ctx.beginPath();
      ctx.moveTo(840, 430);
      ctx.lineTo(870, 380);
      ctx.stroke();
      // Stove with a small flame.
      ctx.fillStyle = '#1c2733';
      roundRect(ctx, 60, 460, 90, 100, 8);
      ctx.fill();
      const flick = 8 + Math.sin(time * 9) * 3;
      ctx.fillStyle = '#e07856';
      ctx.beginPath();
      ctx.moveTo(105, 452 - flick);
      ctx.quadraticCurveTo(118, 470, 105, 478);
      ctx.quadraticCurveTo(92, 470, 105, 452 - flick);
      ctx.fill();
      // Needle on the table (visible until taken).
      if (!state.flags.needleTaken) {
        ctx.strokeStyle = '#b8c4d0';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(600, 462);
        ctx.lineTo(640, 452);
        ctx.stroke();
      }
      // Floor.
      ctx.fillStyle = '#2c2418';
      ctx.fillRect(0, 560, 1280, 160);
      ctx.fillStyle = '#3a2f1e';
      for (let i = 0; i < 16; i += 1) ctx.fillRect(i * 82 + 2, 560, 78, 10);
    },
    hotspots: [
      hs('talk-hadi', 860, 440, 100, 150, 'Pak Hadi', 'talk'),
      hs('look-map', 460, 440, 160, 60, 'Peta Laut', 'look'),
      hs('take-needle', 590, 440, 70, 40, 'Jarum Layar', 'take', (s) => !s.flags.needleTaken && s.flags.talkHadi),
      hs('look-radio', 750, 420, 100, 80, 'Radio Tua', 'look'),
      hs('look-stove', 50, 440, 110, 120, 'Kompor', 'look'),
      hs('look-window', 150, 260, 150, 130, 'Jendela', 'look'),
      travel('go-dermaga', 30, 500, 'dermaga', '← Dermaga Batu'),
      travel('go-gudang', 1210, 500, 'gudang', 'Gudang →'),
    ],
  },

  gudang: {
    npcs: [{ who: 'cat', x: 880, scale: 1.2 }],
    paint(ctx, state, time) {
      // Dark shed interior.
      ctx.fillStyle = '#1a222c';
      ctx.fillRect(0, 0, 1280, 720);
      ctx.fillStyle = '#222e3a';
      ctx.fillRect(0, 0, 1280, 60);
      // A single hanging bulb.
      ctx.strokeStyle = '#2c3542';
      ctx.beginPath();
      ctx.moveTo(640, 60);
      ctx.lineTo(640, 110);
      ctx.stroke();
      ctx.fillStyle = PALETTE.lanternGlass;
      circle(ctx, 640, 122, 14);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 217, 138, 0.12)';
      circle(ctx, 640, 122, 120);
      ctx.fill();
      // Shelves with cans and jars.
      ctx.fillStyle = PALETTE.woodDark;
      ctx.fillRect(80, 300, 320, 14);
      ctx.fillRect(80, 430, 320, 14);
      for (let i = 0; i < 5; i += 1) {
        ctx.fillStyle = i % 2 ? '#7a6a4a' : '#5d6b7d';
        ctx.fillRect(100 + i * 58, 262, 34, 38);
      }
      for (let i = 0; i < 4; i += 1) {
        ctx.fillStyle = i % 2 ? '#4a7a6a' : '#8a613c';
        ctx.fillRect(110 + i * 70, 392, 40, 38);
      }
      // Locked door (opens after the key).
      ctx.fillStyle = state.flags.gudangOpen ? '#3a2f1e' : PALETTE.woodDark;
      ctx.fillRect(1050, 240, 150, 320);
      ctx.fillStyle = PALETTE.wood;
      ctx.fillRect(1062, 252, 126, 296);
      if (!state.flags.gudangOpen) {
        ctx.fillStyle = '#d8b25a';
        ctx.fillRect(1170, 390, 22, 30);
        circle(ctx, 1181, 384, 10);
        ctx.fill();
      } else {
        // Inside the opened cupboard: lens + wick.
        ctx.fillStyle = '#2c3542';
        ctx.fillRect(1075, 300, 100, 120);
        if (!state.flags.lensTaken) {
          ctx.strokeStyle = '#9fd8e8';
          ctx.lineWidth = 3;
          circle(ctx, 1110, 340, 22);
          ctx.stroke();
          ctx.fillStyle = 'rgba(159, 216, 232, 0.3)';
          circle(ctx, 1110, 340, 22);
          ctx.fill();
        }
        if (!state.flags.wickTaken) {
          ctx.strokeStyle = '#f2e3c0';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(1150, 400);
          ctx.quadraticCurveTo(1160, 370, 1150, 345);
          ctx.stroke();
        }
      }
      // Tangled net on the floor.
      ctx.strokeStyle = '#8a9a8a';
      ctx.lineWidth = 2;
      for (let i = 0; i < 5; i += 1) {
        ctx.beginPath();
        ctx.moveTo(480 + i * 18, 540);
        ctx.lineTo(500 + i * 14, 600);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(480 + i * 18, 600);
        ctx.lineTo(500 + i * 14, 540);
        ctx.stroke();
      }
      // Cat's cushion.
      ctx.fillStyle = '#7a4a5a';
      ctx.beginPath();
      ctx.ellipse(880, 585, 70, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      // Floor.
      ctx.fillStyle = '#241d14';
      ctx.fillRect(0, 560, 1280, 160);
    },
    hotspots: [
      hs('talk-cat', 840, 520, 100, 80, 'Mochi', 'talk'),
      hs('use-door', 1050, 240, 150, 320, 'Pintu Gudang', 'use', (s) => !s.flags.gudangOpen),
      hs('take-lens', 1085, 315, 55, 55, 'Lensa', 'take', (s) => s.flags.gudangOpen && !s.flags.lensTaken),
      hs('take-wick', 1135, 340, 45, 70, 'Sumbu', 'take', (s) => s.flags.gudangOpen && !s.flags.wickTaken),
      hs('look-shelf', 80, 250, 320, 200, 'Rak Kaleng', 'look'),
      hs('look-net', 470, 530, 140, 80, 'Jala Kusut', 'look'),
      travel('go-rumah2', 30, 500, 'rumah', '← Rumah Penjaga'),
      travel('go-menara', 1210, 500, 'menara', 'Kaki Menara →'),
    ],
  },

  menara: {
    npcs: [],
    paint(ctx, state, time) {
      // Tower base interior: cold stone, spiral stair climbing up.
      ctx.fillStyle = '#232d38';
      ctx.fillRect(0, 0, 1280, 720);
      ctx.fillStyle = '#2c3846';
      for (let y = 0; y < 560; y += 46) ctx.fillRect(0, y, 1280, 3);
      // Spiral stair.
      ctx.fillStyle = '#3c4757';
      for (let i = 0; i < 9; i += 1) {
        const y = 540 - i * 42;
        const w = 300 - i * 22;
        ctx.fillRect(640 - w / 2, y, w, 16);
      }
      ctx.fillStyle = '#46536a';
      ctx.fillRect(700, 120, 14, 420);
      // Hanging lantern, swaying.
      const sway = Math.sin(time * 0.8) * 6;
      ctx.strokeStyle = '#1c2733';
      ctx.beginPath();
      ctx.moveTo(420 + sway, 60);
      ctx.lineTo(420 + sway, 150);
      ctx.stroke();
      ctx.fillStyle = PALETTE.lanternGlass;
      circle(ctx, 420 + sway, 168, 18);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 217, 138, 0.14)';
      circle(ctx, 420 + sway, 168, 90);
      ctx.fill();
      // Toolbox.
      ctx.fillStyle = '#7a2e2e';
      roundRect(ctx, 180, 520, 110, 50, 6);
      ctx.fill();
      ctx.fillStyle = '#5d2323';
      ctx.fillRect(180, 542, 110, 8);
      // Crack in the third step — the lighter hides here.
      if (!state.flags.lighterTaken) {
        ctx.strokeStyle = '#101820';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(600, 456);
        ctx.lineTo(640, 470);
        ctx.stroke();
        ctx.fillStyle = '#e07856';
        ctx.fillRect(616, 462, 10, 6);
      }
      // Iron door at the back.
      ctx.fillStyle = '#1c2733';
      ctx.fillRect(980, 300, 130, 260);
      ctx.strokeStyle = '#46536a';
      ctx.lineWidth = 4;
      ctx.strokeRect(990, 310, 110, 240);
      // Floor.
      ctx.fillStyle = '#1a222c';
      ctx.fillRect(0, 560, 1280, 160);
      // Cold draught: faint mist.
      ctx.fillStyle = 'rgba(191, 227, 216, 0.05)';
      ctx.fillRect(0, 500, 1280, 60);
    },
    hotspots: [
      hs('take-lighter', 590, 440, 80, 50, 'Celah Anak Tangga', 'take', (s) => !s.flags.lighterTaken),
      hs('look-lantern', 390, 140, 70, 70, 'Lentera Gantung', 'look'),
      hs('look-toolbox', 180, 500, 110, 80, 'Kotak Perkakas', 'look'),
      hs('look-door', 980, 300, 130, 260, 'Pintu Besi', 'look'),
      hs('look-stairs', 500, 140, 280, 420, 'Tangga Spiral', 'look'),
      travel('go-gudang2', 30, 500, 'gudang', '← Gudang'),
      travel('go-lampu', 1210, 200, 'lampu', 'Ruang Lampu ↑'),
    ],
  },

  lampu: {
    npcs: [],
    paint(ctx, state, time) {
      // Lamp room at the top: round windows, the great lamp, sea all around.
      drawNightSky(ctx, 1280, 720, state.stars, time);
      ctx.fillStyle = '#232d38';
      ctx.fillRect(0, 0, 1280, 720);
      // Round windows with sea + moon.
      for (const wx of [180, 640, 1100]) {
        ctx.fillStyle = '#101820';
        circle(ctx, wx, 200, 92);
        ctx.fill();
        ctx.save();
        ctx.beginPath();
        ctx.arc(wx, 200, 80, 0, Math.PI * 2);
        ctx.clip();
        const grad = ctx.createLinearGradient(0, 120, 0, 280);
        grad.addColorStop(0, PALETTE.skyMid);
        grad.addColorStop(1, PALETTE.sea);
        ctx.fillStyle = grad;
        ctx.fillRect(wx - 80, 120, 160, 160);
        ctx.fillStyle = PALETTE.moon;
        circle(ctx, wx + 30, 160, 16);
        ctx.fill();
        ctx.fillStyle = PALETTE.seaFoam;
        ctx.fillRect(wx - 80, 240, 160, 4);
        ctx.restore();
        ctx.strokeStyle = '#46536a';
        ctx.lineWidth = 8;
        circle(ctx, wx, 200, 92);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(wx - 92, 200);
        ctx.lineTo(wx + 92, 200);
        ctx.moveTo(wx, 108);
        ctx.lineTo(wx, 292);
        ctx.stroke();
      }
      // The great lamp on its pedestal — moonlit rim so it reads even unlit.
      ctx.fillStyle = '#3c4757';
      ctx.fillRect(590, 470, 100, 90);
      ctx.fillStyle = '#46536a';
      ctx.fillRect(575, 460, 130, 16);
      const lit = state.flags.lightDone;
      const installed = state.flags.lampInstalled;
      ctx.fillStyle = 'rgba(159, 216, 232, 0.10)';
      circle(ctx, 640, 400, 92);
      ctx.fill();
      ctx.fillStyle = lit ? PALETTE.lanternGlass : '#33404f';
      circle(ctx, 640, 400, 58);
      ctx.fill();
      ctx.strokeStyle = lit ? '#101820' : '#7a8a9a';
      ctx.lineWidth = 5;
      circle(ctx, 640, 400, 58);
      ctx.stroke();
      // Moonlit glint across the glass.
      ctx.strokeStyle = 'rgba(233, 238, 245, 0.55)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(640, 400, 44, Math.PI * 1.15, Math.PI * 1.55);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(640, 342);
      ctx.lineTo(640, 458);
      ctx.moveTo(582, 400);
      ctx.lineTo(698, 400);
      ctx.stroke();
      if (installed && !lit) {
        ctx.strokeStyle = '#9fd8e8';
        ctx.lineWidth = 3;
        circle(ctx, 640, 400, 40);
        ctx.stroke();
      }
      if (lit) {
        ctx.fillStyle = 'rgba(255, 217, 138, 0.3)';
        circle(ctx, 640, 400, 110);
        ctx.fill();
        // Beam sweeping out of the window.
        const angle = Math.sin(time * 0.6) * 0.35;
        ctx.save();
        ctx.translate(640, 400);
        ctx.rotate(angle);
        const beam = ctx.createLinearGradient(0, 0, 700, 0);
        beam.addColorStop(0, 'rgba(255, 217, 138, 0.5)');
        beam.addColorStop(1, 'rgba(255, 217, 138, 0)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(0, -18);
        ctx.lineTo(700, -90);
        ctx.lineTo(700, 90);
        ctx.lineTo(0, 18);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      // Crank handle on its mount.
      ctx.fillStyle = '#2c3542';
      ctx.fillRect(742, 500, 36, 60);
      ctx.fillStyle = '#8a613c';
      circle(ctx, 760, 520, 16);
      ctx.fill();
      ctx.strokeStyle = '#8a613c';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(760, 520);
      ctx.lineTo(800, 500);
      ctx.stroke();
      // Telescope on a tripod.
      ctx.strokeStyle = '#8a613c';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(340, 508);
      ctx.lineTo(312, 560);
      ctx.moveTo(340, 508);
      ctx.lineTo(368, 560);
      ctx.stroke();
      ctx.strokeStyle = '#c9a86a';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(300, 540);
      ctx.lineTo(380, 470);
      ctx.stroke();
      ctx.fillStyle = '#2c3542';
      ctx.fillRect(292, 532, 18, 18);
      // Hanging lantern: the room's warm light.
      ctx.strokeStyle = '#1c2733';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(940, 60);
      ctx.lineTo(940, 130);
      ctx.stroke();
      ctx.fillStyle = PALETTE.lanternGlass;
      circle(ctx, 940, 146, 15);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 217, 138, 0.12)';
      circle(ctx, 940, 146, 80);
      ctx.fill();
      // Floor.
      ctx.fillStyle = '#1a222c';
      ctx.fillRect(0, 560, 1280, 160);
    },
    hotspots: [
      hs('use-lamp', 570, 330, 140, 150, 'Lampu Besar', 'use'),
      hs('look-telescope', 290, 460, 100, 90, 'Teropong', 'look'),
      hs('look-window', 180, 110, 160, 180, 'Jendela Bundar', 'look'),
      hs('look-crank', 740, 490, 80, 60, 'Engkol', 'look'),
      travel('go-menara2', 30, 500, 'menara', '↓ Kaki Menara'),
    ],
  },

  pantai: {
    npcs: [{ who: 'gull', x: 950, scale: 1.2 }],
    paint(ctx, state, time) {
      drawNightSky(ctx, 1280, 720, state.stars, time);
      drawLighthouse(ctx, 150, 470, 320, state.flags.lightDone, time);
      drawSea(ctx, 1280, 470, 130, time);
      // Rocky beach.
      ctx.fillStyle = PALETTE.sand;
      ctx.fillRect(0, 560, 1280, 160);
      ctx.fillStyle = '#7a6a4a';
      for (let i = 0; i < 24; i += 1) {
        ctx.beginPath();
        ctx.ellipse(40 + i * 54, 640 + ((i * 37) % 50), 16, 5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      drawRocks(ctx, 60, 470, 220, 100);
      drawRocks(ctx, 1080, 490, 180, 80);
      // Gull's nest in the rocks.
      ctx.strokeStyle = '#8a613c';
      ctx.lineWidth = 4;
      for (let i = 0; i < 6; i += 1) {
        ctx.beginPath();
        ctx.moveTo(880 + i * 14, 560);
        ctx.lineTo(900 + i * 12, 540);
        ctx.stroke();
      }
      ctx.fillStyle = '#6b4a2f';
      ctx.beginPath();
      ctx.ellipse(940, 556, 52, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      if (!state.flags.keyTaken) {
        ctx.fillStyle = '#e8c96a';
        ctx.beginPath();
        ctx.moveTo(930, 540);
        ctx.lineTo(950, 540);
        ctx.lineTo(945, 552);
        ctx.lineTo(935, 552);
        ctx.closePath();
        ctx.fill();
      }
      // Tangled net.
      ctx.strokeStyle = '#8a9a8a';
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i += 1) {
        ctx.beginPath();
        ctx.moveTo(420 + i * 20, 560);
        ctx.lineTo(440 + i * 16, 620);
        ctx.stroke();
      }
      // Message bottle, half-buried.
      if (!state.flags.bottleTaken) {
        ctx.save();
        ctx.translate(700, 600);
        ctx.rotate(0.5);
        ctx.fillStyle = 'rgba(127, 196, 184, 0.8)';
        roundRect(ctx, -24, -10, 48, 20, 6);
        ctx.fill();
        ctx.fillStyle = '#8a613c';
        ctx.fillRect(20, -6, 10, 12);
        ctx.restore();
      }
      // Foam where waves meet the rocks.
      ctx.fillStyle = 'rgba(191, 227, 216, 0.5)';
      for (let i = 0; i < 8; i += 1) {
        const fx = 60 + i * 150 + Math.sin(time * 1.5 + i) * 8;
        ctx.beginPath();
        ctx.ellipse(fx, 568, 22, 5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    hotspots: [
      hs('talk-gull', 920, 480, 90, 90, 'Camar', 'talk'),
      hs('take-key', 900, 520, 90, 50, 'Sarang Camar', 'take', (s) => !s.flags.keyTaken),
      hs('take-bottle', 670, 580, 70, 50, 'Botol Pesan', 'take', (s) => !s.flags.bottleTaken),
      hs('look-net2', 420, 550, 140, 80, 'Jala Kusut', 'look'),
      hs('look-rocks', 60, 460, 220, 110, 'Karang', 'look'),
      hs('look-lighthouse', 100, 140, 120, 330, 'Mercusuar', 'look'),
      travel('go-dermaga2', 1210, 500, 'dermaga', 'Dermaga Batu →'),
    ],
  },
};
