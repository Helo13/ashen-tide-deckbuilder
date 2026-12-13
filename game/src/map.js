// Branching run map: 15 floors per act, every path reachable, boss at the top.
import { randInt, weightedPick, chance } from './random.js';

function nodeType(rng, floor, floors) {
  if (floor === 0) return 'battle';
  if (floor === floors - 1) return 'boss';
  if (floor === floors - 2) return 'rest';
  if (floor === 7) return chance(rng, 0.75) ? 'treasure' : 'battle';
  const pairs = [['battle', 46], ['event', 20], ['shop', 7], ['rest', 9]];
  if (floor >= 5) pairs.push(['elite', 13]);
  if (floor >= 3) pairs.push(['treasure', 3]);
  return weightedPick(rng, pairs);
}

export function generateMap(rng, floors = 15) {
  const rows = [];
  let id = 0;
  for (let f = 0; f < floors; f++) {
    const width = f === floors - 1 ? 1 : randInt(rng, 3, 5);
    const row = [];
    for (let c = 0; c < width; c++) {
      row.push({ id: id++, floor: f, col: c, width, type: nodeType(rng, f, floors),
        links: [], visited: false });
    }
    rows.push(row);
  }
  // Link each node upward to 1-2 near neighbours; then guarantee every
  // upper node has at least one incoming path so no room is orphaned.
  for (let f = 0; f < floors - 1; f++) {
    const cur = rows[f], nxt = rows[f + 1];
    for (const node of cur) {
      const center = Math.round((node.col / Math.max(1, cur.length - 1)) * (nxt.length - 1));
      const targets = new Set([Math.min(nxt.length - 1, Math.max(0, center))]);
      if (chance(rng, 0.55)) {
        const alt = center + (chance(rng, 0.5) ? 1 : -1);
        if (alt >= 0 && alt < nxt.length) targets.add(alt);
      }
      node.links = [...targets].map(i => nxt[i].id);
    }
    for (const up of nxt) {
      const hasIncoming = cur.some(n => n.links.includes(up.id));
      if (!hasIncoming) {
        const nearest = cur.reduce((best, n) =>
          Math.abs(n.col / Math.max(1, cur.length - 1) - up.col / Math.max(1, nxt.length - 1)) <
          Math.abs(best.col / Math.max(1, cur.length - 1) - up.col / Math.max(1, nxt.length - 1)) ? n : best, cur[0]);
        nearest.links.push(up.id);
      }
    }
  }
  const nodes = rows.flat();
  return { rows, nodes, floors };
}

export function nodeById(map, id) { return map.nodes.find(n => n.id === id); }

export function reachableNext(map, currentId) {
  if (currentId === null || currentId === undefined)
    return map.rows[0].map(n => n.id);
  const cur = nodeById(map, currentId);
  return cur ? cur.links.slice() : [];
}

// Verify every floor is reachable from some start node (used by tests).
export function allFloorsReachable(map) {
  let frontier = new Set(map.rows[0].map(n => n.id));
  const seenFloors = new Set([0]);
  for (let f = 0; f < map.floors - 1; f++) {
    const next = new Set();
    for (const id of frontier)
      for (const link of nodeById(map, id).links) next.add(link);
    if (!next.size) return false;
    frontier = next;
    seenFloors.add(f + 1);
  }
  return seenFloors.size === map.floors;
}

export function countByType(map) {
  const counts = {};
  for (const n of map.nodes) counts[n.type] = (counts[n.type] || 0) + 1;
  return counts;
}
