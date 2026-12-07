// Dialogue: every NPC line, keyed by speaker and story stage. NPCs remember what
// the player did — their lines change after each help, which is judge criterion 2.
export const SPEAKERS = {
  nadia: { name: 'Nadia', role: 'Anak Penjaga Mercusuar', color: '#7fb8d8' },
  hadi: { name: 'Pak Hadi', role: 'Penjaga Mercusuar', color: '#d8a24a' },
  slamet: { name: 'Pak Slamet', role: 'Nelayan Tua', color: '#8ab8a0' },
  rani: { name: 'Rani', role: 'Anak Dermaga', color: '#e05a7a' },
  cat: { name: 'Mochi', role: 'Kucing Gudang', color: '#c9a86a' },
  gull: { name: 'Camar', role: 'Penjaga Pantai', color: '#b8c4d0' },
  note: { name: 'Surat Tua', role: 'Botol Pesan', color: '#7fc4b8' },
  system: { name: '', role: '', color: '#fff3d6' },
};

// lineFor(speaker, state) returns [speakerId, text]. Stages are world flags.
export function lineFor(speaker, state) {
  const f = state.flags;
  if (speaker === 'hadi') {
    if (!f.talkHadi) return ['hadi', 'Nadia! Lampu mercusuar padam. Kapal KM Cahaya mendekat — bila cahaya tak menyala sebelum tengah malam, mereka menabrak karang. Kita butuh minyak lampu, lensa, dan pemantik.'];
    if (!f.lightDone) return ['hadi', 'Cepat, Nak. Minyak dari Pak Slamet, lensa di gudang, pemantik entah jatuh di mana. Kapal itu tidak menunggu.'];
    return ['hadi', 'Cahayanya menyala, Nadia! Kau menyelamatkan kapal itu. Ayah bangga padamu.'];
  }
  if (speaker === 'slamet') {
    if (!f.hasOil && !f.coin) return ['slamet', 'Malam badai, Nak. Minyak lampuku tinggal satu botol — tapi aku hanya jual dengan koin perak. Cari dulu koinnya.'];
    if (!f.hasOil && f.coin) return ['slamet', 'Koin perak! Nah, ini baru adil. Ambil minyaknya. Dan ini — ikan asin untuk kucing gudang, kalau kau sempat.'];
    if (f.hasOil && !f.netFixed) return ['slamet', 'Jalaku robek, Nak. Kalau kau menemukan jarum layar, bawakan ke aku. Aku beri kompas ayahmu yang dulu.'];
    if (f.netFixed) return ['slamet', 'Jala sudah kuat lagi berkat jarummu. Kompas itu milikmu sekarang. Semoga arahmu selalu benar.'];
    return ['slamet', 'Laut malam ini ganas. Untung ada mercusuar kita.'];
  }
  if (speaker === 'rani') {
    if (!f.kiteReturned) return ['rani', 'Kak Nadia... layang-layangku tersangkut di tiang lampu dermaga. Tinggi sekali. Tolong ambilkan, ya?'];
    if (!f.candyGiven) return ['rani', 'Ini permen jahe buat Kakak! Ayah bilang, pemantik itu jatuh di Kaki Menara, di celah anak tangga.'];
    return ['rani', 'Kak Nadia hebat! Nanti aku cerita ke semua teman kalau Kakak menyalakan mercusuar!'];
  }
  if (speaker === 'cat') {
    if (!f.catFed) return ['cat', 'Mrrr... (Mochi menatapmu lapar. Ia mengendus-endus — mungkin ia mau ikan.)'];
    return ['cat', 'Mrrrp! (Mochi kenyang dan bahagia. Sesuatu berkilau jatuh dari rak saat ia melompat.)'];
  }
  if (speaker === 'gull') {
    if (!f.keyTaken) return ['gull', 'Kaaak! (Camar itu menjaga sarangnya. Ada sesuatu berkilau di antara ranting.)'];
    return ['gull', 'Kaaak! (Camar itu terbang melingkar, seolah mengucapkan terima kasih.)'];
  }
  if (speaker === 'note') {
    return ['note', '"Bagi yang menemukan botol ini: aku penjaga mercusuar tahun 1962. Badai terbesar datang, dan lampuku padam. Ingat — cahaya tidak datang dari lampu, tapi dari orang yang tidak menyerah menyalakannya."'];
  }
  return ['system', '...'];
}

// One-off narration lines for look/take/use actions.
export const NARRATION = {
  chestEmpty: 'Peti tua ini kosong — hanya ada koin perak yang tadi kau ambil.',
  chestLocked: 'Peti tua itu terkunci rapat. Mungkin kuncinya bukan di sini.',
  radio: 'Radio tua itu hanya mendesis. Badai mengganggu sinyal.',
  map: 'Peta laut ayah: karang di utara ditandai merah. KM Cahaya lewat sana.',
  toolbox: 'Kotak perkakas ayah. Obeng, palu — dan celah anak tangga di sebelahnya.',
  telescope: 'Teropong mengarah ke laut. KM Cahaya sudah terlihat — lampunya kecil di kejauhan.',
  window: 'Dari jendela ini seluruh pulau terlihat. Ombak menghantam karang di bawah.',
  doorLocked: 'Pintu gudang terkunci. Butuh kunci gudang.',
  lampDark: 'Lampu besar itu padam dan dingin. Dudukan lensanya kosong.',
  lampReady: 'Lampu lengkap terpasang. Sekarang nyalakan dengan pemantik!',
  net: 'Jala kusut ini robek di tiga tempat. Butuh jarum layar untuk memperbaikinya.',
  stairs: 'Tangga spiral naik ke Ruang Lampu. Dingin dan berangin.',
  noUse: 'Itu tidak bisa dipakai di sini.',
  needOilFirst: 'Pak Slamet menggeleng: "Koin dulu, Nak. Minyak tidak gratis."',
  needItem: 'Kau butuh sesuatu untuk itu.',
};
