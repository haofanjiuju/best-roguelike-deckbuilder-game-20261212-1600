// Run-level state: deck, gold, relics, map position, rooms (shop/rest/event/treasure).
import { starterDeck, rollRewardCards, makeCard, CARD_PRICE, cardDef } from './cards.js';
import { RELIC_BY_ID, rollRelic, POTIONS } from './relics.js';
import { generateMap } from './map.js';
import { DIFFICULTIES, PLAYER_MAX_HP, START_GOLD, POTION_SLOTS } from './config.js';

export function createRun(seed, difficultyKey, rng) {
  const run = {
    seed, difficultyKey, diff: DIFFICULTIES[difficultyKey],
    hp: PLAYER_MAX_HP, maxHp: PLAYER_MAX_HP, gold: START_GOLD,
    deck: starterDeck(), relics: [], potions: [null, null],
    map: generateMap(rng), floor: -1, nodeId: null, visited: [],
    stats: { battlesWon: 0, elitesWon: 0, cardsCollected: 0, damageDealt: 0, goldEarned: 0, startedAt: Date.now() },
    removeCost: 75, over: false, won: false,
  };
  run.relicFx = aggregateRelics(run);
  return run;
}

export function aggregateRelics(run) {
  const fx = {};
  for (const id of run.relics) for (const [k, v] of Object.entries(RELIC_BY_ID[id].fx))
    fx[k] = typeof v === 'number' ? (fx[k] || 0) + v : v;
  return fx;
}

export function gainRelic(run, rng, relicId) {
  const relic = relicId ? RELIC_BY_ID[relicId] : rollRelic(rng, run.relics);
  if (!relic || run.relics.includes(relic.id)) return null;
  run.relics.push(relic.id);
  run.relicFx = aggregateRelics(run);
  if (relic.fx.maxHp) { run.maxHp += relic.fx.maxHp; run.hp += relic.fx.maxHp; }
  if (relic.fx.goldNow) { run.gold += relic.fx.goldNow; run.stats.goldEarned += relic.fx.goldNow; }
  if (relic.fx.upgradeOnPickup) {
    const candidates = run.deck.filter(c => !c.upgraded);
    if (candidates.length) rng.pick(candidates).upgraded = true;
  }
  return relic;
}

export function battleRewards(run, rng, kind) {
  const base = kind === 'elite' ? rng.int(35, 55) : kind === 'boss' ? 120 : rng.int(14, 26);
  const gold = Math.round(base * run.diff.goldMul);
  return {
    gold,
    cards: kind === 'boss' ? [] : rollRewardCards(rng, 3, kind === 'elite'),
    relic: kind === 'elite' ? rollRelic(rng, run.relics) : null,
    potion: rng.chance(0.35) ? rng.pick(POTIONS) : null,
  };
}

export function applyBattleEnd(run, combat, kind) {
  run.hp = Math.max(0, combat.player.hp);
  run.gold += combat.goldGained;
  run.stats.damageDealt += combat.damageDealt;
  run.stats.battlesWon++;
  if (kind === 'elite') run.stats.elitesWon++;
  if (run.relicFx.healAfterBattle) run.hp = Math.min(run.maxHp, run.hp + run.relicFx.healAfterBattle);
  if (run.relicFx.goldAfterBattle) run.gold += run.relicFx.goldAfterBattle;
}

export function makeShop(run, rng) {
  const discount = 1 - (run.relicFx.shopDiscount || 0);
  const cards = rollRewardCards(rng, 4, rng.chance(0.4)).map(inst => ({
    inst, price: Math.round(CARD_PRICE[cardDef(inst).rarity] * rng.next() * 0.3 + CARD_PRICE[cardDef(inst).rarity] * 0.9) ,
  }));
  for (const c of cards) c.price = Math.max(10, Math.round(c.price * discount));
  const relic = rollRelic(rng, run.relics);
  return {
    cards,
    relic: relic ? { relic, price: Math.round(150 * discount) } : null,
    potion: { potion: rng.pick(POTIONS), price: Math.round(45 * discount) },
    removePrice: Math.round(run.removeCost * discount),
  };
}

export const EVENTS = [
  {
    id: 'cracked-pane', title: 'The Cracked Pane',
    body: 'A pane the size of a door hangs by one hinge, humming. Behind it, sun-warmed air and something glinting. Reaching through means trusting the glass.',
    choices: [
      { label: 'Reach through', detail: 'Lose 7 HP. Gain a relic.', apply: (run, rng) => { run.hp -= 7; const r = gainRelic(run, rng); return r ? `The glass bites, but your fingers close on the ${r.name}.` : 'The glass bites. Nothing but dust behind it.'; } },
      { label: 'Walk away', detail: 'Nothing happens.', apply: () => 'You leave the pane humming to itself.' },
    ],
  },
  {
    id: 'sleeping-gardener', title: 'The Sleeping Gardener',
    body: 'A stone gardener naps among the ferns, pruning shears across its knees, a seed pouch at its belt. Its snores smell of rain.',
    choices: [
      { label: 'Borrow the shears', detail: 'Upgrade a random card.', apply: (run, rng) => { const c = run.deck.filter(x => !x.upgraded); if (c.length) rng.pick(c).upgraded = true; return 'The shears are impossibly keen. One of your cards feels sharper.'; } },
      { label: 'Take the seed pouch', detail: 'Gain 45 gold.', apply: (run) => { run.gold += 45; return 'The pouch is full of gold seeds. The gardener snores on.'; } },
      { label: 'Nap beside it', detail: 'Heal 14 HP.', apply: (run) => { run.hp = Math.min(run.maxHp, run.hp + 14); return 'You wake rested, covered in friendly moss.'; } },
    ],
  },
  {
    id: 'blight-well', title: 'The Blight Well',
    body: 'Black water, perfectly still, perfectly reflective. Your reflection is holding a card you do not own. It is offering it to you.',
    choices: [
      { label: 'Take the card', detail: 'Add a rare card. Lose 6 Max HP.', apply: (run, rng) => { const rare = rollRewardCards(rng, 6, true).find(c => cardDef(c).rarity === 'rare') || makeCard('heartwood-slam'); run.deck.push(rare); run.maxHp -= 6; run.hp = Math.min(run.hp, run.maxHp); return `Your reflection smiles with your mouth. You gain ${cardDef(rare).name}.`; } },
      { label: 'Drink', detail: 'Heal 20 HP.', apply: (run) => { run.hp = Math.min(run.maxHp, run.hp + 20); return 'It tastes of thunderstorms and old pennies. You feel wonderful.'; } },
      { label: 'Cover the well', detail: 'Gain 30 gold.', apply: (run) => { run.gold += 30; return 'Under the lid: a maintenance cache, long forgotten.'; } },
    ],
  },
  {
    id: 'seed-merchant', title: 'The Seed Merchant',
    body: 'A tall figure in a coat of pockets. Every pocket rustles. "One of yours," it says, "for one of mine. Fair is fair."',
    choices: [
      { label: 'Trade a card', detail: 'Remove a random starter card, add a random uncommon.', apply: (run, rng) => { const i = run.deck.findIndex(c => cardDef(c).rarity === 'starter'); if (i >= 0) run.deck.splice(i, 1); const c = rollRewardCards(rng, 4, false).find(x => cardDef(x).rarity === 'uncommon') || makeCard('thornwall'); run.deck.push(c); return `A pocket rustles. You now hold ${cardDef(c).name}.`; } },
      { label: 'Buy a mystery seed', detail: 'Pay 40 gold. Gain a random potion and 25 gold worth of luck.', apply: (run, rng) => { if (run.gold < 40) return 'Your pockets are too light. The merchant shrugs with all of them.'; run.gold -= 40; const slot = run.potions.indexOf(null); if (slot >= 0) run.potions[slot] = rng.pick(POTIONS).id; run.gold += 25; return 'The seed sprouts instantly into something useful. Mostly.'; } },
      { label: 'Decline', detail: 'Nothing happens.', apply: () => 'Every pocket sighs at once.' },
    ],
  },
  {
    id: 'storm-drain', title: 'The Storm Drain',
    body: 'Rainwater rushes through a brass grate, carrying petals, a cork, and — wedged against the bars — a stoppered bottle that glows faintly.',
    choices: [
      { label: 'Fish out the bottle', detail: 'Gain a random potion.', apply: (run, rng) => { const slot = run.potions.indexOf(null); if (slot >= 0) { run.potions[slot] = rng.pick(POTIONS).id; return 'Still stoppered, still glowing. Into your belt it goes.'; } return 'Your belt is full. You leave it glowing for the next keeper.'; } },
      { label: 'Wash your wounds', detail: 'Heal 10 HP.', apply: (run) => { run.hp = Math.min(run.maxHp, run.hp + 10); return 'Cold, clean, and faintly electric.'; } },
    ],
  },
];

export function scoreRun(run, won) {
  const s = run.stats;
  const base = (run.floor + 1) * 100 + s.battlesWon * 60 + s.elitesWon * 150
    + s.cardsCollected * 25 + run.relics.length * 120 + Math.floor(s.damageDealt / 4)
    + (won ? 1000 + run.hp * 10 : 0);
  return Math.round(base * run.diff.scoreMul);
}
export { POTION_SLOTS };
