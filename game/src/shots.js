// shots.js — deterministic screenshot staging (?shot=battle|map|reward|boss
// &seed=N). Each scene is a real game state built through the same run /
// combat code a player uses, posed mid-action: Lakon lit, damage number
// landing, intents up. Painted twice, then window.__shotReady is set.
import { createRun, gainRelic, makeReward } from './run.js';
import { startBattle } from './combat.js';
import { nodeById } from './map.js';

function midRun(seed) {
  const run = createRun(seed);
  run.screen = 'map';
  run.floor = 6;
  run.hp = 58;
  run.gold = 145;
  run.deck.push(
    { id: 'panah-arjuna', upgraded: true }, { id: 'keris-berbisik', upgraded: false },
    { id: 'selendang-ratu', upgraded: false }, { id: 'srikandi-menari', upgraded: false },
    { id: 'gong-pecah', upgraded: false }, { id: 'tarian-api', upgraded: false },
  );
  for (const id of ['keris-empu', 'gong-ageng', 'selendang-mayang', 'batu-akik', 'cincin-mustika']) {
    gainRelic(run, id);
  }
  return run;
}
function stageBattle(seed) {
  const run = midRun(seed);
  startBattle(run, 'fight', ['genderuwo', 'kuntilanak']);
  const battle = run.battle;
  // pose a readable mid-turn: two Ramayana played, Lakon lit, hand of five
  battle.hand = [
    { id: 'panah-arjuna', upgraded: true }, { id: 'selendang-ratu', upgraded: false },
    { id: 'keris-berbisik', upgraded: false }, { id: 'kayon-mekar', upgraded: false },
    { id: 'srikandi-menari', upgraded: false },
  ];
  battle.drawPile = Array.from({ length: 14 }, () => ({ id: 'tebasan', upgraded: false }));
  battle.discard = Array.from({ length: 6 }, () => ({ id: 'tangkisan', upgraded: false }));
  battle.energy = 3;
  battle.block = 12;
  battle.semangat = 2;
  battle.irama = 3;
  battle.lakonPlayed = { ramayana: 2 };
  battle.lakonFired = 1;
  battle.enemies[0].hp = 31;
  battle.enemies[0].kutukan = 3;
  battle.enemies[0].rapuh = 1;
  battle.enemies[0].intent = { kind: 'attack', dmg: 12, hits: 1 };
  battle.enemies[1].hp = 28;
  battle.enemies[1].intent = { kind: 'attack', dmg: 3, hits: 3 };
  battle.log = 'Lakon Ramayana menyala! +1 Cahaya dan ambil 1 kartu.';
  return { run, hoverCard: 0, floaters: [
    { x: 790, y: 225, label: '12', color: '#ffd23d', size: 44, age: 0.15 },
  ] };
}
function stageMap(seed) {
  const run = midRun(seed);
  run.screen = 'map';
  // walk the first five floors so visited rooms grey out behind the player
  let current = run.map[0][1];
  for (let floor = 0; floor < 5; floor++) {
    current.visited = true;
    run.currentNodeId = current.id;
    const next = nodeById(run.map, current.next[0]);
    if (next) current = next;
  }
  run.floor = 6;
  return { run, hoverCard: -1, floaters: [] };
}
function stageReward(seed) {
  const run = midRun(seed);
  makeReward(run, 'elite');
  run.reward = {
    gold: 42, relic: 'gong-ageng', kind: 'elite',
    choices: [
      { id: 'panah-api', upgraded: false },
      { id: 'gong-pecah', upgraded: false },
      { id: 'kayon-mekar', upgraded: false },
    ],
  };
  run.screen = 'reward';
  return { run, hoverCard: 1, floaters: [] };
}
function stageBoss(seed) {
  const run = midRun(seed);
  run.floor = 12;
  run.hp = 32;
  run.gold = 210;
  for (const id of ['suling-dewa', 'payung-agung', 'keris-luk7']) gainRelic(run, id);
  startBattle(run, 'boss', ['raja-buta-kala']);
  const battle = run.battle;
  battle.hand = [
    { id: 'panah-sakti', upgraded: true }, { id: 'tari-seribu', upgraded: false },
    { id: 'benteng-kayon', upgraded: true }, { id: 'wabah-bayangan', upgraded: false },
    { id: 'nafas-panjang', upgraded: false },
  ];
  battle.drawPile = Array.from({ length: 11 }, () => ({ id: 'tebasan', upgraded: false }));
  battle.discard = Array.from({ length: 9 }, () => ({ id: 'tangkisan', upgraded: false }));
  battle.energy = 1;
  battle.block = 9;
  battle.semangat = 6;
  battle.irama = 5;
  battle.lakonPlayed = { mahabharata: 2 };
  battle.lakonFired = 1;
  battle.enemies[0].hp = 138;
  battle.enemies[0].kutukan = 8;
  battle.enemies[0].rapuh = 2;
  battle.enemies[0].intent = { kind: 'attack', dmg: 20, hits: 1 };
  battle.log = 'Raja Buta Kala menyiapkan hantaman 20 — siapkan Perisai!';
  return { run, hoverCard: 2, floaters: [
    { x: 880, y: 220, label: '26', color: '#ffd23d', size: 46, age: 0.15 },
  ] };
}
export function stageShot(name, seed) {
  if (name === 'battle') return stageBattle(seed);
  if (name === 'map') return stageMap(seed);
  if (name === 'reward') return stageReward(seed);
  if (name === 'boss') return stageBoss(seed);
  return null;
}