// Screenshot staging: builds REAL game states through the game's own run/combat code,
// so ?shot=cover|map|reward|boss renders exactly what a player would see mid-run.
import { createRun, gainRelic } from './run.js';
import { createCombat, startPlayerTurn } from './combat.js';
import { makeCard } from './cards.js';
import { RELIC_BY_ID } from './relics.js';
import { Rng } from './random.js';

function baseRun(app, seed) {
  app.rng = new Rng(`shot-${seed}`);
  app.run = createRun(seed, 'keeper', app.rng);
  app.run.gold = 137;
  app.run.stats.battlesWon = 6;
  app.run.stats.cardsCollected = 5;
  for (const id of ['thorn-charm', 'glass-prism', 'dew-vial', 'pollen-pouch']) gainRelic(app.run, app.rng, id);
  app.run.potions = ['sun-tonic', 'thorn-draught'];
  for (const id of ['thornlash', 'photosynthesis', 'pollen-burst', 'thornwall', 'sunlance', 'mistveil'])
    app.run.deck.push(makeCard(id));
  return app.run;
}

function stageCombat(app, enemyIds, handIds, tweak) {
  const run = app.run;
  app.combat = createCombat(run, enemyIds, app.rng, run.floor >= 14 ? 'boss' : 'battle');
  startPlayerTurn(app.combat, run, app.rng);
  const c = app.combat;
  c.hand = handIds.map(id => makeCard(id.replace('+', ''), id.endsWith('+')));
  c.drawPile = ['prune', 'bark-brace', 'graft', 'prune', 'mistveil', 'bark-brace', 'prune', 'sap-trap', 'bark-brace'].map(id => makeCard(id));
  c.discardPile = ['prune', 'bark-brace', 'prune', 'graft', 'bark-brace', 'prune'].map(id => makeCard(id));
  c.exhaustPile = [makeCard('glass-shard')];
  c.energy = 3;
  tweak(c, run);
  app.screen = 'combat';
}

export function stageShot(app, kind, seed) {
  const run = baseRun(app, seed);
  app.selected = null; app.overlay = null; app.busy = false; app.floaters = [];
  if (kind === 'cover') {
    run.floor = 5; run.hp = 54;
    stageCombat(app, ['bramble-hound', 'rust-mantis'],
      ['thornlash', 'thornwall', 'pollen-burst', 'photosynthesis', 'sunlance'], (c) => {
        c.turn = 3; c.player.hp = 54; c.player.block = 8; c.player.vigour = 1;
        c.enemies[0].hp = 27; c.enemies[0].blight = 3;
        c.enemies[0].intent = { kind: 'attack', dmg: 9, hits: 1, block: 0, strength: 0, weak: 0, vuln: 0, steal: 0, summon: null };
        c.enemies[1].hp = 31; c.enemies[1].vuln = 1;
        c.enemies[1].intent = { kind: 'attack', dmg: 4, hits: 2, block: 0, strength: 0, weak: 0, vuln: 0, steal: 0, summon: null };
      });
    app.logLine = 'The Bramble Hound is Blighted — it will take 3 damage at end of turn.';
  } else if (kind === 'map') {
    run.hp = 61;
    // Walk a real path six floors deep so taken/open routes render truthfully.
    let node = run.map.floors[0][1];
    for (let f = 0; f < 6; f++) {
      run.visited.push(node.id); run.nodeId = node.id; run.floor = node.floor;
      const options = node.next.map(id => run.map.byId[id]);
      node = options.find(n => n.col !== node.col) || options[0];
    }
    app.screen = 'map';
  } else if (kind === 'reward') {
    run.floor = 8; run.hp = 48;
    app.reward = {
      gold: 42,
      cards: [makeCard('blight-bloom'), makeCard('sun-engine'), makeCard('mistveil')],
      relic: RELIC_BY_ID['blight-lantern'],
      potion: { id: 'energy-sap', name: 'Energy Sap', icon: 'flask', hue: 140, text: 'Gain 2 Energy and draw 1 card.' },
    };
    app.screen = 'reward';
  } else if (kind === 'boss') {
    run.floor = 14; run.hp = 43;
    gainRelic(run, app.rng, 'sun-dial');
    stageCombat(app, ['glass-warden'],
      ['rootcrush', 'glass-storm', 'mirror-pane+', 'compost', 'harvest'], (c) => {
        c.turn = 6; c.player.hp = 43; c.player.block = 12; c.player.vigour = 2;
        const w = c.enemies[0];
        w.phase = 2; w.hp = 72; w.maxHp = 156; w.block = 15; w.blight = 5; w.strength = 3;
        w.intent = { kind: 'attack', dmg: 16, hits: 1, block: 0, strength: 0, weak: 0, vuln: 0, steal: 0, summon: null };
      });
    app.banner = 'The Warden is ENRAGED!';
    app.logLine = 'Below half health, the Glass Warden hits harder.';
  } else {
    app.screen = 'title';
  }
}
