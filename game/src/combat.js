// combat.js — the turn loop: Cahaya (energy), draw 5, Lakon pairs, status
// effects (Semangat, Kutukan, Rapuh, Lemah, Irama) and enemy intents that
// resolve for exactly the number shown above the enemy's head.
import { RUN } from './config.js';
import { CARD_BY_ID, cardFx } from './cards.js';
import { ENEMY_BY_ID, ANTEK } from './enemies.js';
import { hasRelic } from './run.js';

let nextUid = 1;
function spawnEnemy(id, floor) {
  const base = ENEMY_BY_ID[id];
  const scale = Math.floor(floor / 5);
  const enemy = {
    uid: nextUid++, id, name: base.name, shape: base.shape, hue: base.hue,
    hp: base.hp + floor, maxHp: base.hp + floor,
    block: 0, strength: 0, rapuh: 0, lemah: 0, kutukan: 0,
    pattern: base.pattern, patternIdx: 0, flash: 0, scale,
  };
  enemy.intent = scaledIntent(enemy);
  return enemy;
}
function scaledIntent(enemy) {
  const raw = enemy.pattern[enemy.patternIdx % enemy.pattern.length];
  const intent = { ...raw };
  if (intent.kind === 'attack') intent.dmg += enemy.scale;
  if (intent.kind === 'curse' && intent.dmg) intent.dmg += enemy.scale;
  return intent;
}
export function startBattle(run, kind, enemyIds) {
  const battle = {
    kind, floor: run.floor, turn: 0, over: false, won: false,
    enemies: enemyIds.map((id) => spawnEnemy(id, run.floor)),
    hand: [], drawPile: run.rng.shuffle(run.deck.map((c) => ({ ...c }))),
    discard: [], exhaust: [],
    energy: 0, maxEnergy: RUN.energyPerTurn, block: 0,
    semangat: 0, irama: 0, rapuh: 0, lemah: 0, playerKutukan: 0,
    lakonPlayed: {}, lakonFired: 0, lastType: null,
    powers: { semangat: 0, irama: 0, draw: 0 },
    firstCardUsed: false, firstAttackUsed: false, exhaustReturned: false,
    selected: -1, fx: [], log: '',
  };
  run.battle = battle;
  if (hasRelic(run, 'keris-empu')) battle.block += 6;
  if (hasRelic(run, 'gamelan-perunggu')) battle.irama += 2;
  startPlayerTurn(run, true);
  run.screen = 'battle';
  return battle;
}
export function aliveEnemies(battle) { return battle.enemies.filter((e) => e.hp > 0); }
export function lakonLimit(run) { return hasRelic(run, 'topeng-panji') ? 2 : 1; }
export function cardCost(run, instance) {
  const battle = run.battle;
  if (battle && hasRelic(run, 'gong-ageng') && !battle.firstCardUsed) return 0;
  return CARD_BY_ID[instance.id].cost;
}
function drawCards(run, count) {
  const battle = run.battle;
  for (let i = 0; i < count; i++) {
    if (!battle.drawPile.length) {
      if (!battle.discard.length) return;
      battle.drawPile = run.rng.shuffle(battle.discard);
      battle.discard = [];
    }
    if (battle.hand.length < 10) battle.hand.push(battle.drawPile.pop());
  }
}
function startPlayerTurn(run, first = false) {
  const battle = run.battle;
  battle.turn += 1;
  run.stats.turns += 1;
  if (!first) {
    battle.block = hasRelic(run, 'payung-agung') ? Math.floor(battle.block / 2) : 0;
  }
  if (battle.playerKutukan > 0) {
    run.hp -= battle.playerKutukan;
    battle.fx.push({ type: 'playerDamage', amount: battle.playerKutukan, label: `Kutukan ${battle.playerKutukan}` });
    battle.playerKutukan = Math.max(0, battle.playerKutukan - 1);
  }
  battle.energy = battle.maxEnergy
    + (first && hasRelic(run, 'suling-dewa') ? 1 : 0);
  battle.lakonPlayed = {};
  battle.lakonFired = 0;
  battle.lastType = null;
  battle.firstCardUsed = false;
  battle.semangat += battle.powers.semangat;
  battle.irama += battle.powers.irama;
  let draws = RUN.drawPerTurn + battle.powers.draw;
  if (hasRelic(run, 'batu-akik') && battle.turn % 3 === 0) draws += 1;
  drawCards(run, draws);
  battle.log = `Giliran ${battle.turn} — mainkan kartu, lalu Akhiri Giliran.`;
  checkBattleEnd(run);
}
function damageEnemy(run, enemy, amount, label) {
  const battle = run.battle;
  let dmg = Math.max(0, Math.floor(amount));
  if (enemy.rapuh > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  enemy.flash = 1;
  run.stats.damageDealt += dealt;
  battle.fx.push({
    type: 'enemyDamage', uid: enemy.uid, amount: dealt,
    label: label || (dealt > 0 ? `${dealt}` : 'Tertahan'),
  });
  return dealt;
}
function damagePlayer(run, amount) {
  const battle = run.battle;
  let dmg = Math.max(0, Math.floor(amount));
  if (battle.rapuh > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(battle.block, dmg);
  battle.block -= blocked;
  const dealt = dmg - blocked;
  run.hp -= dealt;
  battle.fx.push({ type: 'playerDamage', amount: dealt, label: dealt > 0 ? `-${dealt}` : 'Tertahan' });
  return dealt;
}
export function playCard(run, handIndex, targetUid) {
  const battle = run.battle;
  if (!battle || battle.over) return false;
  const instance = battle.hand[handIndex];
  if (!instance) return false;
  const def = CARD_BY_ID[instance.id];
  const fx = cardFx(instance);
  const cost = cardCost(run, instance);
  if (cost > battle.energy) return false;
  const alive = aliveEnemies(battle);
  let target = alive.find((e) => e.uid === targetUid) || alive[0];
  battle.energy -= cost;
  battle.hand.splice(handIndex, 1);
  battle.selected = -1;
  run.stats.cardsPlayed += 1;
  const wasFirstCard = !battle.firstCardUsed;
  battle.firstCardUsed = true;
  battle.fx.push({ type: 'play', name: def.name, lakon: def.lakon });
  // Irama: alternating card types builds the rhythm.
  if (battle.lastType && battle.lastType !== def.type) battle.irama += 1;
  battle.lastType = def.type;
  if (fx.irama) battle.irama += fx.irama;
  if (fx.semangat) battle.semangat += fx.semangat;
  if (fx.block) battle.block += fx.block;
  if (fx.heal) run.hp = Math.min(run.maxHp, run.hp + fx.heal);
  if (fx.loseHp) run.hp -= fx.loseHp;
  if (fx.energy) battle.energy += fx.energy;
  if (fx.powerSemangat) battle.powers.semangat += fx.powerSemangat;
  if (fx.powerIrama) battle.powers.irama += fx.powerIrama;
  if (fx.powerDraw) battle.powers.draw += fx.powerDraw;
  if (fx.kutukanAll) for (const e of alive) e.kutukan += fx.kutukanAll;
  if (fx.rapuhAll) for (const e of alive) e.rapuh += fx.rapuhAll;
  if (target && fx.kutukan) target.kutukan += fx.kutukan;
  if (target && fx.doubleKutukan) target.kutukan *= 2;
  if (fx.detonateAll) {
    for (const e of aliveEnemies(battle)) {
      if (e.kutukan > 0) { damageEnemy(run, e, e.kutukan * fx.detonateAll, `💥${e.kutukan * fx.detonateAll}`); e.kutukan = 0; }
    }
  } else if (target && fx.detonate) {
    damageEnemy(run, target, target.kutukan * fx.detonate, `💥${target.kutukan * fx.detonate}`);
    target.kutukan = 0;
  }
  if (fx.dmg) {
    let perHit = fx.dmg + (def.type === 'serang' ? battle.semangat : 0);
    if (fx.bonusIfSemangat && battle.semangat > 0) perHit += fx.bonusIfSemangat;
    if (fx.spendIramaDmg) { perHit += battle.irama * fx.spendIramaDmg; battle.irama = 0; }
    if (battle.lemah > 0) perHit = Math.floor(perHit * 0.75);
    if (hasRelic(run, 'keris-luk7') && !battle.firstAttackUsed) perHit += 6;
    battle.firstAttackUsed = true;
    const hits = fx.hits || 1;
    const targets = fx.allEnemies ? aliveEnemies(battle) : (target ? [target] : []);
    for (const enemy of targets) {
      for (let h = 0; h < hits; h++) if (enemy.hp > 0) damageEnemy(run, enemy, perHit);
    }
  }
  let draws = fx.draw || 0;
  if (fx.drawIfIrama && battle.irama >= fx.drawIfIrama) draws += 1;
  // LAKON: two cards of one story in a turn -> +1 Cahaya, draw 1.
  if (def.lakon !== 'none') {
    battle.lakonPlayed[def.lakon] = (battle.lakonPlayed[def.lakon] || 0) + 1;
    if (battle.lakonPlayed[def.lakon] === 2 && battle.lakonFired < lakonLimit(run)) {
      battle.lakonFired += 1;
      battle.energy += 1;
      draws += 1;
      battle.fx.push({ type: 'lakon', lakon: def.lakon, label: 'LAKON! +1 Cahaya, ambil 1' });
      battle.log = 'Lakon menyala! +1 Cahaya dan ambil 1 kartu.';
    }
  }
  if (draws) drawCards(run, draws);
  if (def.type === 'pusaka') {
    // powers stay in play for the rest of the fight
  } else if (fx.exhaust) {
    if (hasRelic(run, 'wayang-kuno') && !battle.exhaustReturned) {
      battle.exhaustReturned = true;
      battle.hand.push(instance);
    } else battle.exhaust.push(instance);
  } else battle.discard.push(instance);
  void wasFirstCard;
  checkBattleEnd(run);
  return true;
}
function checkBattleEnd(run) {
  const battle = run.battle;
  if (!battle || battle.over) return;
  if (run.hp <= 0) { battle.over = true; battle.won = false; return; }
  if (aliveEnemies(battle).length === 0) {
    battle.over = true;
    battle.won = true;
    run.stats.fightsWon += 1;
  }
}
export function endTurn(run) {
  const battle = run.battle;
  if (!battle || battle.over) return;
  battle.discard.push(...battle.hand);
  battle.hand = [];
  battle.selected = -1;
  // Kutukan ticks before the spirits act, ignoring Perisai.
  for (const enemy of aliveEnemies(battle)) {
    if (enemy.kutukan > 0) {
      enemy.hp -= enemy.kutukan;
      enemy.flash = 1;
      battle.fx.push({ type: 'enemyDamage', uid: enemy.uid, amount: enemy.kutukan, label: `☠${enemy.kutukan}` });
      enemy.kutukan = Math.max(0, enemy.kutukan - 1);
    }
  }
  checkBattleEnd(run);
  if (battle.over) return;
  for (const enemy of aliveEnemies(battle)) {
    enemy.block = 0;
    const intent = enemy.intent;
    if (intent.kind === 'attack') {
      let dmg = intent.dmg + enemy.strength;
      if (enemy.lemah > 0) dmg = Math.floor(dmg * 0.75);
      for (let h = 0; h < intent.hits; h++) damagePlayer(run, dmg);
    } else if (intent.kind === 'block') enemy.block += intent.amount;
    else if (intent.kind === 'buff') enemy.strength += intent.amount;
    else if (intent.kind === 'debuff') battle[intent.status] += intent.amount;
    else if (intent.kind === 'curse') {
      battle.playerKutukan += intent.amount;
      if (intent.dmg) damagePlayer(run, intent.dmg + enemy.strength);
    } else if (intent.kind === 'summon') {
      const room = 4 - aliveEnemies(battle).length;
      for (let i = 0; i < Math.min(2, room); i++) {
        battle.enemies.push(spawnEnemy(ANTEK.id, run.floor));
      }
      battle.fx.push({ type: 'summon', label: 'Antek Kala muncul!' });
    }
    enemy.patternIdx += 1;
    enemy.intent = scaledIntent(enemy);
    if (enemy.rapuh > 0) enemy.rapuh -= 1;
    if (enemy.lemah > 0) enemy.lemah -= 1;
    if (run.hp <= 0) break;
  }
  if (battle.rapuh > 0) battle.rapuh -= 1;
  if (battle.lemah > 0) battle.lemah -= 1;
  checkBattleEnd(run);
  if (!battle.over) startPlayerTurn(run);
}
