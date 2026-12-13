// Branching glasshouse map: 15 floors, boss at the top, every path reaches it.
// Generation walks 4 paths up 11 lanes, each step shifting at most one lane,
// so every edge is short and mostly upward; paths merge and split naturally.
import { FLOORS, MAP_COLS } from './config.js';

const CENTER = Math.floor(MAP_COLS / 2);

export function generateMap(rng) {
  // Four paths start spread across the lanes.
  let paths = [rng.int(0, 2), rng.int(3, 4), rng.int(6, 7), rng.int(8, MAP_COLS - 1)];
  const lanesByFloor = [paths.slice()];
  const steps = []; // steps[f] = lane each path occupies on floor f+1
  for (let f = 1; f < FLOORS - 1; f++) {
    let next = paths;
    for (let attempt = 0; attempt < 24; attempt++) {
      next = paths.map(lane => {
        // Near the top, funnel toward the centre so boss edges stay short.
        if (f >= FLOORS - 5 && Math.abs(lane - CENTER) > 2)
          return lane + Math.sign(CENTER - lane);
        const pull = Math.abs(lane - CENTER) >= 4 ? Math.sign(CENTER - lane) : 0;
        const delta = rng.weighted([[-1, 3], [0, 4], [1, 3], [pull, pull ? 3 : 0]]);
        return Math.max(0, Math.min(MAP_COLS - 1, lane + delta));
      });
      if (new Set(next).size >= 3) break; // keep floors spread out, not collapsed
    }
    steps.push(next);
    lanesByFloor.push(next.slice());
    paths = next;
  }

  const floors = [];
  for (let f = 0; f < FLOORS - 1; f++) {
    const lanes = [...new Set(lanesByFloor[f])].sort((a, b) => a - b);
    floors.push(lanes.map((col, i) => ({ floor: f, col, type: 'battle', next: [], id: `n${f}-${i}` })));
  }
  floors.push([{ floor: FLOORS - 1, col: CENTER, type: 'boss', next: [], id: `n${FLOORS - 1}-0` }]);
  const at = (f, lane) => floors[f].find(n => n.col === lane);

  // Path edges (≤1 lane sideways), plus occasional extra branch to a
  // neighbouring node on the next floor for a real choice.
  for (let f = 0; f < FLOORS - 2; f++) {
    lanesByFloor[f].forEach((lane, p) => {
      const node = at(f, lane), target = at(f + 1, steps[f][p]);
      if (!node.next.includes(target.id)) node.next.push(target.id);
    });
    for (const node of floors[f])
      for (const target of floors[f + 1])
        if (Math.abs(target.col - node.col) === 1 && !node.next.includes(target.id) && rng.chance(0.3))
          node.next.push(target.id);
  }
  for (const node of floors[FLOORS - 2]) node.next = [floors[FLOORS - 1][0].id];

  // Assign room types with a sane rhythm.
  for (let f = 1; f < FLOORS - 1; f++) {
    for (const node of floors[f]) {
      if (f === FLOORS - 2) { node.type = rng.chance(0.6) ? 'rest' : 'shop'; continue; }
      if (f === 7) { node.type = rng.chance(0.5) ? 'treasure' : 'event'; continue; }
      node.type = rng.weighted([
        ['battle', 46], ['event', 16], ['rest', 12], ['shop', 10],
        ['elite', f >= 4 ? 12 : 0], ['treasure', 4],
      ]);
    }
  }
  floors[0].forEach(n => { n.type = 'battle'; });
  return { floors, byId: Object.fromEntries(floors.flat().map(n => [n.id, n])) };
}

export function reachableBoss(map) {
  // Every floor-0 node must have a path to the boss node.
  const bossId = map.floors[FLOORS - 1][0].id;
  const canReach = new Set([bossId]);
  for (let f = FLOORS - 2; f >= 0; f--)
    for (const n of map.floors[f]) if (n.next.some(id => canReach.has(id))) canReach.add(n.id);
  return map.floors[0].every(n => canReach.has(n.id));
}
