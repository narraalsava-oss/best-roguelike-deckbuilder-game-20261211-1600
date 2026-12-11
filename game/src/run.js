// run.js — one climb of Gunung Kayon: deck, gold, Pusaka, map position,
// screen flow and run statistics. Combat itself lives in combat.js.
import { RUN } from './config.js';
import { makeRng } from './random.js';
import { starterDeck, draftChoices } from './cards.js';
import { generateMap } from './map.js';
import { randomRelic } from './relics.js';

export function createRun(seed) {
  const rng = makeRng(seed);
  return {
    seed, rng, screen: 'title',
    hp: RUN.startHp, maxHp: RUN.startHp, gold: RUN.startGold,
    deck: starterDeck(), relics: [], map: generateMap(rng),
    currentNodeId: null, floor: 0, battle: null, reward: null,
    shop: null, event: null, pendingNode: null, message: '',
    stats: { cardsPlayed: 0, damageDealt: 0, goldEarned: 0, fightsWon: 0, turns: 0 },
  };
}
export function hasRelic(run, id) { return run.relics.includes(id); }
export function gainRelic(run, id) {
  if (!id || hasRelic(run, id)) return null;
  run.relics.push(id);
  if (id === 'kendi-suci') { run.maxHp += 8; healPlayer(run, 8); }
  return id;
}
export function healPlayer(run, amount) {
  run.hp = Math.min(run.maxHp, run.hp + amount);
}
export function earnGold(run, amount) {
  const total = hasRelic(run, 'cincin-mustika') ? Math.round(amount * 1.25) : amount;
  run.gold += total;
  run.stats.goldEarned += total;
  return total;
}
// After a won fight: gold, a draft of 3 (skippable), elite/treasure Pusaka.
export function makeReward(run, kind) {
  const gold = earnGold(run, kind === 'elite' ? run.rng.int(35, 55) : run.rng.int(15, 30));
  const relic = kind === 'elite' ? randomRelic(run.rng, run.relics) : null;
  if (relic) gainRelic(run, relic);
  if (hasRelic(run, 'selendang-mayang')) healPlayer(run, 6);
  run.reward = { gold, relic, choices: draftChoices(run.rng), kind };
  run.screen = 'reward';
  return run.reward;
}
export function takeDraftCard(run, index) {
  if (index >= 0 && run.reward.choices[index]) run.deck.push(run.reward.choices[index]);
  run.reward = null;
  run.screen = 'map';
}
export function makeShop(run) {
  const cards = draftChoices(run.rng).map((inst) => ({
    inst, price: run.rng.int(45, 90), sold: false,
  }));
  const relicId = randomRelic(run.rng, run.relics);
  run.shop = {
    cards, relic: relicId ? { id: relicId, price: run.rng.int(120, 180), sold: false } : null,
    removed: false, healed: false, removing: false,
  };
  run.screen = 'shop';
}
export const EVENTS = [
  {
    id: 'semar', title: 'Semar di Persimpangan',
    text: 'Semar tersenyum di bawah beringin. "Dalang muda, pilih berkahmu."',
    choices: [
      { label: 'Minta petunjuk (sembuh 15)', apply: (run) => healPlayer(run, 15) },
      { label: 'Minta kepeng (dapat 60)', apply: (run) => earnGold(run, 60) },
    ],
  },
  {
    id: 'sumur', title: 'Sumur Tua',
    text: 'Air sumur berkilau. Ada keris karatan di dasarnya.',
    choices: [
      { label: 'Ambil keris (kehilangan 6 HP, Pusaka acak)',
        apply: (run) => { run.hp -= 6; gainRelic(run, randomRelic(run.rng, run.relics)); } },
      { label: 'Minum airnya (sembuh 10)', apply: (run) => healPlayer(run, 10) },
    ],
  },
  {
    id: 'pedagang', title: 'Pedagang Bayangan',
    text: '"Satu kartu untuk satu rahasia," bisiknya.',
    choices: [
      { label: 'Bayar 40 kepeng (kartu langka acak)',
        apply: (run) => { if (run.gold >= 40) { run.gold -= 40; run.deck.push(draftChoices(run.rng, 1)[0]); } } },
      { label: 'Pergi saja', apply: () => {} },
    ],
  },
  {
    id: 'gamelan-rusak', title: 'Gamelan Rusak',
    text: 'Satu bilah gamelan retak. Memukulnya bisa membangunkan sesuatu.',
    choices: [
      { label: 'Pukul! (HP maks +5)', apply: (run) => { run.maxHp += 5; healPlayer(run, 5); } },
      { label: 'Perbaiki pelan-pelan (sembuh 8)', apply: (run) => healPlayer(run, 8) },
    ],
  },
  {
    id: 'pohon', title: 'Pohon Kayon Kecil',
    text: 'Daunnya berbisik nama-nama lakon yang belum dimainkan.',
    choices: [
      { label: 'Dengarkan (dapat 45 kepeng)', apply: (run) => earnGold(run, 45) },
      { label: 'Istirahat di akarnya (sembuh 12)', apply: (run) => healPlayer(run, 12) },
    ],
  },
  {
    id: 'topeng', title: 'Topeng Tergeletak',
    text: 'Topeng kayu menatapmu. Memakainya terasa... kuat, dan berat.',
    choices: [
      { label: 'Pakai topeng (Pusaka acak, kehilangan 4 HP)',
        apply: (run) => { run.hp -= 4; gainRelic(run, randomRelic(run.rng, run.relics)); } },
      { label: 'Tinggalkan', apply: () => {} },
    ],
  },
];
export function makeEvent(run) {
  run.event = run.rng.pick(EVENTS);
  run.screen = 'event';
}
export function runScore(run) {
  return run.floor * 100 + run.stats.fightsWon * 50 + run.deck.length * 5
    + run.relics.length * 40 + Math.max(0, run.hp);
}
