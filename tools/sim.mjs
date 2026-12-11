// tools/sim.mjs — headless balance pilot: a greedy player climbs Gunung
// Kayon over many seeds. Reports win rate with drafting vs never drafting
// (drafts must have teeth) and checks no run crashes or dead-ends.
import { createRun, makeReward, takeDraftCard, makeShop, makeEvent, healPlayer, gainRelic } from '../game/src/run.js';
import { startBattle, playCard, endTurn, cardCost, aliveEnemies } from '../game/src/combat.js';
import { encounterForFloor } from '../game/src/enemies.js';
import { CARD_BY_ID, cardFx } from '../game/src/cards.js';
import { nodeById, reachableNodes } from '../game/src/map.js';
import { randomRelic } from '../game/src/relics.js';

function cardValue(instance, battle) {
  const fx = cardFx(instance);
  let value = (fx.dmg || 0) * (fx.hits || 1) * (fx.allEnemies ? 2 : 1)
    + (fx.block || 0) * 0.9 + (fx.heal || 0) * 0.8 + (fx.kutukan || 0) * 2.2
    + (fx.kutukanAll || 0) * 4 + (fx.semangat || 0) * 3 + (fx.irama || 0) * 1.2
    + (fx.draw || 0) * 3 + (fx.energy || 0) * 4
    + (fx.powerSemangat || 0) * 8 + (fx.powerIrama || 0) * 6 + (fx.powerDraw || 0) * 9
    + (fx.detonate || 0) * 6 + (fx.detonateAll || 0) * 8;
  if (battle && fx.block && battle.enemies.some((e) => e.intent.kind === 'attack')) value += 3;
  return value / (CARD_BY_ID[instance.id].cost + 0.6);
}
function fightGreedy(run) {
  const battle = run.battle;
  let guard = 0;
  while (!battle.over && guard++ < 200) {
    let best = -1; let bestValue = 0;
    battle.hand.forEach((instance, i) => {
      if (cardCost(run, instance) <= battle.energy) {
        const value = cardValue(instance, battle);
        if (value > bestValue) { bestValue = value; best = i; }
      }
    });
    if (best < 0) { endTurn(run); continue; }
    const alive = aliveEnemies(battle);
    const target = [...alive].sort((a, b) => a.hp - b.hp)[0];
    if (!playCard(run, best, target && target.uid)) endTurn(run);
  }
  return battle.won && run.hp > 0;
}
function chooseNode(run) {
  const options = reachableNodes(run.map, run.currentNodeId);
  const score = (node) => {
    if (node.type === 'boss') return 100;
    if (node.type === 'rest') return run.hp < run.maxHp * 0.55 ? 90 : 30;
    if (node.type === 'treasure') return 80;
    if (node.type === 'elite') return run.hp > run.maxHp * 0.6 ? 60 : 5;
    if (node.type === 'shop') return run.gold > 110 ? 55 : 20;
    if (node.type === 'event') return 45;
    return 40;
  };
  return [...options].sort((a, b) => score(b) - score(a))[0];
}
function playRun(seed, drafting) {
  const run = createRun(seed);
  run.screen = 'map';
  let guard = 0;
  while (guard++ < 60) {
    const node = chooseNode(run);
    if (!node) return { won: false, floor: run.floor, why: 'no-node' };
    node.visited = true;
    run.currentNodeId = node.id;
    run.floor = node.floor;
    if (['fight', 'elite', 'boss'].includes(node.type)) {
      startBattle(run, node.type, encounterForFloor(run.rng, node.floor, node.type));
      const won = fightGreedy(run);
      if (!won) return { won: false, floor: run.floor, why: 'died' };
      if (node.type === 'boss') return { won: true, floor: 12, hp: run.hp };
      makeReward(run, node.type);
      if (drafting) {
        const best = run.reward.choices
          .map((c, i) => [cardValue(c), i]).sort((a, b) => b[0] - a[0])[0];
        takeDraftCard(run, best[1]);
      } else takeDraftCard(run, -1);
    } else if (node.type === 'rest') {
      if (run.hp < run.maxHp * 0.6) healPlayer(run, Math.round(run.maxHp * 0.3));
      else {
        const target = run.deck.find((c) => !c.upgraded);
        if (target) target.upgraded = true;
      }
      run.screen = 'map';
    } else if (node.type === 'shop') {
      makeShop(run);
      const offer = run.shop.cards.filter((o) => run.gold >= o.price)
        .sort((a, b) => cardValue(b.inst) - cardValue(a.inst))[0];
      if (drafting && offer) { run.gold -= offer.price; run.deck.push(offer.inst); }
      run.screen = 'map';
    } else if (node.type === 'event') {
      makeEvent(run);
      run.event.choices[0].apply(run);
      run.event = null;
      if (run.hp <= 0) return { won: false, floor: run.floor, why: 'event' };
      run.screen = 'map';
    } else if (node.type === 'treasure') {
      gainRelic(run, randomRelic(run.rng, run.relics));
      run.screen = 'map';
    }
  }
  return { won: false, floor: run.floor, why: 'guard' };
}
for (const drafting of [true, false]) {
  const results = [];
  for (let seed = 1; seed <= 200; seed++) results.push(playRun(seed * 131, drafting));
  const wins = results.filter((r) => r.won).length;
  const avgFloor = results.reduce((s, r) => s + r.floor, 0) / results.length;
  console.log(`${drafting ? 'greedy+draft' : 'greedy NO-draft'}: wins ${wins}/200, avg floor ${avgFloor.toFixed(1)}`);
}
void nodeById;
