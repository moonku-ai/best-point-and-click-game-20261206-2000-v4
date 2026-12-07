// Items, the inventory, and the two combine recipes. Icons are drawn by art.js
// from the `icon` key; the chip colour is used by the DOM inventory strip.
export const ITEMS = {
  coin: { name: 'Koin Perak', short: 'Koin', color: '#c8ccd4', icon: 'coin', desc: 'Koin perak berkilau dari peti tua.' },
  oil: { name: 'Minyak Lampu', short: 'Minyak', color: '#d8a24a', icon: 'oil', desc: 'Minyak lampu dalam botol kaca gelap.' },
  lighter: { name: 'Pemantik', short: 'Pemantik', color: '#e07856', icon: 'lighter', desc: 'Pemantik kuningan yang masih menyala.' },
  key: { name: 'Kunci Gudang', short: 'Kunci', color: '#e8c96a', icon: 'key', desc: 'Kunci besi berkarat dengan pita biru.' },
  lens: { name: 'Lensa', short: 'Lensa', color: '#9fd8e8', icon: 'lens', desc: 'Lensa kaca besar, sedikit berdebu.' },
  wick: { name: 'Sumbu', short: 'Sumbu', color: '#f2e3c0', icon: 'wick', desc: 'Sumbu kapas yang masih kering.' },
  lampFilled: { name: 'Lampu Terisi', short: 'Lampu Terisi', color: '#ffb347', icon: 'lamp', desc: 'Lampu berisi minyak dengan sumbu terpasang.' },
  lampFull: { name: 'Lampu Lengkap', short: 'Lampu Lengkap', color: '#ffd98a', icon: 'lampfull', desc: 'Lampu lengkap dengan lensa — siap dipasang.' },
  kite: { name: 'Layang-layang', short: 'Layang', color: '#e05a7a', icon: 'kite', desc: 'Layang-layang merah milik Rani.' },
  candy: { name: 'Permen Jahe', short: 'Permen', color: '#f2b8c6', icon: 'candy', desc: 'Permen jahe pemberian Rani.' },
  fish: { name: 'Ikan Asin', short: 'Ikan Asin', color: '#c9a86a', icon: 'fish', desc: 'Ikan asin untuk kucing yang lapar.' },
  button: { name: 'Kancing Emas', short: 'Kancing', color: '#ffd700', icon: 'button', desc: 'Kancing emas yang dijatuhkan kucing.' },
  needle: { name: 'Jarum Layar', short: 'Jarum', color: '#b8c4d0', icon: 'needle', desc: 'Jarum layar besar untuk menjahit jala.' },
  compass: { name: 'Kompas', short: 'Kompas', color: '#d8b25a', icon: 'compass', desc: 'Kompas kuningan pemberian Pak Slamet.' },
  bottle: { name: 'Botol Pesan', short: 'Botol Pesan', color: '#7fc4b8', icon: 'bottle', desc: 'Botol kaca berisi surat tua. Bisa dibaca.' },
};

export const RECIPES = [
  { a: 'oil', b: 'wick', result: 'lampFilled', text: 'Minyak dituang, sumbu dipasang. Lampu terisi!' },
  { a: 'lampFilled', b: 'lens', result: 'lampFull', text: 'Lensa dipasang. Lampu lengkap, siap menyala!' },
];

export function findRecipe(idA, idB) {
  for (const recipe of RECIPES) {
    if ((recipe.a === idA && recipe.b === idB) || (recipe.a === idB && recipe.b === idA)) return recipe;
  }
  return null;
}

export function hasItem(inventory, id) {
  return inventory.indexOf(id) !== -1;
}

export function addItem(inventory, id) {
  if (!hasItem(inventory, id)) inventory.push(id);
  return inventory;
}

export function removeItem(inventory, id) {
  const index = inventory.indexOf(id);
  if (index !== -1) inventory.splice(index, 1);
  return inventory;
}
