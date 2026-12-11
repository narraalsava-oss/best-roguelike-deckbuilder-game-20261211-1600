// main.js — boot and screen flow for KAYON: title -> map -> battle ->
// reward -> shop/rest/event -> boss -> victory or game over. Fixed-step
// animation (1/60), juice from combat fx (damage numbers, shake, flash).
import { createRun, makeReward, takeDraftCard, makeShop, makeEvent, healPlayer, gainRelic } from './run.js';
import { startBattle, playCard, endTurn, cardCost, aliveEnemies } from './combat.js';
import { encounterForFloor, } from './enemies.js';
import { cardNeedsTarget } from './cards.js';
import { nodeById } from './map.js';
import { randomRelic } from './relics.js';
import { drawGame, enemyPositions } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';
import { sfx, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seedParam = Number(params.get('seed'));
let runCounter = 0;
let run = createRun(seedParam || 20261211);
const ui = {
  buttons: [], mouse: { x: 0, y: 0 }, hoverCard: -1, overlay: null,
  floaters: [], shake: 0, playerFlash: 0, t: 0, tempa: false,
};
let endTimer = 0;

const staged = params.get('shot') ? stageShot(params.get('shot'), seedParam || 7) : null;
if (staged) {
  run = staged.run;
  ui.hoverCard = staged.hoverCard;
  ui.floaters = staged.floaters;
}
function announce(message) { status.textContent = message; }
function drainFx() {
  const battle = run.battle;
  if (!battle) return;
  const positions = new Map(enemyPositions(battle).map((p) => [p.enemy.uid, p]));
  for (const fx of battle.fx.splice(0)) {
    if (fx.type === 'enemyDamage') {
      const pos = positions.get(fx.uid);
      if (pos) ui.floaters.push({ x: pos.x, y: pos.y - 120, label: fx.label, color: '#ffd23d', size: 38, age: 0 });
      if (fx.amount >= 12) ui.shake = 1;
      sfx.hit();
    } else if (fx.type === 'playerDamage') {
      ui.floaters.push({ x: 250, y: 210, label: fx.label, color: '#ff6b6b', size: 36, age: 0 });
      ui.playerFlash = 1;
      if (fx.amount > 0) sfx.hurt();
    } else if (fx.type === 'lakon') {
      ui.floaters.push({ x: 640, y: 140, label: fx.label, color: '#ffd23d', size: 30, age: 0 });
      sfx.lakon();
    } else if (fx.type === 'play') sfx.card();
    else if (fx.type === 'summon') {
      ui.floaters.push({ x: 880, y: 150, label: fx.label, color: '#ff6b6b', size: 28, age: 0 });
      sfx.gong();
    }
  }
}
function afterBattleCheck() {
  const battle = run.battle;
  if (!battle || !battle.over || endTimer > 0) return;
  endTimer = 0.9;
}
function finishBattle() {
  const battle = run.battle;
  const kind = battle.kind;
  run.battle = null;
  endTimer = 0;
  if (!battle.won || run.hp <= 0) {
    run.screen = 'gameover';
    sfx.gong();
    announce('Lakon berakhir. HP habis.');
    return;
  }
  if (kind === 'boss') {
    run.screen = 'victory';
    sfx.gong();
    announce('Puncak Kayon takluk! Kamu menang.');
    return;
  }
  makeReward(run, kind);
  sfx.coin();
  announce('Menang! Pilih satu kartu atau lewati.');
}
function enterNode(node) {
  node.visited = true;
  run.currentNodeId = node.id;
  run.floor = node.floor;
  ui.tempa = false;
  if (node.type === 'fight' || node.type === 'elite' || node.type === 'boss') {
    const kind = node.type === 'fight' ? 'fight' : node.type;
    startBattle(run, kind, encounterForFloor(run.rng, node.floor, kind));
    announce(`Pertarungan lantai ${node.floor}. Baca niat musuh di atas kepala mereka.`);
  } else if (node.type === 'shop') { makeShop(run); announce('Pasar Malam.'); }
  else if (node.type === 'rest') { run.screen = 'rest'; announce('Sendang: sembuh atau tempa kartu.'); }
  else if (node.type === 'event') { makeEvent(run); announce(run.event.title); }
  else if (node.type === 'treasure') {
    const relic = gainRelic(run, randomRelic(run.rng, run.relics));
    run.reward = { gold: 0, relic, choices: [], kind: 'treasure' };
    run.screen = 'reward';
    if (!relic) { run.reward = null; run.screen = 'map'; }
  }
}
function tryPlayCard(index) {
  const battle = run.battle;
  if (!battle || battle.over) return;
  const instance = battle.hand[index];
  if (!instance || cardCost(run, instance) > battle.energy) return;
  if (cardNeedsTarget(instance) && aliveEnemies(battle).length > 1) {
    battle.selected = index;
    announce('Pilih musuh sasaran.');
    return;
  }
  if (playCard(run, index)) { drainFx(); afterBattleCheck(); }
}
function handleAction(button) {
  if (ui.overlay && !['closeOverlay', 'help'].includes(button.action)) return;
  switch (button.action) {
    case 'start':
      run.screen = 'map';
      sfx.gong();
      announce('Pilih ruangan lantai 1.');
      break;
    case 'restart':
      runCounter += 1;
      run = createRun((seedParam || 20261211) + runCounter * 7919);
      run.screen = 'map';
      ui.floaters = [];
      break;
    case 'help': ui.overlay = 'help'; break;
    case 'deck': ui.overlay = 'deck'; break;
    case 'closeOverlay': ui.overlay = null; break;
    case 'node': {
      const node = nodeById(run.map, button.id);
      if (node) enterNode(node);
      break;
    }
    case 'card': tryPlayCard(button.index); break;
    case 'enemy': {
      const battle = run.battle;
      if (battle && battle.selected >= 0) {
        if (playCard(run, battle.selected, button.uid)) { drainFx(); afterBattleCheck(); }
      }
      break;
    }
    case 'endTurn':
      if (run.battle && !run.battle.over) {
        sfx.turn();
        endTurn(run);
        drainFx();
        afterBattleCheck();
      }
      break;
    case 'draft':
      if (run.reward && run.reward.choices.length) takeDraftCard(run, button.index);
      else { run.reward = null; run.screen = 'map'; }
      sfx.coin();
      break;
    case 'buyCard': {
      const offer = run.shop.cards[button.index];
      if (offer && !offer.sold && run.gold >= offer.price) {
        run.gold -= offer.price;
        offer.sold = true;
        run.deck.push(offer.inst);
        sfx.coin();
      }
      break;
    }
    case 'buyRelic':
      if (run.shop.relic && !run.shop.relic.sold && run.gold >= run.shop.relic.price) {
        run.gold -= run.shop.relic.price;
        run.shop.relic.sold = true;
        gainRelic(run, run.shop.relic.id);
        sfx.coin();
      }
      break;
    case 'shopRemove':
      if (!run.shop.removed && run.gold >= 75) run.shop.removing = true;
      break;
    case 'removeCard':
      if (run.gold >= 75 && run.deck.length > 5) {
        run.gold -= 75;
        run.deck.splice(button.index, 1);
        run.shop.removed = true;
        run.shop.removing = false;
        sfx.coin();
      }
      break;
    case 'shopBack': run.shop.removing = false; break;
    case 'shopHeal':
      if (!run.shop.healed && run.gold >= 50) {
        run.gold -= 50;
        run.shop.healed = true;
        healPlayer(run, 20);
        sfx.heal();
      }
      break;
    case 'leave': run.shop = null; run.screen = 'map'; break;
    case 'restHeal':
      healPlayer(run, Math.round(run.maxHp * 0.3));
      sfx.heal();
      run.screen = 'map';
      break;
    case 'restTempa': ui.tempa = true; break;
    case 'tempaCard': {
      const target = run.deck.find((c) => c.id === button.id && !c.upgraded);
      if (target) target.upgraded = true;
      ui.tempa = false;
      sfx.hit();
      run.screen = 'map';
      break;
    }
    case 'eventChoice': {
      run.event.choices[button.index].apply(run);
      run.event = null;
      if (run.hp <= 0) run.screen = 'gameover';
      else run.screen = 'map';
      sfx.coin();
      break;
    }
    default: break;
  }
}
function handleKey(key) {
  if (key === 'm' || key === 'M') { announce(toggleMute() ? 'Suara mati.' : 'Suara hidup.'); return; }
  if (key === 'Escape') {
    if (ui.overlay) ui.overlay = null;
    else if (run.battle && run.battle.selected >= 0) run.battle.selected = -1;
    else if (run.screen !== 'title') ui.overlay = 'pause';
    return;
  }
  if (ui.overlay) return;
  if (run.screen === 'title' && (key === 'Enter' || key === ' ')) handleAction({ action: 'start' });
  else if (run.screen === 'battle') {
    if (key >= '1' && key <= '9') tryPlayCard(Number(key) - 1);
    else if (key === 'Enter' || key === ' ') handleAction({ action: 'endTurn' });
    else if (['q', 'w', 'e', 'r'].includes(key.toLowerCase()) && run.battle.selected >= 0) {
      const alive = aliveEnemies(run.battle);
      const target = alive['qwer'.indexOf(key.toLowerCase())];
      if (target && playCard(run, run.battle.selected, target.uid)) { drainFx(); afterBattleCheck(); }
    }
  } else if ((run.screen === 'victory' || run.screen === 'gameover') && key === 'Enter') {
    handleAction({ action: 'restart' });
  }
}
attachInput(canvas, ui, handleAction, handleKey);

let last = 0;
let accumulator = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000 || 0);
  last = now;
  accumulator += dt;
  while (accumulator >= 1 / 60) {
    accumulator -= 1 / 60;
    ui.t += 1 / 60;
    ui.shake = Math.max(0, ui.shake - 0.06);
    ui.playerFlash = Math.max(0, ui.playerFlash - 0.05);
    if (run.battle) for (const e of run.battle.enemies) e.flash = Math.max(0, e.flash - 0.05);
    for (const floater of ui.floaters) floater.age += 1 / 60;
    ui.floaters = ui.floaters.filter((f) => f.age < 1.15);
    if (endTimer > 0) {
      endTimer -= 1 / 60;
      if (endTimer <= 0 && run.battle && run.battle.over) finishBattle();
    }
  }
  drawGame(ctx, run, ui);
  requestAnimationFrame(frame);
}
drawGame(ctx, run, ui);
drawGame(ctx, run, ui);
if (staged) window.__shotReady = true;
announce('KAYON — A Wayang Deckbuilder. Tekan Mulai Naik.');
requestAnimationFrame(frame);
