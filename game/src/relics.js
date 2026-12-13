// Relics: passive orchard charms. combat.js / run.js read these flags.
const R = (id, name, icon, hue, text, fx) => ({ id, name, icon, hue, text, fx });
export const RELICS = [
  R('watering-can', 'Brass Watering Can', 'can', 42, 'Heal 6 HP after each battle.', { healAfterBattle: 6 }),
  R('lucky-seed', 'Lucky Seed', 'seed', 120, 'Gain 1 extra Energy on the first turn of each battle.', { firstTurnEnergy: 1 }),
  R('thorn-charm', 'Thorn Charm', 'thorn', 340, 'Thorns 2: attackers take 2 damage.', { thorns: 2 }),
  R('glass-prism', 'Glass Prism', 'prism', 200, 'Draw 1 extra card on the first turn of each battle.', { firstTurnDraw: 1 }),
  R('compost-heart', 'Compost Heart', 'heart', 90, 'Max HP +12. Heal 12 HP now.', { maxHp: 12 }),
  R('sun-dial', 'Sun Dial', 'dial', 48, 'Gain 1 Energy at the start of every 3rd turn.', { energyEvery3: 1 }),
  R('pollen-pouch', 'Pollen Pouch', 'pouch', 52, 'Enemies start each battle with 1 Vulnerable.', { startVuln: 1 }),
  R('iron-trowel', 'Iron Trowel', 'trowel', 20, 'Start each battle with 1 Vigour.', { startVigour: 1 }),
  R('dew-vial', 'Dew Vial', 'drop', 205, 'Start each battle with 8 Block.', { startBlock: 8 }),
  R('merchant-ribbon', "Merchant's Ribbon", 'ribbon', 320, 'Shop prices are 20% lower.', { shopDiscount: 0.2 }),
  R('grafting-knife', 'Grafting Knife', 'knife', 15, 'Upgrade a random card in your deck when found.', { upgradeOnPickup: true }),
  R('heartwood-ring', 'Heartwood Ring', 'ring', 30, 'Keep half your Block between turns.', { retainHalfBlock: true }),
  R('blight-lantern', 'Blight Lantern', 'lantern', 280, 'Enemies start each battle with 3 Blight.', { startBlight: 3 }),
  R('golden-apple', 'Golden Apple', 'apple', 46, 'Gain 60 gold when found. +10 gold after each battle.', { goldNow: 60, goldAfterBattle: 10 }),
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map(r => [r.id, r]));
export function rollRelic(rng, ownedIds) {
  const pool = RELICS.filter(r => !ownedIds.includes(r.id));
  return pool.length ? rng.pick(pool) : null;
}
export const POTIONS = [
  { id: 'sun-tonic', name: 'Sun Tonic', icon: 'flask', hue: 45, text: 'Heal 14 HP.', fx: { heal: 14 } },
  { id: 'thorn-draught', name: 'Thorn Draught', icon: 'flask', hue: 340, text: 'Deal 12 damage to ALL enemies.', fx: { allDmg: 12 } },
  { id: 'energy-sap', name: 'Energy Sap', icon: 'flask', hue: 140, text: 'Gain 2 Energy and draw 1 card.', fx: { energy: 2, draw: 1 } },
  { id: 'bark-elixir', name: 'Bark Elixir', icon: 'flask', hue: 95, text: 'Gain 14 Block.', fx: { block: 14 } },
];
export const POTION_BY_ID = Object.fromEntries(POTIONS.map(p => [p.id, p]));
