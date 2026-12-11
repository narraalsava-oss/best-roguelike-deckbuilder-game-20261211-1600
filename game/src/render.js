// render.js — draws every screen on one 1280x720 canvas: the kelir shadow
// stage, wayang silhouettes, big legible cards, intent pills above enemies,
// the Lakon tracker, the 12-floor map, draft/shop/rest/event and endings.
// Clean framing first: few, large, high-contrast elements per screen.
import { VIEW, PALETTE, LAKON, ARCHETYPE, RARITY, font } from './config.js';
import { CARD_BY_ID } from './cards.js';
import { RELIC_BY_ID } from './relics.js';
import { intentLabel, intentGlyph } from './enemies.js';
import { nodeGlyph, nodeLabel, reachableNodes } from './map.js';
import { cardCost, lakonLimit } from './combat.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function text(ctx, str, x, y, size, color = PALETTE.text, align = 'center', family) {
  ctx.font = font(size, 'bold', family);
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}
function panel(ctx, x, y, w, h, fill = PALETTE.panel) {
  roundRect(ctx, x, y, w, h, 14);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.panelLine;
  ctx.stroke();
}
export function drawStage(ctx, t = 0) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, PALETTE.night);
  grad.addColorStop(1, PALETTE.nightDeep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // stars (fixed pattern, no randomness at draw time)
  ctx.fillStyle = 'rgba(246,239,221,0.55)';
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % VIEW.width;
    const y = (i * 97) % 300;
    ctx.fillRect(x, y, i % 5 === 0 ? 3 : 2, i % 5 === 0 ? 3 : 2);
  }
  // the kelir: a lit white screen the shadows play on
  const kelir = ctx.createRadialGradient(640, 300, 80, 640, 320, 640);
  kelir.addColorStop(0, '#fbf3dd');
  kelir.addColorStop(0.75, PALETTE.kelir);
  kelir.addColorStop(1, PALETTE.kelirShade);
  roundRect(ctx, 120, 58, 1040, 430, 10);
  ctx.fillStyle = kelir;
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#6b4423';
  ctx.stroke();
  // gunungan mountain silhouette inside the kelir
  ctx.fillStyle = 'rgba(27,58,47,0.20)';
  ctx.beginPath();
  ctx.moveTo(330, 488); ctx.lineTo(640, 120); ctx.lineTo(950, 488); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(27,58,47,0.14)';
  ctx.beginPath();
  ctx.moveTo(470, 488); ctx.lineTo(640, 210); ctx.lineTo(810, 488); ctx.closePath();
  ctx.fill();
  // banana-trunk stage floor + oil lamp glow
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(0, 488, VIEW.width, 232);
  const lamp = ctx.createRadialGradient(640, 500, 10, 640, 500, 420);
  lamp.addColorStop(0, 'rgba(255,190,80,0.35)');
  lamp.addColorStop(1, 'rgba(255,190,80,0)');
  ctx.fillStyle = lamp;
  ctx.fillRect(0, 380, VIEW.width, 340);
  void t;
}
// A stylised wayang kulit silhouette: tall headdress, long arms, perforated
// leather body. Shape variants keep every spirit recognisable.
export function drawWayang(ctx, x, y, scale, shape, hue, flip = 1, flash = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip * scale, scale);
  ctx.fillStyle = flash > 0.4 ? '#ffffff' : hue;
  ctx.strokeStyle = flash > 0.4 ? '#ffffff' : hue;
  // body: tapered robe
  ctx.beginPath();
  ctx.moveTo(0, -118);
  ctx.quadraticCurveTo(34, -70, 26, 10);
  ctx.quadraticCurveTo(40, 70, 52, 118);
  ctx.lineTo(-40, 118);
  ctx.quadraticCurveTo(-26, 40, -28, -20);
  ctx.quadraticCurveTo(-30, -80, 0, -118);
  ctx.fill();
  // head + nose profile
  ctx.beginPath();
  ctx.arc(6, -132, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(24, -138); ctx.lineTo(52, -124); ctx.lineTo(24, -116); ctx.closePath();
  ctx.fill();
  // headdress by shape
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  if (shape === 'boss' || shape === 'queen') {
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 12, -148);
      ctx.lineTo(i * 22, -196 - (2 - Math.abs(i)) * 14);
      ctx.stroke();
    }
  } else if (shape === 'hulk') {
    ctx.beginPath(); ctx.moveTo(-16, -150); ctx.quadraticCurveTo(-52, -176, -44, -204); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(24, -150); ctx.quadraticCurveTo(58, -178, 48, -206); ctx.stroke();
  } else if (shape === 'bird') {
    ctx.beginPath(); ctx.moveTo(-20, -60); ctx.quadraticCurveTo(-110, -120, -128, -30); ctx.quadraticCurveTo(-70, -10, -24, 6); ctx.closePath(); ctx.fill();
  } else if (shape === 'flame') {
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 14, -150);
      ctx.quadraticCurveTo(i * 20 + 10, -186, i * 12, -214);
      ctx.stroke();
    }
  } else {
    ctx.beginPath();
    ctx.moveTo(-18, -146); ctx.quadraticCurveTo(4, -206, 34, -196);
    ctx.quadraticCurveTo(16, -168, 24, -146); ctx.closePath(); ctx.fill();
  }
  // long articulated arms
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(14, -84); ctx.quadraticCurveTo(74, -56, 96, 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-14, -80); ctx.quadraticCurveTo(-64, -40, -78, 26); ctx.stroke();
  // perforations + gold trim
  ctx.fillStyle = 'rgba(243,233,210,0.85)';
  for (let i = 0; i < 14; i++) {
    const px = -16 + (i % 4) * 12;
    const py = -70 + Math.floor(i / 4) * 42;
    ctx.beginPath(); ctx.arc(px, py, 3.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-34, 112); ctx.lineTo(48, 112); ctx.stroke();
  // eye
  ctx.fillStyle = PALETTE.kelir;
  ctx.beginPath(); ctx.arc(16, -136, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
export function drawCard(ctx, x, y, w, h, instance, opts = {}) {
  const def = CARD_BY_ID[instance.id];
  const lakon = LAKON[def.lakon];
  const arch = ARCHETYPE[def.archetype];
  ctx.save();
  if (opts.angle) { ctx.translate(x + w / 2, y + h / 2); ctx.rotate(opts.angle); ctx.translate(-w / 2, -h / 2); x = 0; y = 0; }
  // design space is 158x216; scale so small cards keep the same layout
  ctx.translate(x, y);
  ctx.scale(w / 158, h / 216);
  x = 0; y = 0; w = 158; h = 216;
  if (opts.glow) { ctx.shadowColor = PALETTE.goldBright; ctx.shadowBlur = 22; }
  roundRect(ctx, x, y, w, h, 14);
  ctx.fillStyle = PALETTE.cardFace;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = opts.selected ? 6 : 4;
  ctx.strokeStyle = opts.selected ? PALETTE.goldBright : RARITY[def.rarity].trim;
  ctx.stroke();
  // title plate in archetype colour
  roundRect(ctx, x + 6, y + 6, w - 12, 40, 9);
  ctx.fillStyle = arch.color;
  ctx.fill();
  const titleSize = def.name.length > 12 ? 13.5 : def.name.length > 10 ? 15.5 : 19;
  text(ctx, def.name + (instance.upgraded ? '+' : ''), x + w / 2 + 17, y + 27, titleSize, '#1c1a2e');
  // cost gem, top-left, checked first
  ctx.beginPath(); ctx.arc(x + 22, y + 26, 17, 0, Math.PI * 2);
  ctx.fillStyle = '#274b8f'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = PALETTE.goldBright; ctx.stroke();
  text(ctx, `${opts.cost ?? def.cost}`, x + 22, y + 27, 22, '#ffffff');
  // art window: a mini wayang on a night disc
  roundRect(ctx, x + 12, y + 52, w - 24, 74, 8);
  ctx.fillStyle = PALETTE.night;
  ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.rect(x + 12, y + 52, w - 24, 74); ctx.clip();
  drawWayang(ctx, x + w / 2, y + 104, 0.27, def.type === 'serang' ? 'hulk' : 'wraith', lakon.color, 1);
  ctx.restore();
  // type + lakon plate
  const typeName = { serang: 'SERANG', jurus: 'JURUS', pusaka: 'PUSAKA' }[def.type];
  text(ctx, `${typeName} · ${lakon.name}`, x + w / 2, y + 140, 14, lakon.color === '#8a8fa3' ? '#6b7280' : lakon.color);
  // rules text, short lines, large
  def.text.forEach((line, i) => {
    text(ctx, line, x + w / 2, y + 164 + i * 21, 15, PALETTE.cardInk);
  });
  // lakon pip bottom-right
  ctx.beginPath(); ctx.arc(x + w - 20, y + h - 18, 12, 0, Math.PI * 2);
  ctx.fillStyle = lakon.color; ctx.fill();
  text(ctx, lakon.glyph, x + w - 20, y + h - 17, 14, '#ffffff');
  if (opts.dim) {
    roundRect(ctx, x, y, w, h, 14);
    ctx.fillStyle = 'rgba(10,10,24,0.62)';
    ctx.fill();
  }
  ctx.restore();
}
function drawHeader(ctx, run, ui) {
  ctx.fillStyle = 'rgba(10,13,34,0.92)';
  ctx.fillRect(0, 0, VIEW.width, 50);
  text(ctx, 'KAYON', 24, 26, 26, PALETTE.goldBright, 'left', 'Georgia, serif');
  text(ctx, `❤ ${Math.max(0, run.hp)}/${run.maxHp}`, 150, 26, 22, run.hp <= 18 ? PALETTE.bad : PALETTE.text, 'left');
  text(ctx, `🪙 ${run.gold}`, 300, 26, 22, PALETTE.goldBright, 'left');
  text(ctx, `🂠 Dek ${run.deck.length}`, 420, 26, 20, PALETTE.text, 'left');
  if (run.floor) text(ctx, `Lantai ${run.floor}/12`, 560, 26, 20, PALETTE.muted, 'left');
  // relic row: round Pusaka slots, always visible
  run.relics.slice(0, 12).forEach((id, i) => {
    const x = 700 + i * 42;
    ctx.beginPath(); ctx.arc(x, 25, 17, 0, Math.PI * 2);
    ctx.fillStyle = '#2a2f55'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = PALETTE.gold; ctx.stroke();
    text(ctx, RELIC_BY_ID[id].glyph, x, 26, 16, PALETTE.goldBright);
  });
  ui.buttons.push({ x: 420, y: 4, w: 120, h: 42, action: 'deck' });
}
function drawButton(ctx, ui, x, y, w, h, label, action, data = {}, opts = {}) {
  roundRect(ctx, x, y, w, h, 12);
  ctx.fillStyle = opts.fill || (opts.bright ? PALETTE.goldBright : '#2a2f55');
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = opts.bright ? '#fff3c4' : PALETTE.gold;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 22, opts.bright ? '#241f33' : PALETTE.text);
  ui.buttons.push({ x, y, w, h, action, ...data });
}
export function enemyPositions(battle) {
  const alive = battle.enemies;
  const slots = {
    1: [[880, 305]], 2: [[790, 305], [1040, 305]],
    3: [[700, 305], [900, 295], [1090, 305]],
    4: [[640, 305], [820, 295], [990, 305], [1140, 295]],
  };
  const pos = slots[Math.min(4, alive.length)] || slots[1];
  return alive.map((enemy, i) => ({ enemy, x: pos[i][0], y: pos[i][1] }));
}
export function handCardRects(battle, ui) {
  const n = battle.hand.length;
  const w = 158; const h = 216;
  const spacing = n <= 5 ? 154 : Math.min(154, 800 / n);
  const startX = 640 - ((n - 1) * spacing) / 2 - w / 2;
  return battle.hand.map((instance, i) => {
    const hover = ui.hoverCard === i || battle.selected === i;
    return {
      instance, index: i, w, h,
      x: startX + i * spacing,
      y: hover ? 452 : 492,
      angle: (i - (n - 1) / 2) * 0.035,
    };
  });
}

function drawHpBar(ctx, x, y, w, hp, maxHp, block) {
  roundRect(ctx, x - w / 2, y, w, 24, 8);
  ctx.fillStyle = 'rgba(10,13,34,0.85)';
  ctx.fill();
  const share = Math.max(0, hp / maxHp);
  if (share > 0) {
    roundRect(ctx, x - w / 2 + 2, y + 2, (w - 4) * share, 20, 6);
    ctx.fillStyle = share > 0.35 ? '#c22f3d' : '#ff5a4d';
    ctx.fill();
  }
  text(ctx, `${Math.max(0, hp)}/${maxHp}`, x, y + 13, 17, '#ffffff');
  if (block > 0) {
    ctx.beginPath(); ctx.arc(x - w / 2 - 4, y + 12, 17, 0, Math.PI * 2);
    ctx.fillStyle = '#3d6fb4'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#cfe4ff'; ctx.stroke();
    text(ctx, `${block}`, x - w / 2 - 4, y + 13, 16, '#ffffff');
  }
}
function drawIntent(ctx, enemy, x, y) {
  const label = `${intentGlyph(enemy.intent)} ${intentLabel(enemy.intent)}`;
  ctx.font = font(28);
  const w = Math.max(84, ctx.measureText(label).width + 30);
  roundRect(ctx, x - w / 2, y - 24, w, 48, 24);
  ctx.fillStyle = enemy.intent.kind === 'attack' || enemy.intent.kind === 'curse'
    ? '#8a1f2d' : '#2a2f55';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = PALETTE.goldBright;
  ctx.stroke();
  text(ctx, label, x, y + 1, 28, '#ffffff');
}
function statusChips(ctx, chips, x, y) {
  let cx = x;
  for (const [label, color] of chips) {
    ctx.font = font(16);
    const w = ctx.measureText(label).width + 20;
    roundRect(ctx, cx - w / 2, y - 14, w, 28, 14);
    ctx.fillStyle = color;
    ctx.fill();
    text(ctx, label, cx, y + 1, 16, '#ffffff');
    cx += w + 8;
  }
}
function drawBattle(ctx, run, ui) {
  const battle = run.battle;
  drawStage(ctx, ui.t);
  // Lakon tracker: three story pills, lit when a pair is played
  const stories = ['ramayana', 'mahabharata', 'panji'];
  stories.forEach((key, i) => {
    const x = 225 + i * 152;
    const count = battle.lakonPlayed[key] || 0;
    const lit = count >= 2;
    roundRect(ctx, x - 68, 62, 136, 40, 20);
    ctx.fillStyle = lit ? LAKON[key].color : 'rgba(16,18,40,0.75)';
    ctx.fill();
    ctx.lineWidth = lit ? 4 : 2;
    ctx.strokeStyle = lit ? PALETTE.goldBright : LAKON[key].color;
    ctx.stroke();
    text(ctx, `${LAKON[key].glyph} ${LAKON[key].name} ${count}/2`, x, 83, 16, '#ffffff');
  });
  text(ctx, battle.lakonFired >= lakonLimit(run)
    ? 'LAKON menyala! +1 Cahaya, ambil 1'
    : 'Mainkan 2 kartu se-Lakon = +1 Cahaya, ambil 1',
  480, 122, 16, battle.lakonFired ? '#8a5a1f' : '#4a4232');
  // the dalang (player) on the left of the kelir
  drawWayang(ctx, 250, 322, 0.92, 'queen', '#274b8f', 1, ui.playerFlash);
  drawHpBar(ctx, 250, 428, 170, run.hp, run.maxHp, battle.block);
  const playerChips = [];
  if (battle.semangat) playerChips.push([`🔥 Semangat ${battle.semangat}`, '#c75b16']);
  if (battle.irama) playerChips.push([`♬ Irama ${battle.irama}`, '#a87f0a']);
  if (battle.playerKutukan) playerChips.push([`☠ Kutukan ${battle.playerKutukan}`, '#6d3fa0']);
  if (battle.lemah) playerChips.push([`↓ Lemah ${battle.lemah}`, '#5a6274']);
  if (battle.rapuh) playerChips.push([`↓ Rapuh ${battle.rapuh}`, '#5a6274']);
  statusChips(ctx, playerChips, 250 - (playerChips.length - 1) * 55, 402);
  // enemies with honest intents above their heads
  for (const { enemy, x, y } of enemyPositions(battle)) {
    if (enemy.hp <= 0) continue;
    const isBoss = enemy.id === 'raja-buta-kala';
    const scale = isBoss ? 1.22 : enemy.id.includes('buto') || enemy.id.includes('garuda') || enemy.id.includes('nyi') ? 1.05 : 0.92;
    drawWayang(ctx, x, y, scale, enemy.shape, enemy.hue, -1, enemy.flash);
    drawIntent(ctx, enemy, x, isBoss ? 112 : 138);
    roundRect(ctx, x - 98, y + 110, 196, 26, 13);
    ctx.fillStyle = 'rgba(247,239,218,0.88)';
    ctx.fill();
    text(ctx, enemy.name, x, y + 124, 19, '#4a4232');
    drawHpBar(ctx, x, y + 134, 170, enemy.hp, enemy.maxHp, enemy.block);
    const chips = [];
    if (enemy.kutukan) chips.push([`☠ ${enemy.kutukan}`, '#6d3fa0']);
    if (enemy.rapuh) chips.push([`Rapuh ${enemy.rapuh}`, '#8a5a1f']);
    if (enemy.strength) chips.push([`↑ ${enemy.strength}`, '#8a1f2d']);
    statusChips(ctx, chips, x - (chips.length - 1) * 42, y + 174);
    ui.buttons.push({ x: x - 95, y: y - 190, w: 190, h: 380, action: 'enemy', uid: enemy.uid });
  }
  // energy orb: big, beside the hand
  const orbX = 108; const orbY = 612;
  const pulse = battle.energy > 0 ? Math.sin(ui.t * 4) * 3 : 0;
  ctx.beginPath(); ctx.arc(orbX, orbY, 52 + pulse, 0, Math.PI * 2);
  ctx.fillStyle = battle.energy > 0 ? '#274b8f' : '#3a3f55';
  ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = PALETTE.goldBright; ctx.stroke();
  text(ctx, '☀', orbX, orbY - 26, 24, PALETTE.goldBright);
  text(ctx, `${battle.energy}/${battle.maxEnergy}`, orbX, orbY + 10, 36, '#ffffff');
  text(ctx, 'CAHAYA', orbX, orbY + 38, 14, PALETTE.goldBright);
  // draw / discard piles with counters
  text(ctx, `🂠 ${battle.drawPile.length}`, 108, 520, 24, PALETTE.text);
  text(ctx, 'Ambil', 108, 546, 14, PALETTE.muted);
  text(ctx, `🗑 ${battle.discard.length}`, 1180, 640, 24, PALETTE.text);
  text(ctx, 'Buang', 1180, 666, 14, PALETTE.muted);
  // End Turn: brightest when energy is spent
  drawButton(ctx, ui, 1052, 520, 196, 64,
    battle.energy === 0 ? 'AKHIRI ▶' : 'Akhiri Giliran', 'endTurn', {},
    { bright: battle.energy === 0, size: 23 });
  if (battle.selected >= 0) {
    text(ctx, 'Pilih musuh sasaran (klik) · Esc batal', 640, 472, 20, PALETTE.goldBright);
  }
  // the hand
  for (const rect of handCardRects(battle, ui)) {
    const cost = cardCost(run, rect.instance);
    drawCard(ctx, rect.x, rect.y, rect.w, rect.h, rect.instance, {
      angle: rect.angle, cost: CARD_BY_ID[rect.instance.id].cost,
      dim: cost > battle.energy,
      glow: cost <= battle.energy && ui.hoverCard === rect.index,
      selected: battle.selected === rect.index,
    });
    ui.buttons.push({ x: rect.x, y: rect.y, w: rect.w, h: rect.h, action: 'card', index: rect.index });
  }
  text(ctx, 'Klik kartu / tombol 1-9 · Enter = akhiri giliran · M = suara', 640, 710, 14, 'rgba(246,239,221,0.55)');
}
function drawTitle(ctx, run, ui) {
  drawStage(ctx, ui.t);
  drawWayang(ctx, 300, 340, 1.35, 'queen', '#274b8f', 1);
  drawWayang(ctx, 980, 340, 1.35, 'boss', '#8a1f2d', -1);
  text(ctx, 'KAYON', 640, 170, 110, PALETTE.goldBright, 'center', 'Georgia, serif');
  text(ctx, 'A WAYANG DECKBUILDER', 640, 238, 30, '#4a4232', 'center', 'Georgia, serif');
  panel(ctx, 340, 282, 600, 118);
  text(ctx, 'Panjat Gunung Kayon dalam 12 lantai. Susun dek wayangmu,', 640, 312, 19, PALETTE.text);
  text(ctx, 'mainkan 2 kartu se-Lakon untuk +1 Cahaya, baca niat musuh,', 640, 342, 19, PALETTE.text);
  text(ctx, 'dan kalahkan Raja Buta Kala di puncak.', 640, 372, 19, PALETTE.text);
  text(ctx, '36 kartu draft · 3 archetype · 12 Pusaka · 14 arwah', 640, 432, 18, '#4a4232');
  drawButton(ctx, ui, 490, 470, 300, 68, '▶  MULAI NAIK', 'start', {}, { bright: true, size: 28 });
  drawButton(ctx, ui, 490, 556, 300, 54, 'Cara Main', 'help', {}, { size: 22 });
  text(ctx, `Seed run ini: ${run.seed}`, 640, 660, 15, PALETTE.muted);
}
function drawMap(ctx, run, ui) {
  drawStage(ctx, ui.t);
  text(ctx, 'GUNUNG KAYON — pilih jalanmu', 640, 84, 30, '#4a4232', 'center', 'Georgia, serif');
  const reachable = new Set(reachableNodes(run.map, run.currentNodeId).map((n) => n.id));
  const pos = new Map();
  run.map.forEach((floorNodes, fi) => {
    const y = 456 - fi * 29;
    floorNodes.forEach((node, i) => {
      const x = 660 + (i - (floorNodes.length - 1) / 2) * 175 + (fi % 2 ? 36 : -36);
      pos.set(node.id, { x, y, node });
    });
  });
  ctx.strokeStyle = 'rgba(74,66,50,0.55)';
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 7]);
  for (const { x, y, node } of pos.values()) {
    for (const nextId of node.next) {
      const up = pos.get(nextId);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(up.x, up.y); ctx.stroke();
    }
  }
  ctx.setLineDash([]);
  for (const { x, y, node } of pos.values()) {
    const isHere = node.id === run.currentNodeId;
    const canGo = reachable.has(node.id);
    const r = node.type === 'boss' ? 25 : 16;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = node.visited ? '#9a927e' : canGo ? PALETTE.goldBright : '#f7efda';
    ctx.fill();
    ctx.lineWidth = isHere || canGo ? 5 : 2;
    ctx.strokeStyle = isHere ? '#274b8f' : canGo ? '#8a5a1f' : '#6b4423';
    ctx.stroke();
    text(ctx, nodeGlyph(node.type), x, y + 1, node.type === 'boss' ? 25 : 16, '#241f33');
    if (node.type === 'boss') text(ctx, nodeLabel(node.type), x + 105, y, 16, '#4a4232');
    if (canGo) ui.buttons.push({ x: x - 34, y: y - 34, w: 68, h: 68, action: 'node', id: node.id });
  }
  panel(ctx, 140, 130, 205, 245);
  text(ctx, 'LEGENDA', 242, 156, 18, PALETTE.goldBright);
  ['fight', 'elite', 'rest', 'shop', 'event', 'treasure', 'boss'].forEach((type, i) => {
    text(ctx, `${nodeGlyph(type)}  ${nodeLabel(type)}`, 164, 192 + i * 27, 17, PALETTE.text, 'left');
  });
  text(ctx, run.currentNodeId ? 'Klik ruangan menyala (emas) untuk lanjut — boss di puncak!' : 'Klik ruangan lantai 1 untuk mulai.',
    640, 560, 22, PALETTE.goldBright);
  text(ctx, `HP ${run.hp}/${run.maxHp} · Kepeng ${run.gold} · Dek ${run.deck.length} kartu · Pusaka ${run.relics.length}`,
    640, 602, 19, PALETTE.text);
}
function drawReward(ctx, run, ui) {
  drawStage(ctx, ui.t);
  const reward = run.reward;
  text(ctx, 'MENANG! Pilih 1 kartu', 640, 110, 42, '#4a4232', 'center', 'Georgia, serif');
  text(ctx, `🪙 +${reward.gold} kepeng${reward.relic ? ` · Pusaka baru: ${RELIC_BY_ID[reward.relic].glyph} ${RELIC_BY_ID[reward.relic].name}` : ''}`,
    640, 158, 23, '#6b4423');
  reward.choices.forEach((instance, i) => {
    const x = 300 + i * 250;
    drawCard(ctx, x, 195, 190, 260, instance, { glow: ui.hoverCard === i });
    text(ctx, RARITY[CARD_BY_ID[instance.id].rarity].name, x + 95, 472, 17, '#4a4232');
    ui.buttons.push({ x, y: 195, w: 190, h: 260, action: 'draft', index: i });
  });
  drawButton(ctx, ui, 540, 540, 200, 58, 'Lewati (Skip)', 'draft', { index: -1 }, { size: 21 });
}
function drawShop(ctx, run, ui) {
  drawStage(ctx, ui.t);
  const shop = run.shop;
  text(ctx, '🛕 PASAR MALAM', 640, 96, 40, '#4a4232', 'center', 'Georgia, serif');
  text(ctx, `Kepengmu: 🪙 ${run.gold}`, 640, 140, 22, '#6b4423');
  if (shop.removing) {
    text(ctx, 'Pilih kartu untuk dibuang dari dek:', 640, 185, 22, '#4a4232');
    run.deck.slice(0, 18).forEach((instance, i) => {
      const x = 120 + (i % 9) * 122;
      const y = 220 + Math.floor(i / 9) * 190;
      drawCard(ctx, x, y, 112, 160, instance, {});
      ui.buttons.push({ x, y, w: 112, h: 160, action: 'removeCard', index: i });
    });
    drawButton(ctx, ui, 540, 620, 200, 52, 'Batal', 'shopBack', {}, { size: 20 });
    return;
  }
  shop.cards.forEach((offer, i) => {
    const x = 190 + i * 240;
    drawCard(ctx, x, 180, 180, 248, offer.inst, { dim: offer.sold || run.gold < offer.price });
    text(ctx, offer.sold ? 'TERJUAL' : `🪙 ${offer.price}`, x + 90, 456, 22, '#6b4423');
    if (!offer.sold) ui.buttons.push({ x, y: 180, w: 180, h: 248, action: 'buyCard', index: i });
  });
  if (shop.relic) {
    panel(ctx, 920, 180, 240, 248);
    text(ctx, RELIC_BY_ID[shop.relic.id].glyph, 1040, 240, 54, PALETTE.goldBright);
    text(ctx, RELIC_BY_ID[shop.relic.id].name, 1040, 300, 19, PALETTE.text);
    text(ctx, RELIC_BY_ID[shop.relic.id].text, 1040, 338, 14, PALETTE.muted);
    text(ctx, shop.relic.sold ? 'TERJUAL' : `🪙 ${shop.relic.price}`, 1040, 392, 22, PALETTE.goldBright);
    if (!shop.relic.sold) ui.buttons.push({ x: 920, y: 180, w: 240, h: 248, action: 'buyRelic' });
  }
  drawButton(ctx, ui, 240, 520, 300, 58,
    shop.removed ? 'Kartu sudah dibuang' : 'Buang 1 kartu — 🪙75', 'shopRemove', {}, { size: 20 });
  drawButton(ctx, ui, 580, 520, 300, 58,
    shop.healed ? 'Sudah sembuh' : 'Sembuh 20 HP — 🪙50', 'shopHeal', {}, { size: 20 });
  drawButton(ctx, ui, 920, 520, 240, 58, 'Pergi ▶', 'leave', {}, { bright: true, size: 22 });
}
function drawRest(ctx, run, ui) {
  drawStage(ctx, ui.t);
  text(ctx, '🔥 SENDANG — istirahat', 640, 110, 40, '#4a4232', 'center', 'Georgia, serif');
  if (ui.tempa) {
    text(ctx, 'Pilih kartu untuk ditempa (angka +50%):', 640, 170, 23, '#4a4232');
    run.deck.filter((c) => !c.upgraded).slice(0, 18).forEach((instance, i) => {
      const x = 120 + (i % 9) * 122;
      const y = 210 + Math.floor(i / 9) * 200;
      drawCard(ctx, x, y, 112, 160, instance, {});
      ui.buttons.push({ x, y, w: 112, h: 160, action: 'tempaCard', id: instance.id });
    });
    return;
  }
  const heal = Math.round(run.maxHp * 0.3);
  panel(ctx, 250, 220, 340, 220);
  text(ctx, '💧', 420, 285, 56, PALETTE.text);
  text(ctx, `Sembuh ${heal} HP`, 420, 350, 27, PALETTE.text);
  text(ctx, `HP sekarang ${run.hp}/${run.maxHp}`, 420, 392, 18, PALETTE.muted);
  ui.buttons.push({ x: 250, y: 220, w: 340, h: 220, action: 'restHeal' });
  panel(ctx, 690, 220, 340, 220);
  text(ctx, '🔨', 860, 285, 56, PALETTE.text);
  text(ctx, 'Tempa 1 kartu', 860, 350, 27, PALETTE.text);
  text(ctx, 'Angka kartu naik 50%, tanda +', 860, 392, 18, PALETTE.muted);
  ui.buttons.push({ x: 690, y: 220, w: 340, h: 220, action: 'restTempa' });
}
function drawEvent(ctx, run, ui) {
  drawStage(ctx, ui.t);
  drawWayang(ctx, 280, 340, 1.2, 'wraith', '#4d6b5a', 1);
  panel(ctx, 440, 150, 640, 330);
  text(ctx, run.event.title, 760, 205, 32, PALETTE.goldBright, 'center', 'Georgia, serif');
  text(ctx, run.event.text, 760, 268, 18, PALETTE.text);
  run.event.choices.forEach((choice, i) => {
    drawButton(ctx, ui, 500, 320 + i * 74, 520, 60, choice.label, 'eventChoice',
      { index: i }, { size: 19 });
  });
}
function drawEnd(ctx, run, ui, won) {
  drawStage(ctx, ui.t);
  drawWayang(ctx, 640, 300, 1.5, won ? 'queen' : 'boss', won ? '#274b8f' : '#8a1f2d', 1);
  text(ctx, won ? '👑 PUNCAK KAYON TAKLUK!' : 'LAKON BERAKHIR…', 640, 120, 48,
    '#4a4232', 'center', 'Georgia, serif');
  panel(ctx, 390, 440, 500, 150);
  const s = run.stats;
  text(ctx, `Lantai ${run.floor}/12 · Pertarungan menang ${s.fightsWon}`, 640, 478, 20, PALETTE.text);
  text(ctx, `Kartu dimainkan ${s.cardsPlayed} · Damage ${s.damageDealt}`, 640, 512, 20, PALETTE.text);
  text(ctx, `Dek ${run.deck.length} kartu · Pusaka ${run.relics.length} · Kepeng ${run.gold}`, 640, 546, 20, PALETTE.text);
  drawButton(ctx, ui, 490, 620, 300, 60, 'Naik Lagi ▶', 'restart', {}, { bright: true, size: 24 });
}
function drawOverlay(ctx, run, ui) {
  ctx.fillStyle = 'rgba(6,8,20,0.82)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  if (ui.overlay === 'help') {
    panel(ctx, 240, 90, 800, 540);
    text(ctx, 'CARA MAIN — KAYON', 640, 140, 34, PALETTE.goldBright, 'center', 'Georgia, serif');
    const lines = [
      'Tiap giliran: 3 Cahaya ☀, ambil 5 kartu. Klik kartu untuk main.',
      'Kartu Serang butuh sasaran: klik kartu, lalu klik musuh.',
      'Angka di atas musuh = niatnya giliran ini. Selalu jujur.',
      'LAKON: mainkan 2 kartu se-Lakon (R/M/P) dalam 1 giliran',
      '→ +1 Cahaya dan ambil 1 kartu. Tracker di atas menyala.',
      'Semangat = +damage serangan. Kutukan = damage tiap giliran.',
      'Irama naik saat tipe kartu bergantian; kartu Irama memakainya.',
      'Menang → draft 1 dari 3 kartu (boleh skip). Panjat 12 lantai,',
      'kalahkan Raja Buta Kala. HP 0 = lakon berakhir.',
      'Tombol: 1-9 kartu · Enter akhiri giliran · Esc jeda · M suara.',
    ];
    lines.forEach((line, i) => text(ctx, line, 640, 195 + i * 36, 20, PALETTE.text));
    drawButton(ctx, ui, 540, 560, 200, 54, 'Tutup', 'closeOverlay', {}, { bright: true });
  } else if (ui.overlay === 'deck') {
    panel(ctx, 90, 70, 1100, 580);
    text(ctx, `DEKMU — ${run.deck.length} kartu`, 640, 112, 30, PALETTE.goldBright);
    run.deck.slice(0, 27).forEach((instance, i) => {
      drawCard(ctx, 120 + (i % 9) * 118, 145 + Math.floor(i / 9) * 165, 108, 152, instance, {});
    });
    drawButton(ctx, ui, 540, 640, 200, 50, 'Tutup', 'closeOverlay', {}, { bright: true, size: 20 });
  } else if (ui.overlay === 'pause') {
    panel(ctx, 440, 220, 400, 280);
    text(ctx, 'JEDA', 640, 275, 40, PALETTE.goldBright, 'center', 'Georgia, serif');
    drawButton(ctx, ui, 520, 330, 240, 56, 'Lanjut', 'closeOverlay', {}, { bright: true });
    drawButton(ctx, ui, 520, 404, 240, 56, 'Cara Main', 'help', {});
  }
}
export function drawGame(ctx, run, ui) {
  ui.buttons = [];
  ctx.save();
  if (ui.shake > 0) {
    ctx.translate(Math.sin(ui.t * 70) * ui.shake * 8, Math.cos(ui.t * 63) * ui.shake * 6);
  }
  if (run.screen === 'title') drawTitle(ctx, run, ui);
  else if (run.screen === 'map') drawMap(ctx, run, ui);
  else if (run.screen === 'battle') drawBattle(ctx, run, ui);
  else if (run.screen === 'reward') drawReward(ctx, run, ui);
  else if (run.screen === 'shop') drawShop(ctx, run, ui);
  else if (run.screen === 'rest') drawRest(ctx, run, ui);
  else if (run.screen === 'event') drawEvent(ctx, run, ui);
  else if (run.screen === 'victory') drawEnd(ctx, run, ui, true);
  else if (run.screen === 'gameover') drawEnd(ctx, run, ui, false);
  else drawTitle(ctx, run, ui);
  ctx.restore();
  if (run.screen !== 'title') drawHeader(ctx, run, ui);
  // floating damage numbers land above everything
  for (const floater of ui.floaters) {
    const alpha = Math.max(0, 1 - floater.age / 1.1);
    ctx.globalAlpha = alpha;
    ctx.font = font(floater.size || 34);
    ctx.textAlign = 'center';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(10,10,24,0.85)';
    const y = floater.y - floater.age * 62;
    ctx.strokeText(floater.label, floater.x, y);
    ctx.fillStyle = floater.color;
    ctx.fillText(floater.label, floater.x, y);
    ctx.globalAlpha = 1;
  }
  if (ui.overlay) drawOverlay(ctx, run, ui);
}
