// Enemy roster. moves: weighted intent patterns; combat.js rolls the next intent.
// kind: attack | defend | buff | debuff | summon | charge (telegraphs a big hit next)
// debuff applies weak/vuln to the player; summon names another enemy id.
const E = (id, name, hp, tier, hue, blurb, moves) => ({ id, name, hp, tier, hue, blurb, moves });

export const ENEMIES = [
  E('aphid', 'Aphid Drifter', [18, 24], 'normal', 110, 'A plump sap-thief, barely held aloft by its own wings.', [
    { kind: 'attack', dmg: 5, w: 3 }, { kind: 'buff', strength: 2, w: 1 }, { kind: 'attack', dmg: 3, hits: 2, w: 2 }]),
  E('bramble-hound', 'Bramble Hound', [34, 42], 'normal', 95, 'A dog-shaped tangle of thorns that remembers being pruned.', [
    { kind: 'attack', dmg: 9, w: 3 }, { kind: 'charge', w: 1 }, { kind: 'attack', dmg: 16, charged: true, w: 0 }, { kind: 'defend', block: 8, w: 1 }]),
  E('rust-mantis', 'Rust Mantis', [28, 36], 'normal', 22, 'Its scythe arms sing a thin, corroded note.', [
    { kind: 'attack', dmg: 4, hits: 2, w: 3 }, { kind: 'debuff', weak: 1, dmg: 5, w: 2 }, { kind: 'attack', dmg: 11, w: 2 }]),
  E('pane-snail', 'Pane Snail', [40, 50], 'normal', 190, 'Carries a window on its back and all the weather with it.', [
    { kind: 'defend', block: 12, w: 2 }, { kind: 'attack', dmg: 8, w: 3 }, { kind: 'buff', strength: 2, block: 6, w: 1 }]),
  E('sporecap', 'Sporecap', [26, 34], 'normal', 275, 'It sneezes in colours that have no business existing.', [
    { kind: 'debuff', vuln: 1, w: 2 }, { kind: 'attack', dmg: 7, w: 3 }, { kind: 'debuff', weak: 1, vuln: 1, w: 1 }]),
  E('irrigation-golem', 'Irrigation Golem', [44, 54], 'normal', 200, 'A walking sprinkler system with a grudge and a schedule.', [
    { kind: 'buff', strength: 3, w: 2 }, { kind: 'attack', dmg: 10, w: 3 }, { kind: 'defend', block: 10, w: 1 }]),
  E('netting-wraith', 'Netting Wraith', [30, 38], 'normal', 250, 'Bird-netting, given malice and a whisper.', [
    { kind: 'debuff', weak: 2, w: 2 }, { kind: 'attack', dmg: 6, hits: 2, w: 2 }, { kind: 'attack', dmg: 13, w: 2 }]),
  E('copper-slug', 'Copper Slug', [24, 30], 'normal', 32, 'It eats coins, hinges, and occasionally entire gates.', [
    { kind: 'attack', dmg: 6, steal: 12, w: 3 }, { kind: 'defend', block: 9, w: 2 }, { kind: 'attack', dmg: 10, w: 1 }]),
  E('seedvault-beetle', 'Seedvault Beetle', [48, 58], 'normal', 60, 'Its shell is a locked drawer of next spring.', [
    { kind: 'defend', block: 14, w: 2 }, { kind: 'charge', w: 1 }, { kind: 'attack', dmg: 18, charged: true, w: 0 }, { kind: 'attack', dmg: 9, w: 2 }]),
  E('hornet-herald', 'Hornet Herald', [32, 40], 'normal', 48, 'Announces itself, then announces its friends.', [
    { kind: 'summon', summon: 'aphid', w: 2 }, { kind: 'attack', dmg: 8, w: 3 }, { kind: 'buff', strength: 2, w: 1 }]),
  E('orchard-bailiff', 'Orchard Bailiff', [70, 80], 'elite', 355, 'It serves eviction notices with a very large pair of shears.', [
    { kind: 'attack', dmg: 12, w: 3 }, { kind: 'debuff', weak: 1, vuln: 1, w: 2 }, { kind: 'attack', dmg: 7, hits: 2, w: 2 }, { kind: 'buff', strength: 3, w: 1 }]),
  E('pruning-engine', 'The Pruning Engine', [84, 94], 'elite', 210, 'Built to trim hedges. Now it trims everything, on a timetable.', [
    { kind: 'charge', w: 2 }, { kind: 'attack', dmg: 24, charged: true, w: 0 }, { kind: 'attack', dmg: 5, hits: 3, w: 3 }, { kind: 'defend', block: 16, w: 1 }]),
  E('glass-warden', 'The Glass Warden', [150, 162], 'boss', 175, 'The Heart Tree grew a guardian out of its own broken panes.', [
    { kind: 'attack', dmg: 13, w: 3 }, { kind: 'defend', block: 18, w: 2 }, { kind: 'debuff', weak: 1, vuln: 1, w: 2 },
    { kind: 'summon', summon: 'aphid', w: 1 }, { kind: 'attack', dmg: 8, hits: 2, w: 2 }]),
];
export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map(e => [e.id, e]));
export const NORMAL_IDS = ENEMIES.filter(e => e.tier === 'normal').map(e => e.id);
export const ELITE_IDS = ENEMIES.filter(e => e.tier === 'elite').map(e => e.id);

// Encounter composition by floor: early singles, later pairs/triples.
export function rollEncounter(rng, floor, kind) {
  if (kind === 'boss') return ['glass-warden'];
  if (kind === 'elite') return [rng.pick(ELITE_IDS)];
  const early = ['aphid', 'bramble-hound', 'rust-mantis', 'sporecap', 'copper-slug'];
  const mid = NORMAL_IDS.filter(id => id !== 'hornet-herald');
  const late = NORMAL_IDS;
  if (floor <= 1) return [rng.pick(early)];
  if (floor <= 4) return rng.chance(0.55) ? [rng.pick(mid)] : rng.shuffle(mid).slice(0, 2);
  if (floor <= 9) return rng.chance(0.65) ? rng.shuffle(late).slice(0, 2) : [rng.pick(late)];
  return rng.chance(0.3) ? rng.shuffle(late).slice(0, 3) : rng.shuffle(late).slice(0, 2);
}
