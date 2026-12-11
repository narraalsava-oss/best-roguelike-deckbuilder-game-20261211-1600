// relics.js — 12 Pusaka that bend the rules; shown as a row of round slots
// above every battle so the build is visible at a glance.
function relic(id, name, glyph, text) { return { id, name, glyph, text }; }
export const RELICS = [
  relic('keris-empu', 'Keris Empu Gandring', '🗡', 'Awal pertarungan: Perisai +6.'),
  relic('gong-ageng', 'Gong Ageng', '◉', 'Kartu pertama tiap giliran gratis.'),
  relic('selendang-mayang', 'Selendang Mayang', '❀', 'Sembuh 6 setelah pertarungan.'),
  relic('topeng-panji', 'Topeng Panji', '🎭', 'Bonus Lakon aktif 2x per giliran.'),
  relic('kendi-suci', 'Kendi Air Suci', '⚱', 'HP maks +8, sembuh 8.'),
  relic('gamelan-perunggu', 'Gamelan Perunggu', '♬', 'Irama +2 di awal pertarungan.'),
  relic('batu-akik', 'Batu Akik', '◆', 'Tiap 3 giliran: ambil +1 kartu.'),
  relic('wayang-kuno', 'Wayang Kulit Kuno', '♞', 'Kartu Habis pertama kembali ke tangan.'),
  relic('suling-dewa', 'Suling Dewa', '♪', 'Cahaya +1 di giliran pertama.'),
  relic('keris-luk7', 'Keris Luk 7', '†', 'Serangan pertama tiap pertarungan +6.'),
  relic('cincin-mustika', 'Cincin Mustika', '○', 'Kepeng hadiah +25%.'),
  relic('payung-agung', 'Payung Agung', '☂', 'Separuh Perisai tersimpan ke giliran berikut.'),
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));
export function randomRelic(rng, owned) {
  const pool = RELICS.filter((r) => !owned.includes(r.id));
  return pool.length ? rng.pick(pool).id : null;
}
