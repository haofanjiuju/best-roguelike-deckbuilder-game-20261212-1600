// The Glass Orchard — boot + run state machine. Rendering lives in render.js,
// rules in combat.js / run.js, input in input.js.
import { Rng } from './random.js';
import { DIFFICULTIES, STAGE_W, STAGE_H } from './config.js';
import { cardDef, cardCost } from './cards.js';
import { rollEncounter } from './enemies.js';
import { createCombat, startPlayerTurn, playCard, endTurn, usePotion, living } from './combat.js';
import { createRun, battleRewards, applyBattleEnd, makeShop, gainRelic, EVENTS, scoreRun } from './run.js';
import { POTION_BY_ID } from './relics.js';
import { renderApp } from './render.js';
import { bindInput } from './input.js';
import { sfx, setMuted } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const stage = document.getElementById('stage');

function fitStage() {
  const s = Math.min(innerWidth / STAGE_W, innerHeight / STAGE_H);
  stage.style.transform = `scale(${s})`;
}
addEventListener('resize', fitStage); fitStage();

function loadBest() { try { return Number(localStorage.getItem('glass-orchard-best')) || 0; } catch { return 0; } }
function saveBest(v) { try { localStorage.setItem('glass-orchard-best', String(v)); } catch { /* private mode */ } }

const app = {
  screen: 'title', difficulties: DIFFICULTIES, difficulty: 'keeper',
  seed: params.get('seed') || String(Math.floor(Math.random() * 90000) + 10000),
  run: null, combat: null, rng: null, selected: null, overlay: null, overlayPile: [], overlayTitle: '',
  reward: null, shop: null, shopMode: null, restMode: null, event: null, eventResult: null, treasure: null,
  floaters: [], shaking: new Set(), lunging: new Set(), banner: '', logLine: '', busy: false,
  muted: false, best: loadBest(), finalScore: 0,
  availableNodes() {
    if (!this.run) return [];
    if (!this.run.nodeId) return this.run.map.floors[0].map(n => n.id);
    return this.run.map.byId[this.run.nodeId].next;
  },
};

function render() { stage.innerHTML = renderApp(app); }

function addFloater(anchor, text, cls = '') {
  app.floaters.push({ anchor, text, cls });
  setTimeout(() => { app.floaters = app.floaters.filter(f => f.text !== text || f.anchor !== anchor); render(); }, 1250);
}

// Turn combat events into floaters, shakes, sounds and a one-line log.
function showEvents(events) {
  for (const ev of events) {
    switch (ev.type) {
      case 'damage':
        addFloater(ev.target, ev.amount > 0 ? `-${ev.amount}` : 'Blocked', ev.blight ? 'blight' : 'hurt');
        app.shaking.add(ev.target); sfx.hit(); break;
      case 'playerDamage':
        addFloater('player', ev.amount > 0 ? `-${ev.amount}` : 'Blocked', 'hurt');
        app.shaking.add('player'); if (ev.amount > 0) sfx.hurt(); else sfx.block(); break;
      case 'block':
        addFloater(ev.who === 'player' ? 'player' : ev.who, `+${ev.amount} Block`, 'block'); sfx.block(); break;
      case 'heal': addFloater('player', `+${ev.amount} HP`, 'heal'); sfx.heal(); break;
      case 'blight': addFloater(ev.target, `Blight +${ev.amount}`, 'blight'); sfx.blight(); break;
      case 'debuff': addFloater(ev.target, ev.label, 'info'); break;
      case 'playerDebuff': addFloater('player', ev.label, 'info'); app.logLine = `You are afflicted: ${ev.label}.`; break;
      case 'buff': addFloater(ev.target || 'player', ev.label, 'info'); break;
      case 'energy': addFloater('player', `+${ev.amount} Energy`, 'info'); break;
      case 'gold': addFloater('player', `+${ev.amount} gold`, 'info'); sfx.coin(); break;
      case 'steal': if (ev.amount) { addFloater('player', `-${ev.amount} gold`, 'hurt'); app.logLine = `The slug ate ${ev.amount} of your gold.`; } break;
      case 'enemyAct': app.lunging.add(ev.target); break;
      case 'enemyDeath': app.logLine = `${ev.name} is pruned.`; sfx.death(); break;
      case 'summon': app.logLine = `${ev.name} joins the fight!`; break;
      case 'bossPhase': app.banner = 'The Warden is ENRAGED!'; setTimeout(() => { app.banner = ''; render(); }, 1900); break;
      case 'playCard': sfx.play(); break;
      case 'draw': sfx.draw(); break;
      case 'power': app.logLine = `${ev.name} takes root.`; break;
      case 'reshuffle': app.logLine = 'Discard pile shuffled into the draw pile.'; break;
    }
  }
  setTimeout(() => { app.shaking.clear(); app.lunging.clear(); render(); }, 520);
}

function startRun() {
  app.rng = new Rng(`orchard-${app.seed}-${app.difficulty}`);
  app.run = createRun(app.seed, app.difficulty, app.rng);
  app.combat = null; app.selected = null; app.overlay = null; app.banner = ''; app.logLine = '';
  app.screen = 'map';
  sfx.click(); render();
}

function enterNode(nodeId) {
  const run = app.run, node = run.map.byId[nodeId];
  run.nodeId = nodeId; run.floor = node.floor; run.visited.push(nodeId);
  app.selected = null; app.logLine = '';
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    const ids = rollEncounter(app.rng, node.floor, node.type);
    app.combat = createCombat(run, ids, app.rng, node.type);
    showEvents(startPlayerTurn(app.combat, run, app.rng));
    app.screen = 'combat';
  } else if (node.type === 'shop') {
    app.shop = makeShop(run, app.rng); app.shopMode = null; app.screen = 'shop';
  } else if (node.type === 'rest') {
    app.restMode = null; app.screen = 'rest';
  } else if (node.type === 'event') {
    app.event = app.rng.pick(EVENTS); app.eventResult = null; app.screen = 'event';
  } else if (node.type === 'treasure') {
    const gold = app.rng.int(25, 45);
    run.gold += gold; run.stats.goldEarned += gold;
    app.treasure = { gold, relic: gainRelic(run, app.rng) };
    app.screen = 'treasure'; sfx.coin();
  }
  render();
}

function finishCombat() {
  const c = app.combat, run = app.run;
  applyBattleEnd(run, c, c.kind);
  app.selected = null;
  if (!c.won) { endRun(false); return; }
  sfx.victory();
  if (c.kind === 'boss') { endRun(true); return; }
  app.reward = battleRewards(run, app.rng, c.kind);
  run.gold += app.reward.gold; run.stats.goldEarned += app.reward.gold;
  if (app.reward.relic) gainRelic(run, app.rng, app.reward.relic.id);
  if (app.reward.potion) {
    const slot = run.potions.indexOf(null);
    if (slot >= 0) run.potions[slot] = app.reward.potion.id; else app.reward.potion = null;
  }
  app.screen = 'reward';
  render();
}

function endRun(won) {
  const run = app.run;
  run.over = true; run.won = won;
  app.finalScore = scoreRun(run, won);
  if (app.finalScore > app.best) { app.best = app.finalScore; saveBest(app.best); }
  app.screen = won ? 'victory' : 'defeat';
  if (won) sfx.victory(); else sfx.defeat();
  render();
}

function afterCombatCheck() {
  if (app.combat && app.combat.over) {
    app.busy = true; render();
    setTimeout(() => { app.busy = false; finishCombat(); }, 950);
    return true;
  }
  return false;
}

function tryPlayCard(handIdx, targetIdx) {
  const c = app.combat;
  if (!c || app.busy || c.over) return;
  const inst = c.hand[handIdx]; if (!inst) return;
  if (cardCost(inst) > c.energy) { app.logLine = 'Not enough Energy.'; render(); return; }
  const def = cardDef(inst);
  if (def.target === 'enemy' && targetIdx === undefined) {
    app.selected = app.selected === handIdx ? null : handIdx;
    sfx.click(); render(); return;
  }
  const events = playCard(c, app.run, app.rng, handIdx, targetIdx);
  app.selected = null;
  showEvents(events);
  if (!afterCombatCheck()) render();
}

const actions = {
  'start': () => { app.seed = params.get('seed') || String(Math.floor(Math.random() * 90000) + 10000); startRun(); },
  'to-title': () => { app.screen = 'title'; render(); },
  'difficulty': arg => { app.difficulty = arg; sfx.click(); render(); },
  'help': () => { app.overlay = 'help'; render(); },
  'close-overlay': () => { app.overlay = null; render(); },
  'mute': () => { app.muted = !app.muted; setMuted(app.muted); render(); },
  'view-deck': () => {
    if (!app.run) return;
    app.overlay = 'pile'; app.overlayTitle = 'Your Deck';
    app.overlayPile = app.run.deck.slice().sort((a, b) => cardDef(a).name.localeCompare(cardDef(b).name));
    render();
  },
  'view-pile': arg => {
    const c = app.combat; if (!c) return;
    app.overlay = 'pile';
    app.overlayTitle = { draw: 'Draw Pile', discard: 'Discard Pile', exhaust: 'Exhaust Pile' }[arg];
    app.overlayPile = (arg === 'draw' ? c.drawPile : arg === 'discard' ? c.discardPile : c.exhaustPile).slice();
    render();
  },
  'map-node': arg => { sfx.click(); enterNode(arg); },
  'card': arg => tryPlayCard(Number(arg)),
  'enemy': arg => {
    if (app.selected === null) return;
    tryPlayCard(app.selected, Number(arg));
  },
  'key-card': idx => {
    if (app.screen !== 'combat' || !app.combat || !app.combat.hand[idx]) return;
    const inst = app.combat.hand[idx];
    if (cardDef(inst).target === 'enemy') { app.selected = idx; render(); }
    else app.selected = idx, render();
  },
  'key-enter': () => {
    if (app.screen !== 'combat' || app.selected === null) return;
    const inst = app.combat.hand[app.selected]; if (!inst) return;
    if (cardDef(inst).target === 'enemy') {
      const first = app.combat.enemies.findIndex(e => !e.dead);
      if (first >= 0) tryPlayCard(app.selected, first);
    } else tryPlayCard(app.selected);
  },
  'key-escape': () => {
    if (app.overlay) { app.overlay = null; render(); }
    else if (app.selected !== null) { app.selected = null; render(); }
  },
  'end-turn': () => {
    if (app.screen !== 'combat' || !app.combat || app.busy || app.combat.over || app.overlay) return;
    app.selected = null; app.busy = true; sfx.turn(); render();
    setTimeout(() => {
      const events = endTurn(app.combat, app.run, app.rng);
      showEvents(events);
      app.busy = false;
      if (!afterCombatCheck()) render();
    }, 260);
  },
  'potion': arg => {
    const run = app.run, pid = run.potions[Number(arg)];
    if (!pid) return;
    const potion = POTION_BY_ID[pid];
    if (app.screen === 'combat' && app.combat && !app.combat.over) {
      run.potions[Number(arg)] = null;
      showEvents(usePotion(app.combat, run, app.rng, potion.fx));
      if (!afterCombatCheck()) render();
    } else if (potion.fx.heal) {
      run.potions[Number(arg)] = null;
      run.hp = Math.min(run.maxHp, run.hp + potion.fx.heal);
      sfx.heal(); render();
    }
  },
  'reward-card': arg => {
    const inst = app.reward.cards[Number(arg)];
    app.run.deck.push(inst); app.run.stats.cardsCollected++;
    app.reward = null; app.screen = 'map'; sfx.click(); render();
  },
  'reward-skip': () => { app.reward = null; app.screen = 'map'; render(); },
  'leave-room': () => { app.screen = 'map'; app.eventResult = null; render(); },
  'shop-card': arg => {
    const entry = app.shop.cards[Number(arg)];
    if (entry.sold || app.run.gold < entry.price) return;
    app.run.gold -= entry.price; entry.sold = true;
    app.run.deck.push(entry.inst); app.run.stats.cardsCollected++;
    sfx.coin(); render();
  },
  'shop-relic': () => {
    const s = app.shop;
    if (!s.relic || s.relic.sold || app.run.gold < s.relic.price) return;
    app.run.gold -= s.relic.price; s.relic.sold = true;
    gainRelic(app.run, app.rng, s.relic.relic.id);
    sfx.coin(); render();
  },
  'shop-potion': () => {
    const s = app.shop, slot = app.run.potions.indexOf(null);
    if (s.potion.sold || app.run.gold < s.potion.price || slot < 0) return;
    app.run.gold -= s.potion.price; s.potion.sold = true;
    app.run.potions[slot] = s.potion.potion.id;
    sfx.coin(); render();
  },
  'shop-remove': () => { app.shopMode = 'remove'; render(); },
  'shop-remove-card': arg => {
    if (app.run.gold < app.shop.removePrice) return;
    app.run.gold -= app.shop.removePrice;
    app.run.removeCost += 25;
    app.shop.removePrice = Math.round(app.run.removeCost * (1 - (app.run.relicFx.shopDiscount || 0)));
    app.run.deck.splice(Number(arg), 1);
    app.shopMode = null; sfx.coin(); render();
  },
  'rest-heal': () => {
    app.run.hp = Math.min(app.run.maxHp, app.run.hp + Math.round(app.run.maxHp * 0.3));
    sfx.heal(); app.screen = 'map'; render();
  },
  'rest-smith': () => { app.restMode = 'upgrade'; render(); },
  'rest-upgrade': arg => {
    app.run.deck[Number(arg)].upgraded = true;
    app.restMode = null; sfx.heal(); app.screen = 'map'; render();
  },
  'rest-back': () => { app.restMode = null; app.shopMode = null; render(); },
  'event-choice': arg => {
    const choice = app.event.choices[Number(arg)];
    app.eventResult = choice.apply(app.run, app.rng);
    if (app.run.hp <= 0) { endRun(false); return; }
    sfx.click(); render();
  },
};

bindInput(stage, (action, arg) => { if (actions[action]) actions[action](arg); });

const shot = params.get('shot');
if (shot) {
  document.body.classList.add('still');
  stageShot(app, shot, params.get('seed') || '7');
}
render();
