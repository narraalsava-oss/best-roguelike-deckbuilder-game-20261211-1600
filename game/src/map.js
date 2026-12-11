// map.js — the 12-floor climb up Gunung Kayon: branching rooms (fight,
// elite, rest, shop, event, treasure) that end at the boss on the peak.
import { RUN } from './config.js';

const NODE_LABEL = {
  fight: 'Arwah', elite: 'Elite', rest: 'Sendang', shop: 'Pasar Malam',
  event: 'Cerita', treasure: 'Pusaka', boss: 'Puncak Kayon',
};
const NODE_GLYPH = {
  fight: '⚔', elite: '💀', rest: '🔥', shop: '🛕',
  event: '?', treasure: '🎁', boss: '👑',
};
export function nodeLabel(type) { return NODE_LABEL[type]; }
export function nodeGlyph(type) { return NODE_GLYPH[type]; }

function typeForFloor(rng, floor) {
  if (floor === 1) return 'fight';
  if (floor === RUN.bossFloor) return 'boss';
  if (floor === 11) return rng.pick(['rest', 'rest', 'shop']);
  if (floor === 5) return rng.weighted([['treasure', 3], ['fight', 3], ['event', 2]]);
  if (floor === 8) return rng.weighted([['elite', 3], ['fight', 3], ['rest', 2]]);
  return rng.weighted([
    ['fight', 46], ['event', 16], ['elite', 12],
    ['rest', 10], ['shop', 10], ['treasure', 6],
  ]);
}
export function generateMap(rng) {
  const floors = [];
  for (let floor = 1; floor <= RUN.floors; floor++) {
    const count = floor === RUN.bossFloor ? 1 : rng.int(2, 3);
    const nodes = [];
    for (let i = 0; i < count; i++) {
      nodes.push({
        id: `${floor}-${i}`, floor, index: i, type: typeForFloor(rng, floor),
        next: [], visited: false,
      });
    }
    floors.push(nodes);
  }
  for (let f = 0; f < floors.length - 1; f++) {
    const here = floors[f];
    const above = floors[f + 1];
    here.forEach((node, i) => {
      const center = Math.round((i / Math.max(1, here.length - 1)) * (above.length - 1));
      node.next = [...new Set([center, center + (rng.chance(0.5) ? 1 : -1)])]
        .filter((j) => j >= 0 && j < above.length)
        .map((j) => above[j].id);
      if (!node.next.length) node.next = [above[0].id];
    });
    // every room above must be reachable from somewhere below
    for (const up of above) {
      if (!here.some((n) => n.next.includes(up.id))) {
        here[rng.int(0, here.length - 1)].next.push(up.id);
      }
    }
  }
  return floors;
}
export function nodeById(floors, id) {
  for (const floor of floors) for (const node of floor) if (node.id === id) return node;
  return null;
}
export function reachableNodes(floors, currentId) {
  if (!currentId) return floors[0];
  const current = nodeById(floors, currentId);
  return current.next.map((id) => nodeById(floors, id)).filter(Boolean);
}
