// enemies.js — 10 shadow-spirits, 3 elites and the boss Raja Buta Kala.
// Each enemy follows a fixed intent pattern; the intent shown above its head
// is exactly what resolves at end of turn (telegraphed, never a surprise).
function foe(id, name, hp, shape, hue, pattern) {
  return { id, name, hp, shape, hue, pattern };
}
const atk = (dmg, hits = 1) => ({ kind: 'attack', dmg, hits });
const blk = (amount) => ({ kind: 'block', amount });
const buff = (amount) => ({ kind: 'buff', amount });
const debuff = (status, amount) => ({ kind: 'debuff', status, amount });
const curse = (amount, dmg = 0) => ({ kind: 'curse', amount, dmg });

export const ENEMIES = [
  foe('genderuwo', 'Genderuwo', 42, 'hulk', '#5a3d2b', [atk(8), buff(2), atk(11)]),
  foe('wewe', 'Wewe Gombel', 34, 'wraith', '#7d8aa5', [atk(3, 3), atk(7), atk(3, 3)]),
  foe('tuyul', 'Tuyul', 28, 'imp', '#8a6d3b', [debuff('lemah', 1), atk(6), atk(9)]),
  foe('pocong', 'Pocong', 46, 'shroud', '#7d8698', [blk(10), atk(6), atk(10)]),
  foe('kuntilanak', 'Kuntilanak', 36, 'wraith', '#5f6b85', [curse(2, 5), atk(8), curse(2, 5)]),
  foe('leak', 'Leak', 38, 'mask', '#b3232a', [buff(0), atk(14), atk(7)]),
  foe('jenglot', 'Jenglot', 30, 'imp', '#6b4a2f', [atk(4, 2), debuff('rapuh', 1), atk(4, 2)]),
  foe('banaspati', 'Banaspati', 40, 'flame', '#ff7a2f', [curse(2, 10), atk(9), curse(2, 8)]),
  foe('memedi', 'Memedi', 32, 'mask', '#4d6b5a', [{ kind: 'sleep' }, debuff('lemah', 2), atk(12)]),
  foe('raksasa-batu', 'Raksasa Batu', 58, 'hulk', '#6e7686', [blk(14), atk(14), blk(8)]),
];
export const ELITES = [
  foe('buto-ijo', 'Buto Ijo', 82, 'hulk', '#3f7d3a', [atk(12), blk(12), atk(16), atk(8, 2)]),
  foe('nyi-roro', 'Nyi Roro Kidul', 74, 'queen', '#2e7d8a', [curse(3, 6), atk(4, 3), curse(3, 8), atk(14)]),
  foe('garuda-kala', 'Garuda Kala', 78, 'bird', '#c98a2d', [atk(16), buff(3), atk(9, 2), atk(18)]),
];
export const BOSS = foe('raja-buta-kala', 'Raja Buta Kala', 165, 'boss', '#8a1f2d', [
  atk(6, 3), atk(14), { kind: 'summon' }, atk(20), debuff('rapuh', 1), atk(11, 2),
]);
export const ANTEK = foe('antek-kala', 'Antek Kala', 24, 'imp', '#5a2d3d', [atk(6), atk(8)]);
export const ENEMY_BY_ID = Object.fromEntries(
  [...ENEMIES, ...ELITES, BOSS, ANTEK].map((e) => [e.id, e]),
);
// Which spirits haunt which floors (later floors hit harder).
export function encounterForFloor(rng, floor, kind) {
  if (kind === 'boss') return [BOSS.id];
  if (kind === 'elite') return [rng.pick(ELITES).id];
  const early = ['genderuwo', 'wewe', 'tuyul', 'pocong'];
  const mid = ['kuntilanak', 'jenglot', 'memedi', 'banaspati', 'wewe', 'pocong'];
  const late = ['leak', 'raksasa-batu', 'banaspati', 'kuntilanak', 'genderuwo'];
  const pool = floor <= 3 ? early : floor <= 7 ? mid : late;
  const count = floor <= 2 ? 1 : rng.weighted([[1, 45], [2, 48], [3, 7]]);
  return Array.from({ length: count }, () => rng.pick(pool));
}
export function intentLabel(intent) {
  if (!intent) return '';
  switch (intent.kind) {
    case 'attack': return intent.hits > 1 ? `${intent.dmg}x${intent.hits}` : `${intent.dmg}`;
    case 'block': return `${intent.amount}`;
    case 'buff': return intent.amount > 0 ? `+${intent.amount}` : '!';
    case 'debuff': return intent.status === 'lemah' ? 'Lemah' : 'Rapuh';
    case 'curse': return intent.dmg ? `${intent.dmg}+K${intent.amount}` : `K${intent.amount}`;
    case 'summon': return 'Panggil!';
    case 'sleep': return 'Zzz';
    default: return '?';
  }
}
export function intentGlyph(intent) {
  if (!intent) return '';
  return {
    attack: '⚔', block: '🛡', buff: '↑', debuff: '↓',
    curse: '☠', summon: '✦', sleep: '☾',
  }[intent.kind] || '?';
}
