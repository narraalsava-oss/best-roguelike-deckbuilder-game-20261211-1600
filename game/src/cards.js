// cards.js — the 39-card pool: 3 starter cards + 36 draftable cards across
// three archetypes (Semangat api, Kutukan bayangan, Irama gamelan) and
// generics. Every card carries a Lakon (Ramayana / Mahabharata / Panji):
// play two cards of one Lakon in a turn and the Lakon bonus fires.
function card(id, name, cost, type, lakon, archetype, rarity, text, fx) {
  return { id, name, cost, type, lakon, archetype, rarity, text, fx };
}
export const CARDS = [
  // --- starter deck cards (sengaja polos, supaya draft pertama terasa) ---
  card('tebasan', 'Tebasan', 1, 'serang', 'ramayana', 'generik', 'awal',
    ['Serang 6.'], { dmg: 6 }),
  card('tangkisan', 'Tangkisan', 1, 'jurus', 'mahabharata', 'generik', 'awal',
    ['Perisai 5.'], { block: 5 }),
  card('gending', 'Gending Pembuka', 1, 'serang', 'panji', 'irama', 'awal',
    ['Serang 4.', 'Irama +1.'], { dmg: 4, irama: 1 }),
  // --- common (12) ---
  card('panah-api', 'Panah Api', 1, 'serang', 'ramayana', 'api', 'common',
    ['Serang 8.', '+4 bila Semangat > 0.'], { dmg: 8, bonusIfSemangat: 4 }),
  card('kendang-perang', 'Kendang Perang', 0, 'jurus', 'panji', 'api', 'common',
    ['Semangat +2.', 'Habis.'], { semangat: 2, exhaust: true }),
  card('keris-berbisik', 'Keris Berbisik', 1, 'jurus', 'mahabharata', 'bayangan', 'common',
    ['Kutukan 3.'], { kutukan: 3 }),
  card('selendang-ratu', 'Selendang Ratu', 1, 'jurus', 'panji', 'generik', 'common',
    ['Perisai 8.', 'Ambil 1 kartu.'], { block: 8, draw: 1 }),
  card('srikandi-menari', 'Srikandi Menari', 1, 'serang', 'ramayana', 'irama', 'common',
    ['Serang 5.', 'Irama +2.'], { dmg: 5, irama: 2 }),
  card('tusukan-tombak', 'Tusukan Tombak', 1, 'serang', 'mahabharata', 'generik', 'common',
    ['Serang 9.'], { dmg: 9 }),
  card('perisai-bambu', 'Perisai Bambu', 1, 'jurus', 'none', 'generik', 'common',
    ['Perisai 9.'], { block: 9 }),
  card('langkah-cepat', 'Langkah Cepat', 0, 'jurus', 'panji', 'irama', 'common',
    ['Ambil 1 kartu.', 'Irama +1.'], { draw: 1, irama: 1 }),
  card('bara-kecil', 'Bara Kecil', 1, 'serang', 'ramayana', 'api', 'common',
    ['Serang 4.', 'Semangat +1.'], { dmg: 4, semangat: 1 }),
  card('racun-daun', 'Racun Daun', 1, 'jurus', 'panji', 'bayangan', 'common',
    ['Kutukan 2.', 'Perisai 4.'], { kutukan: 2, block: 4 }),
  card('pukulan-gong', 'Pukulan Gong', 1, 'serang', 'mahabharata', 'irama', 'common',
    ['Serang 6.', 'Irama 3+: ambil 1.'], { dmg: 6, drawIfIrama: 3 }),
  card('doa-dalang', 'Doa Dalang', 1, 'jurus', 'none', 'generik', 'common',
    ['Sembuh 4.', 'Perisai 5.'], { heal: 4, block: 5 }),
  // --- uncommon (14) ---
  card('panah-arjuna', 'Panah Arjuna', 2, 'serang', 'mahabharata', 'api', 'uncommon',
    ['Serang 12.', '+6 bila Semangat > 0.'], { dmg: 12, bonusIfSemangat: 6 }),
  card('gong-pecah', 'Gong Pecah', 2, 'jurus', 'mahabharata', 'bayangan', 'uncommon',
    ['Ledakkan Kutukan:', '2 dmg per tumpukan.'], { detonate: 2 }),
  card('tabuh-bertalu', 'Tabuh Bertalu', 1, 'serang', 'panji', 'irama', 'uncommon',
    ['Serang 4 x2.', 'Irama +2.'], { dmg: 4, hits: 2, irama: 2 }),
  card('topeng-kala', 'Topeng Kala', 2, 'serang', 'ramayana', 'bayangan', 'uncommon',
    ['Serang 15.', 'Kehilangan 2 HP.'], { dmg: 15, loseHp: 2 }),
  card('tarian-api', 'Tarian Api', 2, 'serang', 'ramayana', 'api', 'uncommon',
    ['Serang 10.', 'Semangat +2.'], { dmg: 10, semangat: 2 }),
  card('bayang-menyebar', 'Bayang Menyebar', 1, 'jurus', 'panji', 'bayangan', 'uncommon',
    ['Semua musuh:', 'Kutukan 2.'], { kutukanAll: 2 }),
  card('irama-naik', 'Irama Naik', 1, 'pusaka', 'mahabharata', 'irama', 'uncommon',
    ['Tiap giliran:', 'Irama +1. Ambil 1.'], { powerIrama: 1, draw: 1 }),
  card('benteng-kayon', 'Benteng Kayon', 2, 'jurus', 'none', 'generik', 'uncommon',
    ['Perisai 16.'], { block: 16 }),
  card('nafas-panjang', 'Nafas Panjang', 0, 'jurus', 'panji', 'generik', 'uncommon',
    ['Cahaya +1.', 'Ambil 1. Habis.'], { energy: 1, draw: 1, exhaust: true }),
  card('kutukan-ganda', 'Kutukan Ganda', 1, 'jurus', 'mahabharata', 'bayangan', 'uncommon',
    ['Gandakan Kutukan', 'musuh.'], { doubleKutukan: true }),
  card('semangat-membara', 'Semangat Membara', 1, 'pusaka', 'mahabharata', 'api', 'uncommon',
    ['Tiap giliran:', 'Semangat +1.'], { powerSemangat: 1 }),
  card('langkah-bayang', 'Langkah Bayang', 1, 'jurus', 'ramayana', 'bayangan', 'uncommon',
    ['Perisai 7.', 'Kutukan 2.'], { block: 7, kutukan: 2 }),
  card('ketukan-terakhir', 'Ketukan Terakhir', 2, 'serang', 'ramayana', 'irama', 'uncommon',
    ['Serang 6 + 3 per', 'Irama. Irama habis.'], { dmg: 6, spendIramaDmg: 3 }),
  card('pusaran-keris', 'Pusaran Keris', 2, 'serang', 'mahabharata', 'generik', 'uncommon',
    ['Semua musuh:', 'Serang 7.'], { dmg: 7, allEnemies: true }),
  // --- rare (10) ---
  card('kayon-mekar', 'Kayon Mekar', 3, 'serang', 'none', 'generik', 'rare',
    ['Serang 22.', 'Ambil 2 kartu.'], { dmg: 22, draw: 2 }),
  card('raja-api', 'Raja Api', 2, 'serang', 'ramayana', 'api', 'rare',
    ['Serang 8.', 'Semangat +4.'], { dmg: 8, semangat: 4 }),
  card('wabah-bayangan', 'Wabah Bayangan', 2, 'jurus', 'mahabharata', 'bayangan', 'rare',
    ['Semua musuh:', 'Kutukan 4, Rapuh 1.'], { kutukanAll: 4, rapuhAll: 1 }),
  card('gamelan-agung', 'Gamelan Agung', 2, 'pusaka', 'panji', 'irama', 'rare',
    ['Irama +3. Tiap', 'giliran ambil +1.'], { irama: 3, powerDraw: 1 }),
  card('panah-sakti', 'Panah Sakti', 3, 'serang', 'mahabharata', 'api', 'rare',
    ['Serang 26.'], { dmg: 26 }),
  card('jiwa-abadi', 'Jiwa Abadi', 2, 'jurus', 'panji', 'generik', 'rare',
    ['Sembuh 12.', 'Perisai 10. Habis.'], { heal: 12, block: 10, exhaust: true }),
  card('ledakan-gong', 'Ledakan Gong', 3, 'jurus', 'ramayana', 'bayangan', 'rare',
    ['Semua musuh: ledak', 'Kutukan 2 per tumpuk.'], { detonateAll: 2 }),
  card('tari-seribu', 'Tari Seribu', 1, 'serang', 'ramayana', 'irama', 'rare',
    ['Serang 3 x3.', 'Irama +3.'], { dmg: 3, hits: 3, irama: 3 }),
  card('cermin-dalang', 'Cermin Dalang', 1, 'jurus', 'mahabharata', 'generik', 'rare',
    ['Ambil 3 kartu.', 'Cahaya +1. Habis.'], { draw: 3, energy: 1, exhaust: true }),
  card('perisai-dewa', 'Perisai Dewa', 2, 'jurus', 'none', 'generik', 'rare',
    ['Perisai 12.', 'Semangat +2, Irama +2.'], { block: 12, semangat: 2, irama: 2 }),
];
export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const DRAFT_POOL = CARDS.filter((c) => c.rarity !== 'awal');
export function starterDeck() {
  return [
    ...Array(5).fill('tebasan'), ...Array(4).fill('tangkisan'), 'gending',
  ].map((id) => ({ id, upgraded: false }));
}
// Upgraded ("Tempa") numbers: damage/block/heal/curse grow, text shows +.
export function cardFx(instance) {
  const base = CARD_BY_ID[instance.id];
  if (!instance.upgraded) return base.fx;
  const fx = { ...base.fx };
  for (const k of ['dmg', 'block', 'heal', 'kutukan', 'kutukanAll', 'detonate', 'detonateAll']) {
    if (fx[k]) fx[k] += Math.ceil(fx[k] / 2);
  }
  return fx;
}
export function cardNeedsTarget(instance) {
  const fx = cardFx(instance);
  return Boolean((fx.dmg && !fx.allEnemies) || fx.kutukan || fx.detonate || fx.doubleKutukan);
}
export function draftChoices(rng, count = 3) {
  const chosen = [];
  const used = new Set();
  while (chosen.length < count) {
    const rarity = rng.weighted([['common', 55], ['uncommon', 33], ['rare', 12]]);
    const pool = DRAFT_POOL.filter((c) => c.rarity === rarity && !used.has(c.id));
    if (!pool.length) continue;
    const pick = rng.pick(pool);
    used.add(pick.id);
    chosen.push({ id: pick.id, upgraded: false });
  }
  return chosen;
}
