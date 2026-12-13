// Pure combat logic: no DOM here, so tests and the balance bot can drive it directly.
// Every mutating call returns a list of events the renderer turns into animation/sound.
import { ENEMY_BY_ID } from './enemies.js';
import { cardCost, cardFx, cardDef } from './cards.js';
import { ENERGY_PER_TURN, HAND_SIZE } from './config.js';

export function makeEnemy(id, rng, floor, diff) {
  const def = ENEMY_BY_ID[id];
  const scale = 1 + floor * 0.03;
  const hp = Math.round(rng.int(def.hp[0], def.hp[1]) * scale * diff.hpMul);
  return {
    id, name: def.name, tier: def.tier, hue: def.hue, blurb: def.blurb,
    hp, maxHp: hp, block: 0, blight: 0, weak: 0, vuln: 0, strength: 0,
    intent: null, charged: false, phase: 1, dead: false, uid: Math.floor(rng.next() * 1e9),
  };
}

export function rollIntent(enemy, rng, diff) {
  const def = ENEMY_BY_ID[enemy.id];
  let move;
  if (enemy.charged) {
    move = def.moves.find(m => m.charged) || { kind: 'attack', dmg: 16 };
    enemy.charged = false;
  } else {
    const pool = def.moves.filter(m => (m.w || 0) > 0);
    move = rng.weighted(pool.map(m => [m, m.w]));
    if (move.kind === 'charge') enemy.charged = true;
  }
  const dmgMul = diff.dmgMul * (enemy.phase === 2 ? 1.25 : 1);
  enemy.intent = {
    kind: move.kind,
    dmg: move.dmg ? Math.max(1, Math.round(move.dmg * dmgMul)) + (move.kind === 'attack' ? enemy.strength : 0) : 0,
    hits: move.hits || 1,
    block: move.block || 0,
    strength: move.strength || 0,
    weak: move.weak || 0, vuln: move.vuln || 0,
    steal: move.steal || 0,
    summon: move.summon || null,
  };
  return enemy.intent;
}

export function intentLabel(intent) {
  if (!intent) return '';
  switch (intent.kind) {
    case 'attack': return intent.hits > 1 ? `Attack ${intent.dmg}×${intent.hits}` : `Attack ${intent.dmg}`;
    case 'defend': return `Defend ${intent.block}`;
    case 'buff': return intent.block ? `Buff +${intent.strength} · Block ${intent.block}` : `Buff +${intent.strength} Str`;
    case 'debuff': return intent.dmg ? `Attack ${intent.dmg} · Weak` : 'Debuff';
    case 'summon': return 'Summon help';
    case 'charge': return 'Charging…';
    default: return intent.kind;
  }
}

export function createCombat(run, enemyIds, rng, kind) {
  const diff = run.diff;
  const relicFx = run.relicFx;
  const c = {
    kind, floor: run.floor, turn: 0, over: false, won: false,
    player: {
      hp: run.hp, maxHp: run.maxHp, block: relicFx.startBlock || 0,
      vigour: relicFx.startVigour || 0, weak: 0, vuln: 0, thorns: relicFx.thorns || 0,
    },
    energy: 0, maxEnergy: ENERGY_PER_TURN,
    drawPile: rng.shuffle(run.deck), hand: [], discardPile: [], exhaustPile: [],
    enemies: enemyIds.map(id => makeEnemy(id, rng, run.floor, diff)),
    powers: { blockPerTurn: 0, healPerTurn: 0, energyPerTurn: 0, drawPerTurn: 0, blightPerTurn: 0, thorns: 0 },
    cardsPlayedThisTurn: 0, goldGained: 0, goldStolen: 0, damageDealt: 0, log: [],
  };
  for (const e of c.enemies) {
    if (relicFx.startVuln) e.vuln += relicFx.startVuln;
    if (relicFx.startBlight) e.blight += relicFx.startBlight;
    rollIntent(e, rng, diff);
  }
  return c;
}

export function drawCards(c, rng, n, events = []) {
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discardPile.length) break;
      c.drawPile = rng.shuffle(c.discardPile); c.discardPile = [];
      events.push({ type: 'reshuffle' });
    }
    if (c.hand.length >= 10) break;
    c.hand.push(c.drawPile.pop());
    events.push({ type: 'draw' });
  }
  return events;
}

export function startPlayerTurn(c, run, rng) {
  const events = [];
  c.turn++;
  const p = c.player;
  if (c.turn > 1) {
    p.block = run.relicFx.retainHalfBlock ? Math.floor(p.block / 2) : 0;
    if (p.weak > 0) p.weak--;
    if (p.vuln > 0) p.vuln--;
  }
  c.energy = c.maxEnergy + c.powers.energyPerTurn
    + (c.turn === 1 ? (run.relicFx.firstTurnEnergy || 0) : 0)
    + (run.relicFx.energyEvery3 && c.turn % 3 === 0 ? run.relicFx.energyEvery3 : 0);
  c.cardsPlayedThisTurn = 0;
  if (c.powers.blockPerTurn) { p.block += c.powers.blockPerTurn; events.push({ type: 'block', who: 'player', amount: c.powers.blockPerTurn }); }
  if (c.powers.healPerTurn) { healPlayer(c, c.powers.healPerTurn, events); }
  if (c.powers.blightPerTurn) for (const e of living(c)) { e.blight += c.powers.blightPerTurn; events.push({ type: 'blight', target: e.uid, amount: c.powers.blightPerTurn }); }
  const drawN = HAND_SIZE + c.powers.drawPerTurn + (c.turn === 1 ? (run.relicFx.firstTurnDraw || 0) : 0);
  drawCards(c, rng, drawN, events);
  events.push({ type: 'turnStart', turn: c.turn });
  return events;
}

export function living(c) { return c.enemies.filter(e => !e.dead); }

function healPlayer(c, n, events) {
  const before = c.player.hp;
  c.player.hp = Math.min(c.player.maxHp, c.player.hp + n);
  if (c.player.hp > before) events.push({ type: 'heal', amount: c.player.hp - before });
}

// Damage to an enemy; returns HP actually lost. Applies Vulnerable.
export function damageEnemy(c, enemy, base, events, opts = {}) {
  if (enemy.dead) return 0;
  let amount = base;
  if (!opts.raw && enemy.vuln > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const lost = amount - blocked;
  enemy.hp -= lost;
  c.damageDealt += lost;
  events.push({ type: 'damage', target: enemy.uid, amount: lost, blocked, blight: !!opts.blight });
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true; enemy.hp = 0;
    events.push({ type: 'enemyDeath', target: enemy.uid, name: enemy.name });
  } else if (enemy.id === 'glass-warden' && enemy.phase === 1 && enemy.hp <= enemy.maxHp / 2) {
    enemy.phase = 2; enemy.strength += 3; enemy.block += 15;
    events.push({ type: 'bossPhase', target: enemy.uid });
  }
  checkEnd(c, events);
  return lost;
}

export function damagePlayer(c, base, events, source) {
  const p = c.player;
  let amount = base;
  if (p.vuln > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(p.block, amount);
  p.block -= blocked;
  const lost = amount - blocked;
  p.hp -= lost;
  events.push({ type: 'playerDamage', amount: lost, blocked, source: source ? source.uid : null });
  if (source && !source.dead && (p.thorns + c.powers.thorns) > 0 && lost >= 0) {
    damageEnemy(c, source, p.thorns + c.powers.thorns, events, { raw: true });
  }
  checkEnd(c, events);
  return lost;
}

function checkEnd(c, events) {
  if (c.over) return;
  if (c.player.hp <= 0) { c.over = true; c.won = false; events.push({ type: 'defeat' }); }
  else if (living(c).length === 0) { c.over = true; c.won = true; events.push({ type: 'victory' }); }
}

export function canPlay(c, handIdx) {
  const inst = c.hand[handIdx];
  return !!inst && !c.over && cardCost(inst) <= c.energy;
}

// Play hand[handIdx]; targetIdx indexes c.enemies (for targeted cards).
export function playCard(c, run, rng, handIdx, targetIdx) {
  const events = [];
  const inst = c.hand[handIdx];
  if (!inst || !canPlay(c, handIdx)) return events;
  const def = cardDef(inst), fx = cardFx(inst);
  const target = def.target === 'enemy' ? c.enemies[targetIdx] : null;
  if (def.target === 'enemy' && (!target || target.dead)) return events;
  c.energy -= cardCost(inst);
  c.hand.splice(handIdx, 1);
  events.push({ type: 'playCard', card: inst, name: def.name });
  const p = c.player;
  const hits = fx.hits || 1;
  const singleHit = (enemy, base) => {
    let dmg = base + p.vigour;
    if (fx.dmgPerCard) dmg += fx.dmgPerCard * c.cardsPlayedThisTurn;
    if (fx.dmgPerBlight) dmg += fx.dmgPerBlight * enemy.blight;
    if (fx.bonusBlighted && enemy.blight > 0) dmg += fx.bonusBlighted;
    if (p.weak > 0) dmg = Math.floor(dmg * 0.75);
    damageEnemy(c, enemy, Math.max(0, dmg), events);
  };
  if (fx.dmg && target) for (let h = 0; h < hits && !target.dead; h++) singleHit(target, fx.dmg);
  if (fx.allDmg) for (let h = 0; h < hits; h++) for (const e of living(c)) {
    let dmg = fx.allDmg + p.vigour;
    if (p.weak > 0) dmg = Math.floor(dmg * 0.75);
    damageEnemy(c, e, Math.max(0, dmg), events);
  }
  if (target && !target.dead) {
    if (fx.blight) { target.blight += fx.blight; events.push({ type: 'blight', target: target.uid, amount: fx.blight }); }
    if (fx.weak) { target.weak += fx.weak; events.push({ type: 'debuff', target: target.uid, label: `Weak ${fx.weak}` }); }
    if (fx.vuln) { target.vuln += fx.vuln; events.push({ type: 'debuff', target: target.uid, label: `Vuln ${fx.vuln}` }); }
  }
  if (fx.allBlight) for (const e of living(c)) e.blight += fx.allBlight;
  if (fx.allWeak) for (const e of living(c)) { e.weak += fx.allWeak; events.push({ type: 'debuff', target: e.uid, label: `Weak ${fx.allWeak}` }); }
  if (fx.allVuln) for (const e of living(c)) { e.vuln += fx.allVuln; events.push({ type: 'debuff', target: e.uid, label: `Vuln ${fx.allVuln}` }); }
  if (fx.block) { p.block += fx.block; events.push({ type: 'block', who: 'player', amount: fx.block }); }
  if (fx.blockPerEnemy) { const b = fx.blockPerEnemy * living(c).length; p.block += b; events.push({ type: 'block', who: 'player', amount: b }); }
  if (fx.heal) healPlayer(c, fx.heal, events);
  if (fx.vigour) { p.vigour += fx.vigour; events.push({ type: 'buff', label: `+${fx.vigour} Vigour` }); }
  if (fx.energy) { c.energy += fx.energy; events.push({ type: 'energy', amount: fx.energy }); }
  if (fx.gold) { c.goldGained += fx.gold; events.push({ type: 'gold', amount: fx.gold }); }
  if (fx.power) {
    for (const [k, v] of Object.entries(fx.power)) c.powers[k] = (c.powers[k] || 0) + v;
    events.push({ type: 'power', name: def.name });
  }
  if (fx.draw) drawCards(c, rng, fx.draw, events);
  c.cardsPlayedThisTurn++;
  if (def.type === 'power' || fx.exhaust) c.exhaustPile.push(inst);
  else c.discardPile.push(inst);
  checkEnd(c, events);
  return events;
}

export function usePotion(c, run, rng, potionFx) {
  const events = [{ type: 'potion' }];
  if (potionFx.heal) healPlayer(c, potionFx.heal, events);
  if (potionFx.block) { c.player.block += potionFx.block; events.push({ type: 'block', who: 'player', amount: potionFx.block }); }
  if (potionFx.energy) c.energy += potionFx.energy;
  if (potionFx.draw) drawCards(c, rng, potionFx.draw, events);
  if (potionFx.allDmg) for (const e of living(c)) damageEnemy(c, e, potionFx.allDmg, events);
  checkEnd(c, events);
  return events;
}

// End the player turn: discard hand (except Retain), blight ticks, enemies act, new turn.
export function endTurn(c, run, rng) {
  const events = [];
  const kept = [];
  for (const inst of c.hand) (cardFx(inst).retain ? kept : c.discardPile).push(inst);
  c.hand = kept;
  events.push({ type: 'endTurn' });
  // Blight ticks at the start of the enemy phase, then decays by 1.
  for (const e of living(c)) {
    if (e.blight > 0) { damageEnemy(c, e, e.blight, events, { raw: true, blight: true }); e.blight = Math.max(0, e.blight - 1); }
    if (c.over) return events;
  }
  for (const e of c.enemies) {
    if (e.dead || c.over) continue;
    e.block = 0;
    const it = e.intent;
    events.push({ type: 'enemyAct', target: e.uid, kind: it.kind });
    if (it.kind === 'attack' || (it.kind === 'debuff' && it.dmg)) {
      for (let h = 0; h < it.hits; h++) {
        let dmg = it.dmg;
        if (e.weak > 0) dmg = Math.floor(dmg * 0.75);
        damagePlayer(c, dmg, events, e);
        if (c.over) break;
      }
      if (it.steal) { const s = Math.min(it.steal, run.gold); run.gold -= s; c.goldStolen += s; events.push({ type: 'steal', amount: s }); }
    }
    if (it.block) { e.block += it.block; events.push({ type: 'block', who: e.uid, amount: it.block }); }
    if (it.strength) { e.strength += it.strength; events.push({ type: 'buff', label: `${e.name} +${it.strength} Str`, target: e.uid }); }
    if (it.weak) { c.player.weak += it.weak; events.push({ type: 'playerDebuff', label: `Weak ${it.weak}` }); }
    if (it.vuln) { c.player.vuln += it.vuln; events.push({ type: 'playerDebuff', label: `Vuln ${it.vuln}` }); }
    if (it.summon && living(c).length < 3) {
      const add = makeEnemy(it.summon, rng, c.floor, run.diff);
      add.hp = Math.round(add.hp * 0.7); add.maxHp = add.hp;
      rollIntent(add, rng, run.diff);
      c.enemies.push(add);
      events.push({ type: 'summon', target: add.uid, name: add.name });
    }
    if (e.weak > 0) e.weak--;
    if (e.vuln > 0) e.vuln--;
    if (!e.dead) rollIntent(e, rng, run.diff);
  }
  if (!c.over) events.push(...startPlayerTurn(c, run, rng));
  return events;
}
