// Card pool for The Glass Orchard. Effects are plain data; combat.js interprets them.
// fx keys: dmg hits block draw energy blight weak vuln vigour heal allDmg allBlight
//          allWeak allVuln exhaust retain power dmgPerCard dmgPerBlight bonusBlighted
//          blockPerEnemy gold thorns
const C = (id, name, cost, type, rarity, target, icon, hue, text, fx, up) =>
  ({ id, name, cost, type, rarity, target, icon, hue, text, fx, up });

export const CARDS = [
  // ---- starter ----
  C('prune', 'Prune', 1, 'attack', 'starter', 'enemy', 'shears', 18, 'Deal 6 damage.', { dmg: 6 },
    { text: 'Deal 9 damage.', fx: { dmg: 9 } }),
  C('bark-brace', 'Bark Brace', 1, 'skill', 'starter', 'none', 'bark', 96, 'Gain 5 Block.', { block: 5 },
    { text: 'Gain 8 Block.', fx: { block: 8 } }),
  C('graft', 'Graft', 1, 'skill', 'starter', 'none', 'sprout', 130, 'Draw 2 cards.', { draw: 2 },
    { text: 'Draw 3 cards.', fx: { draw: 3 } }),
  // ---- common attacks ----
  C('thornlash', 'Thornlash', 1, 'attack', 'common', 'enemy', 'thorn', 340, 'Deal 7 damage. Apply 2 Blight.', { dmg: 7, blight: 2 },
    { text: 'Deal 9 damage. Apply 3 Blight.', fx: { dmg: 9, blight: 3 } }),
  C('bramble-whip', 'Bramble Whip', 1, 'attack', 'common', 'enemy', 'vine', 120, 'Deal 4 damage twice.', { dmg: 4, hits: 2 },
    { text: 'Deal 6 damage twice.', fx: { dmg: 6, hits: 2 } }),
  C('glass-shard', 'Glass Shard', 0, 'attack', 'common', 'enemy', 'shard', 190, 'Deal 5 damage. Exhaust.', { dmg: 5, exhaust: true },
    { text: 'Deal 8 damage. Exhaust.', fx: { dmg: 8, exhaust: true } }),
  C('pruning-hook', 'Pruning Hook', 1, 'attack', 'common', 'enemy', 'hook', 28, 'Deal 5 damage. Draw 1 card.', { dmg: 5, draw: 1 },
    { text: 'Deal 8 damage. Draw 1 card.', fx: { dmg: 8, draw: 1 } }),
  C('pollen-burst', 'Pollen Burst', 1, 'attack', 'common', 'all', 'pollen', 45, 'Deal 4 to ALL. Apply 1 Vulnerable.', { allDmg: 4, allVuln: 1 },
    { text: 'Deal 6 to ALL. Apply 1 Vulnerable.', fx: { allDmg: 6, allVuln: 1 } }),
  C('dewblade', 'Dewblade', 1, 'attack', 'common', 'enemy', 'drop', 200, 'Deal 8 damage. +6 if the enemy is Blighted.', { dmg: 8, bonusBlighted: 6 },
    { text: 'Deal 11 damage. +8 if the enemy is Blighted.', fx: { dmg: 11, bonusBlighted: 8 } }),
  C('heavy-shears', 'Heavy Shears', 2, 'attack', 'common', 'enemy', 'shears', 8, 'Deal 15 damage.', { dmg: 15 },
    { text: 'Deal 20 damage.', fx: { dmg: 20 } }),
  // ---- common skills ----
  C('photosynthesis', 'Photosynthesis', 1, 'skill', 'common', 'none', 'sun', 48, 'Gain 7 Block. Draw 1 card.', { block: 7, draw: 1 },
    { text: 'Gain 10 Block. Draw 1 card.', fx: { block: 10, draw: 1 } }),
  C('sunshower', 'Sunshower', 1, 'skill', 'common', 'none', 'rain', 210, 'Heal 4 HP. Gain 4 Block.', { heal: 4, block: 4 },
    { text: 'Heal 7 HP. Gain 6 Block.', fx: { heal: 7, block: 6 } }),
  C('sap-trap', 'Sap Trap', 1, 'skill', 'common', 'enemy', 'sap', 36, 'Apply 2 Weak and 3 Blight.', { weak: 2, blight: 3 },
    { text: 'Apply 3 Weak and 5 Blight.', fx: { weak: 3, blight: 5 } }),
  C('mistveil', 'Mistveil', 1, 'skill', 'common', 'all', 'mist', 180, 'Gain 8 Block. 1 Weak to ALL enemies.', { block: 8, allWeak: 1 },
    { text: 'Gain 11 Block. 1 Weak to ALL enemies.', fx: { block: 11, allWeak: 1 } }),
  C('pollen-cloud', 'Pollen Cloud', 1, 'skill', 'common', 'all', 'cloud', 52, 'Apply 2 Vulnerable to ALL.', { allVuln: 2 },
    { text: 'Apply 3 Vulnerable to ALL.', fx: { allVuln: 3 } }),
  C('glass-dome', 'Glass Dome', 2, 'skill', 'common', 'none', 'dome', 195, 'Gain 16 Block.', { block: 16 },
    { text: 'Gain 22 Block.', fx: { block: 22 } }),
  // ---- uncommon ----
  C('sunlance', 'Sunlance', 2, 'attack', 'uncommon', 'enemy', 'lance', 42, 'Deal 12 damage. Gain 1 Energy.', { dmg: 12, energy: 1 },
    { text: 'Deal 16 damage. Gain 1 Energy.', fx: { dmg: 16, energy: 1 } }),
  C('thorn-volley', 'Thorn Volley', 2, 'attack', 'uncommon', 'enemy', 'volley', 330, 'Deal 3 damage 3 times.', { dmg: 3, hits: 3 },
    { text: 'Deal 4 damage 3 times.', fx: { dmg: 4, hits: 3 } }),
  C('harvest', 'Harvest', 1, 'attack', 'uncommon', 'enemy', 'scythe', 24, 'Deal 4, +3 per card played this turn.', { dmg: 4, dmgPerCard: 3 },
    { text: 'Deal 6, +4 per card played this turn.', fx: { dmg: 6, dmgPerCard: 4 } }),
  C('blight-bloom', 'Blight Bloom', 2, 'attack', 'uncommon', 'enemy', 'bloom', 285, 'Deal 8, +2 per Blight on enemy. Apply 4 Blight.', { dmg: 8, dmgPerBlight: 2, blight: 4 },
    { text: 'Deal 11, +3 per Blight on enemy. Apply 6 Blight.', fx: { dmg: 11, dmgPerBlight: 3, blight: 6 } }),
  C('wasp-sting', 'Wasp Sting', 0, 'attack', 'uncommon', 'enemy', 'sting', 55, 'Deal 4 damage. Draw 1 card.', { dmg: 4, draw: 1 },
    { text: 'Deal 6 damage. Draw 1 card.', fx: { dmg: 6, draw: 1 } }),
  C('compost', 'Compost', 0, 'skill', 'uncommon', 'none', 'compost', 80, 'Gain 1 Energy. Draw 1 card. Exhaust.', { energy: 1, draw: 1, exhaust: true },
    { text: 'Gain 1 Energy. Draw 2 cards. Exhaust.', fx: { energy: 1, draw: 2, exhaust: true } }),
  C('second-spring', 'Second Spring', 0, 'skill', 'uncommon', 'none', 'spring', 150, 'Gain 2 Energy. Exhaust.', { energy: 2, exhaust: true },
    { cost: 0, text: 'Gain 3 Energy. Exhaust.', fx: { energy: 3, exhaust: true } }),
  C('fertilizer', 'Fertilizer', 1, 'skill', 'uncommon', 'none', 'bag', 100, 'Gain 2 Vigour. Exhaust.', { vigour: 2, exhaust: true },
    { text: 'Gain 3 Vigour. Exhaust.', fx: { vigour: 3, exhaust: true } }),
  C('canopy-guard', 'Canopy Guard', 1, 'skill', 'uncommon', 'none', 'canopy', 140, 'Gain 5 Block for each enemy.', { blockPerEnemy: 5 },
    { text: 'Gain 8 Block for each enemy.', fx: { blockPerEnemy: 8 } }),
  C('thornwall', 'Thornwall', 2, 'power', 'uncommon', 'none', 'wall', 350, 'Each turn, gain 5 Block. Thorns 3.', { power: { blockPerTurn: 5, thorns: 3 } },
    { text: 'Each turn, gain 8 Block. Thorns 4.', fx: { power: { blockPerTurn: 8, thorns: 4 } } }),
  C('deep-roots', 'Deep Roots', 2, 'power', 'uncommon', 'none', 'roots', 90, 'Each turn, Heal 2 HP and gain 3 Block.', { power: { healPerTurn: 2, blockPerTurn: 3 } },
    { text: 'Each turn, Heal 3 HP and gain 5 Block.', fx: { power: { healPerTurn: 3, blockPerTurn: 5 } } }),
  C('keen-shears', 'Keen Shears', 1, 'power', 'uncommon', 'none', 'shears', 15, 'Gain 2 Vigour.', { vigour: 2, power: {} },
    { text: 'Gain 3 Vigour.', fx: { vigour: 3, power: {} } }),
  C('blight-garden', 'Blight Garden', 2, 'power', 'uncommon', 'none', 'garden', 275, 'Each turn, apply 2 Blight to ALL enemies.', { power: { blightPerTurn: 2 } },
    { text: 'Each turn, apply 3 Blight to ALL enemies.', fx: { power: { blightPerTurn: 3 } } }),
  // ---- rare ----
  C('rootcrush', 'Rootcrush', 3, 'attack', 'rare', 'enemy', 'root', 70, 'Deal 26 damage. Apply 2 Weak.', { dmg: 26, weak: 2 },
    { text: 'Deal 34 damage. Apply 2 Weak.', fx: { dmg: 34, weak: 2 } }),
  C('glass-storm', 'Glass Storm', 2, 'attack', 'rare', 'all', 'storm', 205, 'Deal 7 to ALL enemies, twice.', { allDmg: 7, hits: 2 },
    { text: 'Deal 10 to ALL enemies, twice.', fx: { allDmg: 10, hits: 2 } }),
  C('heartwood-slam', 'Heartwood Slam', 3, 'attack', 'rare', 'enemy', 'log', 30, 'Deal 34 damage. Exhaust.', { dmg: 34, exhaust: true },
    { text: 'Deal 44 damage. Exhaust.', fx: { dmg: 44, exhaust: true } }),
  C('golden-harvest', 'Golden Harvest', 1, 'attack', 'rare', 'enemy', 'coin', 46, 'Deal 10 damage. Gain 15 gold.', { dmg: 10, gold: 15 },
    { text: 'Deal 14 damage. Gain 25 gold.', fx: { dmg: 14, gold: 25 } }),
  C('sun-engine', 'Sun Engine', 3, 'power', 'rare', 'none', 'engine', 40, 'Gain 1 extra Energy each turn.', { power: { energyPerTurn: 1 } },
    { cost: 2, text: 'Gain 1 extra Energy each turn.', fx: { power: { energyPerTurn: 1 } } }),
  C('pollinator', 'Pollinator', 2, 'power', 'rare', 'none', 'bee', 50, 'Draw 1 extra card each turn. +1 Vigour.', { vigour: 1, power: { drawPerTurn: 1 } },
    { cost: 1, text: 'Draw 1 extra card each turn. +1 Vigour.', fx: { vigour: 1, power: { drawPerTurn: 1 } } }),
  C('eternal-spring', 'Eternal Spring', 3, 'power', 'rare', 'none', 'fountain', 165, 'Each turn, Heal 3 HP and gain 1 Energy.', { power: { healPerTurn: 3, energyPerTurn: 1 } },
    { cost: 2, text: 'Each turn, Heal 3 HP and gain 1 Energy.', fx: { power: { healPerTurn: 3, energyPerTurn: 1 } } }),
  C('mirror-pane', 'Mirror Pane', 1, 'skill', 'rare', 'none', 'mirror', 215, 'Gain 9 Block. Retain. Draw 1 card.', { block: 9, draw: 1, retain: true },
    { text: 'Gain 13 Block. Retain. Draw 1 card.', fx: { block: 13, draw: 1, retain: true } }),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map(c => [c.id, c]));
export const REWARD_POOL = CARDS.filter(c => c.rarity !== 'starter');
let uidCounter = 1;
export function makeCard(id, upgraded = false) { return { uid: uidCounter++, id, upgraded }; }
export function cardDef(inst) { return CARD_BY_ID[inst.id]; }
export function cardCost(inst) {
  const d = cardDef(inst);
  return inst.upgraded && d.up.cost !== undefined ? d.up.cost : d.cost;
}
export function cardText(inst) { const d = cardDef(inst); return inst.upgraded ? d.up.text : d.text; }
export function cardFx(inst) { const d = cardDef(inst); return inst.upgraded ? d.up.fx : d.fx; }
export function cardName(inst) { const d = cardDef(inst); return d.name + (inst.upgraded ? '+' : ''); }
export function starterDeck() {
  const deck = [];
  for (let i = 0; i < 5; i++) deck.push(makeCard('prune'));
  for (let i = 0; i < 4; i++) deck.push(makeCard('bark-brace'));
  deck.push(makeCard('graft'));
  return deck;
}
export function rollRewardCards(rng, count = 3, elite = false) {
  const out = []; const used = new Set();
  let guard = 0;
  while (out.length < count && guard++ < 200) {
    const rarity = rng.weighted(elite ? [['common', 40], ['uncommon', 40], ['rare', 20]]
                                       : [['common', 62], ['uncommon', 30], ['rare', 8]]);
    const pool = REWARD_POOL.filter(c => c.rarity === rarity && !used.has(c.id));
    if (!pool.length) continue;
    const c = rng.pick(pool); used.add(c.id); out.push(makeCard(c.id));
  }
  return out;
}
export const CARD_PRICE = { common: 55, uncommon: 85, rare: 150, starter: 40 };
