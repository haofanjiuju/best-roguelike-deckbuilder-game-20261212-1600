// Logic tests + a greedy-bot balance simulation. Run: node test/logic.test.mjs
import assert from 'node:assert';
import { Rng } from '../game/src/random.js';
import { CARDS, makeCard, starterDeck, rollRewardCards, cardCost } from '../game/src/cards.js';
import { ENEMIES, rollEncounter } from '../game/src/enemies.js';
import { RELICS } from '../game/src/relics.js';
import { generateMap, reachableBoss } from '../game/src/map.js';
import { createCombat, startPlayerTurn, playCard, endTurn, drawCards, living } from '../game/src/combat.js';
import { createRun, battleRewards, makeShop, gainRelic, EVENTS, scoreRun } from '../game/src/run.js';

let passed = 0;
const check = (name, fn) => { fn(); passed++; console.log(`ok ${passed} - ${name}`); };

check('pool sizes: 30+ cards, 8+ normals, 2 elites, 1 boss, 10+ relics', () => {
  assert.ok(CARDS.length >= 34, CARDS.length);
  assert.ok(ENEMIES.filter(e => e.tier === 'normal').length >= 8);
  assert.equal(ENEMIES.filter(e => e.tier === 'elite').length, 2);
  assert.equal(ENEMIES.filter(e => e.tier === 'boss').length, 1);
  assert.ok(RELICS.length >= 10);
});

check('seeded RNG is deterministic and shuffles are permutations', () => {
  const a = new Rng('orchard-7'), b = new Rng('orchard-7');
  assert.deepEqual(Array.from({ length: 20 }, () => a.next()), Array.from({ length: 20 }, () => b.next()));
  const shuffled = new Rng(3).shuffle([1, 2, 3, 4, 5, 6, 7, 8]);
  assert.deepEqual(shuffled.slice().sort(), [1, 2, 3, 4, 5, 6, 7, 8]);
});

check('every generated map connects floor 0 to the boss', () => {
  for (let s = 0; s < 60; s++) {
    const map = generateMap(new Rng(s * 977 + 13));
    assert.equal(map.floors.length, 15);
    assert.equal(map.floors[14][0].type, 'boss');
    assert.ok(reachableBoss(map), `seed ${s}`);
    for (const floor of map.floors.slice(0, 14))
      for (const n of floor) assert.ok(n.next.length >= 1, n.id);
  }
});

function freshCombat(seed = 42, enemies = ['bramble-hound']) {
  const rng = new Rng(seed);
  const run = createRun(String(seed), 'keeper', rng);
  run.floor = 3;
  const combat = createCombat(run, enemies, rng, 'battle');
  startPlayerTurn(combat, run, rng);
  return { rng, run, combat };
}

check('combat starts: 5-card hand, 3 energy, enemy intent rolled', () => {
  const { combat } = freshCombat();
  assert.equal(combat.hand.length, 5);
  assert.equal(combat.energy, 3);
  assert.ok(combat.enemies[0].intent && combat.enemies[0].intent.kind);
  assert.equal(combat.drawPile.length, 5);
});

check('playing a card pays its energy cost and moves it to discard', () => {
  const { rng, run, combat } = freshCombat();
  combat.hand = [makeCard('prune'), makeCard('heavy-shears')];
  combat.enemies[0].hp = combat.enemies[0].maxHp = 60;
  const before = combat.enemies[0].hp;
  playCard(combat, run, rng, 0, 0);
  assert.equal(combat.energy, 2);
  assert.equal(combat.enemies[0].hp, before - 6);
  assert.equal(combat.discardPile.length, 1);
  playCard(combat, run, rng, 0, 0); // heavy shears costs 2, exactly affordable
  assert.equal(combat.energy, 0);
  assert.equal(combat.enemies[0].hp, before - 21);
});

check('unaffordable cards cannot be played', () => {
  const { rng, run, combat } = freshCombat();
  combat.hand = [makeCard('rootcrush')]; combat.energy = 2;
  const hp = combat.enemies[0].hp;
  playCard(combat, run, rng, 0, 0);
  assert.equal(combat.enemies[0].hp, hp);
  assert.equal(combat.hand.length, 1);
});

check('draw/discard cycle reshuffles when the draw pile empties', () => {
  const { rng, combat } = freshCombat();
  combat.hand = []; combat.drawPile = [makeCard('prune')];
  combat.discardPile = starterDeck();
  drawCards(combat, rng, 5);
  assert.equal(combat.hand.length, 5);
  assert.equal(combat.discardPile.length, 0);
});

check('blight ticks at end of turn and decays', () => {
  const { rng, run, combat } = freshCombat();
  combat.hand = [];
  const e = combat.enemies[0];
  e.hp = e.maxHp = 80; e.blight = 4; e.intent = { kind: 'defend', dmg: 0, hits: 1, block: 5, strength: 0, weak: 0, vuln: 0, steal: 0, summon: null };
  endTurn(combat, run, rng);
  assert.equal(e.hp, 76);
  assert.equal(e.blight, 3);
});

check('weak cuts enemy attack, vulnerable amplifies player damage', () => {
  const { rng, run, combat } = freshCombat();
  const e = combat.enemies[0];
  e.hp = e.maxHp = 90; e.vuln = 1;
  combat.hand = [makeCard('prune')];
  playCard(combat, run, rng, 0, 0);
  assert.equal(e.hp, 81); // 6 * 1.5
  combat.hand = []; combat.player.block = 0; combat.player.hp = 72;
  e.weak = 1; e.blight = 0;
  e.intent = { kind: 'attack', dmg: 12, hits: 1, block: 0, strength: 0, weak: 0, vuln: 0, steal: 0, summon: null };
  endTurn(combat, run, rng);
  assert.equal(combat.player.hp, 72 - 9); // 12 * 0.75
});

check('block absorbs damage and resets next turn', () => {
  const { rng, run, combat } = freshCombat();
  combat.hand = [makeCard('bark-brace')];
  playCard(combat, run, rng, 0);
  assert.equal(combat.player.block, 5);
  const e = combat.enemies[0];
  e.intent = { kind: 'attack', dmg: 8, hits: 1, block: 0, strength: 0, weak: 0, vuln: 0, steal: 0, summon: null };
  endTurn(combat, run, rng);
  assert.equal(combat.player.hp, 72 - 3);
  assert.equal(combat.player.block, 0);
});

check('combo cards scale: harvest counts cards played, dewblade loves blight', () => {
  const { rng, run, combat } = freshCombat();
  const e = combat.enemies[0];
  e.hp = e.maxHp = 100; e.blight = 2;
  combat.energy = 9;
  combat.hand = [makeCard('glass-shard'), makeCard('wasp-sting'), makeCard('harvest'), makeCard('dewblade')];
  playCard(combat, run, rng, 0, 0);          // 5
  playCard(combat, run, rng, combat.hand.findIndex(c => c.id === 'wasp-sting'), 0); // 4 + draw
  playCard(combat, run, rng, combat.hand.findIndex(c => c.id === 'harvest'), 0);    // 4 + 3*2 = 10
  playCard(combat, run, rng, combat.hand.findIndex(c => c.id === 'dewblade'), 0);   // 8 + 6
  assert.equal(e.hp, 100 - 5 - 4 - 10 - 14);
});

check('powers persist and pay out each turn', () => {
  const { rng, run, combat } = freshCombat();
  combat.hand = [makeCard('thornwall')]; combat.energy = 3;
  playCard(combat, run, rng, 0);
  assert.equal(combat.powers.blockPerTurn, 5);
  assert.equal(combat.exhaustPile.length, 1);
  const e = combat.enemies[0];
  e.intent = { kind: 'defend', dmg: 0, hits: 1, block: 4, strength: 0, weak: 0, vuln: 0, steal: 0, summon: null };
  endTurn(combat, run, rng);
  assert.equal(combat.player.block, 5);
});

check('enemy summon adds an ally, capped at three enemies', () => {
  const { rng, run, combat } = freshCombat(7, ['hornet-herald']);
  combat.hand = [];
  combat.enemies[0].intent = { kind: 'summon', dmg: 0, hits: 1, block: 0, strength: 0, weak: 0, vuln: 0, steal: 0, summon: 'aphid' };
  endTurn(combat, run, rng);
  assert.equal(living(combat).length, 2);
});

check('boss enrages below half health', () => {
  const rng = new Rng(9);
  const run = createRun('9', 'keeper', rng); run.floor = 14;
  const combat = createCombat(run, ['glass-warden'], rng, 'boss');
  startPlayerTurn(combat, run, rng);
  const boss = combat.enemies[0];
  boss.hp = Math.floor(boss.maxHp / 2) + 3;
  combat.hand = [makeCard('prune')]; combat.energy = 3;
  playCard(combat, run, rng, 0, 0);
  assert.equal(boss.phase, 2);
  assert.ok(boss.strength >= 3);
});

check('rewards: 3 distinct cards, elite relic, shop stock priced', () => {
  const rng = new Rng(5);
  const run = createRun('5', 'keeper', rng);
  const rewards = battleRewards(run, rng, 'elite');
  assert.equal(rewards.cards.length, 3);
  assert.equal(new Set(rewards.cards.map(c => c.id)).size, 3);
  assert.ok(rewards.relic);
  assert.ok(rewards.gold > 0);
  const shop = makeShop(run, rng);
  assert.equal(shop.cards.length, 4);
  assert.ok(shop.cards.every(c => c.price > 0));
  assert.ok(rollRewardCards(rng, 3).length === 3);
});

check('relics aggregate and events apply cleanly', () => {
  const rng = new Rng(11);
  const run = createRun('11', 'keeper', rng);
  gainRelic(run, rng, 'compost-heart');
  assert.equal(run.maxHp, 84);
  gainRelic(run, rng, 'lucky-seed');
  assert.equal(run.relicFx.firstTurnEnergy, 1);
  assert.ok(EVENTS.length >= 4);
  for (const ev of EVENTS) {
    const r2 = createRun('x', 'keeper', new Rng(2));
    const text = ev.choices[0].apply(r2, new Rng(3));
    assert.equal(typeof text, 'string');
  }
  assert.ok(scoreRun(run, true) > scoreRun(run, false));
});

check('encounters scale: floor 0 single, boss is the warden', () => {
  const rng = new Rng(21);
  assert.equal(rollEncounter(rng, 0, 'battle').length, 1);
  assert.deepEqual(rollEncounter(rng, 14, 'boss'), ['glass-warden']);
  assert.equal(rollEncounter(rng, 6, 'elite').length, 1);
});

// ---- greedy bot balance simulation: full runs, draft best-of-3 by cost ----
function botRun(seed) {
  const rng = new Rng(`bot-${seed}`);
  const run = createRun(String(seed), 'keeper', rng);
  let node = run.map.floors[0][0];
  for (let step = 0; step < 20; step++) {
    run.nodeId = node.id; run.floor = node.floor; run.visited.push(node.id);
    if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
      const combat = createCombat(run, rollEncounter(rng, node.floor, node.type), rng, node.type);
      startPlayerTurn(combat, run, rng);
      let guard = 0;
      while (!combat.over && guard++ < 60) {
        // Block first when a big hit is telegraphed, else play the priciest card.
        const incoming = living(combat).reduce((sum, e) =>
          sum + (e.intent && e.intent.kind === 'attack' ? e.intent.dmg * e.intent.hits : 0), 0);
        let best = -1, bestCost = -1;
        combat.hand.forEach((inst, i) => {
          const cost = cardCost(inst);
          if (cost > combat.energy) return;
          const isBlock = ['bark-brace', 'photosynthesis', 'mistveil', 'glass-dome', 'canopy-guard', 'mirror-pane'].includes(inst.id);
          const score = cost + (incoming > combat.player.block + 4 && isBlock ? 10 : 0);
          if (score >= bestCost) { best = i; bestCost = score; }
        });
        if (best === -1) { endTurn(combat, run, rng); continue; }
        const target = combat.enemies.indexOf(living(combat).sort((a, b) => a.hp - b.hp)[0]);
        playCard(combat, run, rng, best, target);
        if (!combat.over && combat.hand.every(inst => cardCost(inst) > combat.energy)) endTurn(combat, run, rng);
      }
      run.hp = combat.player.hp;
      if (!combat.won) return { won: false, floor: node.floor };
      run.stats.battlesWon++;
      if (node.type === 'boss') return { won: true, floor: 14 };
      const rewards = battleRewards(run, rng, node.type);
      const rarityScore = { rare: 3, uncommon: 2, common: 1, starter: 0 };
      const pick = rewards.cards.sort((a, b) =>
        (rarityScore[CARDS.find(c => c.id === b.id).rarity] - cardCost(b) * 0.4) -
        (rarityScore[CARDS.find(c => c.id === a.id).rarity] - cardCost(a) * 0.4))[0];
      if (pick) run.deck.push(pick);
      if (rewards.relic) gainRelic(run, rng, rewards.relic.id);
      run.hp = Math.min(run.maxHp, run.hp + (run.relicFx.healAfterBattle || 0));
    } else if (node.type === 'rest') {
      run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3));
    } else if (node.type === 'treasure') {
      gainRelic(run, rng);
    }
    if (node.floor >= 14) break;
    const options = node.next.map(id => run.map.byId[id]);
    const pref = n => n.type === 'rest' ? (run.hp < run.maxHp * 0.55 ? 5 : 2)
      : n.type === 'treasure' ? 4 : n.type === 'shop' ? 3 : n.type === 'event' ? 2
      : n.type === 'elite' ? (run.hp > run.maxHp * 0.75 ? 3 : 0) : 1;
    node = options.sort((a, b) => pref(b) - pref(a))[0];
  }
  return { won: false, floor: run.floor };
}
let wins = 0, floorSum = 0, earlyDeaths = 0;
const RUNS = 120;
for (let s = 0; s < RUNS; s++) {
  const r = botRun(s);
  if (r.won) wins++;
  if (r.floor <= 1 && !r.won) earlyDeaths++;
  floorSum += r.floor;
}
console.log(`bot: ${wins}/${RUNS} wins, avg floor reached ${(floorSum / RUNS).toFixed(1)}, floor<=1 deaths ${earlyDeaths}`);
check('greedy bot sometimes wins and rarely dies on floor 1', () => {
  assert.ok(wins >= 3, `only ${wins} wins`);
  assert.ok(earlyDeaths <= RUNS * 0.1, `${earlyDeaths} early deaths`);
});

console.log(`\nAll ${passed} checks passed.`);
