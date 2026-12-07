// Mercusuar Terakhir — configuration: every tunable number lives here.
export const GAME = {
  title: 'Mercusuar Terakhir',
  subtitle: 'Nyalakan cahaya sebelum KM Cahaya menabrak karang.',
  width: 1280,
  height: 720,
  groundY: 592,
  walkSpeed: 260,
  timerSeconds: 25 * 60,
  maxScore: 1525,
};

// Night-sea palette: deep navy sky, silver moon, amber lamp beam, teal sea.
export const PALETTE = {
  skyTop: '#081426',
  skyMid: '#0d2138',
  skyLow: '#14324a',
  moon: '#e9eef5',
  moonGlow: 'rgba(233, 238, 245, 0.16)',
  seaDeep: '#0a2e3d',
  sea: '#0f4c5c',
  seaFoam: '#bfe3d8',
  rock: '#2c3542',
  rockLight: '#46536a',
  sand: '#8a7a5c',
  wood: '#6b4a2f',
  woodLight: '#8a613c',
  woodDark: '#4a3220',
  stone: '#5d6b7d',
  stoneDark: '#3c4757',
  lampAmber: '#ffb347',
  lampGlow: 'rgba(255, 179, 71, 0.35)',
  lanternGlass: '#ffd98a',
  coral: '#e07856',
  cream: '#fff3d6',
  ink: '#101820',
  panel: 'rgba(8, 20, 38, 0.88)',
  panelBorder: '#2c4a63',
  accent: '#ffb347',
  good: '#7fd08a',
  danger: '#e07856',
};

// Points: 9 core steps x 100, side quests, collectible, time bonus.
export const SCORE = {
  step: 100,
  sideRani: 50,
  sideCat: 100,
  sideNet: 75,
  bottle: 25,
  timeBonusMax: 375,
};

// The nine core objectives, in story order. `done` is tracked in world state.
export const OBJECTIVES = [
  { id: 'talk-hadi', text: 'Bicara Pak Hadi' },
  { id: 'coin', text: 'Koin perak di peti' },
  { id: 'oil', text: 'Beli minyak lampu' },
  { id: 'lighter', text: 'Pemantik di menara' },
  { id: 'key', text: 'Kunci di sarang camar' },
  { id: 'lens', text: 'Lensa + sumbu di gudang' },
  { id: 'combine-oil', text: 'Gabung minyak + sumbu' },
  { id: 'combine-lens', text: 'Gabung lampu + lensa' },
  { id: 'light', text: 'Nyalakan lampu' },
];

export const HINTS = [
  'Pak Hadi menunggumu di Rumah Penjaga, di kanan Dermaga.',
  'Peti tua di Dermaga Batu mungkin menyimpan sesuatu yang berkilau.',
  'Pak Slamet menjual minyak lampu — tapi ia hanya mau koin perak.',
  'Pemantik itu jatuh di celah anak tangga Kaki Menara. Perhatikan baik-baik.',
  'Camar di Pantai Karang suka menyembunyikan benda berkilau di sarangnya.',
  'Pintu gudang terkunci. Kunci gudang ada di sarang camar.',
  'Minyak tanpa sumbu tak bisa menyala. Gabungkan keduanya di inventaris.',
  'Lensa membuat cahaya jauh lebih terang. Gabungkan dengan lampu terisi.',
  'Bawa lampu lengkap ke Ruang Lampu dan nyalakan dengan pemantik.',
];

// Scene order for the navigator (left to right).
export const SCENE_ORDER = ['dermaga', 'rumah', 'gudang', 'menara', 'lampu', 'pantai'];

export const SCENE_NAMES = {
  dermaga: 'Dermaga Batu',
  rumah: 'Rumah Penjaga',
  gudang: 'Gudang',
  menara: 'Kaki Menara',
  lampu: 'Ruang Lampu',
  pantai: 'Pantai Karang',
};
