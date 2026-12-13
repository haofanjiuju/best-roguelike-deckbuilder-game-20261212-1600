// DOM rendering for every screen. Pure string building; main.js owns state + input.
import { icon, enemyArt, keeperArt, glasshouseBackdrop } from './art.js';
import { cardDef, cardCost, cardText, cardName } from './cards.js';
import { intentLabel } from './combat.js';
import { RELIC_BY_ID, POTION_BY_ID } from './relics.js';
import { NODE_META, FLOORS } from './config.js';

export const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

export function cardHtml(inst, opts = {}) {
  const d = cardDef(inst);
  const cls = ['card', `rarity-${d.rarity}`, `type-${d.type}`,
    opts.selected ? 'selected' : '', opts.disabled ? 'unaffordable' : '',
    opts.small ? 'small' : '', opts.big ? 'big' : ''].join(' ');
  const style = `--hue:${d.hue};${opts.style || ''}`;
  const attrs = opts.action ? `data-action="${opts.action}" data-arg="${opts.arg ?? ''}"` : '';
  return `<div class="${cls}" style="${style}" ${attrs} title="${esc(cardName(inst))}">
    <div class="card-cost">${cardCost(inst)}</div>
    <div class="card-name">${esc(cardName(inst))}</div>
    <div class="card-art">${icon(d.icon)}</div>
    <div class="card-type">${d.type}${d.target === 'all' ? ' · ALL' : ''}</div>
    <div class="card-text">${esc(cardText(inst))}</div>
    ${opts.key ? `<div class="card-key">${opts.key}</div>` : ''}
    ${opts.price !== undefined ? `<div class="card-price">${icon('coin')} ${opts.price}</div>` : ''}
  </div>`;
}

function hpBar(hp, maxHp, cls = '') {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct}%"></div><span>${hp} / ${maxHp}</span></div>`;
}

function statusChips(e) {
  const chips = [];
  if (e.block > 0) chips.push(`<span class="chip block">${icon('shield')} ${e.block}</span>`);
  if (e.blight > 0) chips.push(`<span class="chip blight">Blight ${e.blight}</span>`);
  if (e.weak > 0) chips.push(`<span class="chip weak">Weak ${e.weak}</span>`);
  if (e.vuln > 0) chips.push(`<span class="chip vuln">Vuln ${e.vuln}</span>`);
  if (e.strength > 0) chips.push(`<span class="chip str">Str +${e.strength}</span>`);
  return chips.length ? `<div class="chips">${chips.join('')}</div>` : '';
}

function intentHtml(e) {
  const it = e.intent; if (!it) return '';
  const icons = { attack: 'sword', defend: 'shield', buff: 'up', debuff: 'down', summon: 'sprout', charge: 'bolt' };
  return `<div class="intent intent-${it.kind}">${icon(icons[it.kind] || 'star')}<span>${esc(intentLabel(it))}</span></div>`;
}

export function topBar(app) {
  const run = app.run; if (!run) return '';
  const relics = run.relics.map(id => {
    const r = RELIC_BY_ID[id];
    return `<span class="relic" style="--hue:${r.hue}" title="${esc(r.name)} — ${esc(r.text)}">${icon(r.icon)}</span>`;
  }).join('');
  const potions = run.potions.map((pid, i) => pid
    ? `<button class="potion" data-action="potion" data-arg="${i}" title="${esc(POTION_BY_ID[pid].name)} — ${esc(POTION_BY_ID[pid].text)}">${icon('flask')}</button>`
    : `<span class="potion empty">${icon('flask')}</span>`).join('');
  return `<header class="topbar">
    <div class="tb-left">
      <span class="tb-stat hp">${icon('heart')} ${run.hp}/${run.maxHp}</span>
      <span class="tb-stat gold">${icon('coin')} ${run.gold}</span>
      <span class="tb-stat floor">${icon('leaf')} Floor ${Math.max(1, run.floor + 1)}/${FLOORS}</span>
      <span class="relics">${relics}</span>
    </div>
    <div class="tb-right">
      <span class="potions">${potions}</span>
      <button class="tb-btn" data-action="view-deck">${icon('seed')} Deck ${run.deck.length}</button>
      <button class="tb-btn" data-action="mute" title="Mute (M)">${app.muted ? 'Muted' : 'Sound'}</button>
      <span class="tb-seed">seed ${esc(run.seed)}</span>
    </div>
  </header>`;
}

function floatersHtml(app, key) {
  const list = app.floaters.filter(f => f.anchor === key);
  if (!list.length) return '';
  return `<div class="floaters">${list.map((f, i) =>
    `<span class="floater ${f.cls}" style="animation-delay:${i * 0.09}s;left:${38 + (i % 3) * 14}%">${esc(f.text)}</span>`).join('')}</div>`;
}

export function combatHtml(app) {
  const c = app.combat, run = app.run;
  const p = c.player;
  const targeting = app.selected !== null && c.hand[app.selected] && cardDef(c.hand[app.selected]).target === 'enemy';
  const enemies = c.enemies.map((e, i) => `
    <div class="enemy ${e.dead ? 'dead' : ''} ${app.shaking.has(e.uid) ? 'shake' : ''} ${app.lunging.has(e.uid) ? 'lunge' : ''} ${targeting && !e.dead ? 'targetable' : ''}"
         data-action="enemy" data-arg="${i}">
      ${e.dead ? '' : intentHtml(e)}
      <div class="enemy-art">${enemyArt(e.id, e.hue, e.phase)}</div>
      ${floatersHtml(app, e.uid)}
      <div class="enemy-name">${esc(e.name)}${e.phase === 2 ? ' <span class="phase">ENRAGED</span>' : ''}</div>
      ${hpBar(e.hp, e.maxHp)}
      ${statusChips(e)}
    </div>`).join('');
  const hand = c.hand.map((inst, i) => {
    const n = c.hand.length;
    const rot = (i - (n - 1) / 2) * 2.4;
    const lift = Math.abs(i - (n - 1) / 2) * 3;
    return cardHtml(inst, {
      action: 'card', arg: i, key: i + 1,
      selected: app.selected === i,
      disabled: cardCost(inst) > c.energy,
      style: `transform:rotate(${rot}deg) translateY(${lift}px);z-index:${i + 1}`,
    });
  }).join('');
  const orbs = Array.from({ length: Math.max(c.maxEnergy, c.energy) }, (_, i) =>
    `<span class="orb ${i < c.energy ? 'full' : ''}"></span>`).join('');
  const playerChips = [
    p.block > 0 ? `<span class="chip block">${icon('shield')} ${p.block}</span>` : '',
    p.vigour > 0 ? `<span class="chip str">Vigour +${p.vigour}</span>` : '',
    p.weak > 0 ? `<span class="chip weak">Weak ${p.weak}</span>` : '',
    p.vuln > 0 ? `<span class="chip vuln">Vuln ${p.vuln}</span>` : '',
    (p.thorns + c.powers.thorns) > 0 ? `<span class="chip blight">Thorns ${p.thorns + c.powers.thorns}</span>` : '',
  ].join('');
  return `${topBar(app)}
  <main class="combat">
    <div class="combat-title">${c.kind === 'boss' ? 'The Heart Tree' : c.kind === 'elite' ? 'Elite Battle' : 'Battle'} · Turn ${c.turn}</div>
    ${targeting ? '<div class="target-banner">Choose a target</div>' : ''}
    ${app.banner ? `<div class="big-banner">${esc(app.banner)}</div>` : ''}
    <section class="battlefield">
      <div class="player-side ${app.shaking.has('player') ? 'shake' : ''}">
        <div class="enemy-art keeper-wrap">${keeperArt()}</div>
        ${floatersHtml(app, 'player')}
        <div class="enemy-name">The Keeper</div>
        ${hpBar(p.hp, p.maxHp, 'player-hp')}
        <div class="chips">${playerChips}</div>
      </div>
      <div class="enemies enemies-${c.enemies.filter(e => !e.dead).length}">${enemies}</div>
    </section>
    <section class="hand-row">
      <div class="pile draw-pile" data-action="view-pile" data-arg="draw" title="Draw pile">
        <div class="pile-card">${icon('leaf')}</div><span>Draw<br><b>${c.drawPile.length}</b></span>
      </div>
      <div class="energy-box">
        <div class="energy-num">${c.energy}<small>/${c.maxEnergy}</small></div>
        <div class="orbs">${orbs}</div>
        <div class="energy-label">ENERGY</div>
      </div>
      <div class="hand">${hand}</div>
      <div class="pile discard-pile" data-action="view-pile" data-arg="discard" title="Discard pile">
        <div class="pile-card dim">${icon('leaf')}</div><span>Discard<br><b>${c.discardPile.length}</b></span>
      </div>
      <div class="pile exhaust-pile" data-action="view-pile" data-arg="exhaust" title="Exhaust pile">
        <div class="pile-card dim2">${icon('storm')}</div><span>Exhaust<br><b>${c.exhaustPile.length}</b></span>
      </div>
      <button class="end-turn" data-action="end-turn" ${app.busy ? 'disabled' : ''}>End Turn<span>E</span></button>
    </section>
    <div class="combat-log">${esc(app.logLine || '')}</div>
  </main>`;
}

export function mapHtml(app) {
  const run = app.run, map = run.map;
  const W = 740, H = 580, padX = 54, padY = 32;
  const x = node => padX + (node.col / 10) * (W - padX * 2);
  const y = f => H - padY - (f / (FLOORS - 1)) * (H - padY * 2);
  const available = new Set(app.availableNodes());
  const stateOf = node => run.nodeId === node.id ? 'current' : run.visited.includes(node.id) ? 'visited'
    : available.has(node.id) ? 'available' : 'locked';
  // Only current / available / boss nodes get text labels. Place each pill at
  // the candidate spot (below / above / sides / offset) with least overlap
  // against other nodes and already-placed labels, so pills never collide.
  const labelPlace = {};
  {
    const overlap = (a, b) => Math.max(0, Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1)) *
      Math.max(0, Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1));
    const nodeRects = map.floors.flat().map(n => {
      const r = n.type === 'boss' ? 32 : 19;
      return { id: n.id, x1: x(n) - r, x2: x(n) + r, y1: y(n.floor) - r, y2: y(n.floor) + r };
    });
    const placed = [];
    const labelled = map.floors.flat()
      .filter(n => stateOf(n) === 'available' || stateOf(n) === 'current')
      .sort((a, b) => (stateOf(a) === 'current') - (stateOf(b) === 'current') || x(a) - x(b));
    for (const node of labelled) {
      const w = NODE_META[node.type].label.length * 7 + 18, h = 19;
      const cx = x(node), cy = y(node.floor);
      const cands = [
        { cls: '', dx: 0, px: cx, py: cy + 44, pen: 0 },
        { cls: '', dx: -44, px: cx - 44, py: cy + 44, pen: 60 },
        { cls: '', dx: 44, px: cx + 44, py: cy + 44, pen: 60 },
        { cls: 'label-left', dx: 0, px: cx - 23 - w / 2, py: cy, pen: 90 },
        { cls: 'label-right', dx: 0, px: cx + 23 + w / 2, py: cy, pen: 90 },
        { cls: 'label-above', dx: 0, px: cx, py: cy - 44, pen: 140 },
        { cls: 'label-above', dx: -44, px: cx - 44, py: cy - 44, pen: 200 },
        { cls: 'label-above', dx: 44, px: cx + 44, py: cy - 44, pen: 200 },
      ];
      let best = null;
      for (const c of cands) {
        const rect = { x1: c.px - w / 2, x2: c.px + w / 2, y1: c.py - h / 2, y2: c.py + h / 2 };
        let score = c.pen;
        if (rect.x1 < 2 || rect.x2 > W - 2 || rect.y1 < 2 || rect.y2 > H - 2) score += 4000;
        for (const nr of nodeRects) if (nr.id !== node.id) score += overlap(rect, nr);
        for (const pr of placed) score += overlap(rect, pr) * 4;
        if (!best || score < best.score) best = { ...c, score, rect };
      }
      labelPlace[node.id] = best;
      placed.push(best.rect);
    }
  }
  let paths = '', nodes = '';
  for (const floor of map.floors) for (const node of floor) {
    for (const nextId of node.next) {
      const t = map.byId[nextId];
      const taken = run.visited.includes(node.id) && run.visited.includes(nextId);
      const open = run.nodeId === node.id && available.has(nextId);
      paths += `<line x1="${x(node)}" y1="${y(node.floor)}" x2="${x(t)}" y2="${y(t.floor)}" class="map-path ${taken ? 'taken' : ''} ${open ? 'open' : ''}"/>`;
    }
  }
  for (const floor of map.floors) for (const node of floor) {
    const meta = NODE_META[node.type];
    const state = stateOf(node);
    const labelled = state === 'available' || state === 'current' || node.type === 'boss';
    const place = labelPlace[node.id];
    const label = !labelled ? '' : node.type === 'boss'
      ? `<span class="node-label">${meta.label}</span>`
      : `<span class="node-label ${place.cls}"${place.dx ? ` style="transform:translateX(calc(-50% + ${place.dx}px))"` : ''}>${meta.label}</span>`;
    nodes += `<button class="map-node ${state} type-${node.type}" style="left:${x(node)}px;top:${y(node.floor)}px;--c:${meta.color}"
      ${state === 'available' ? `data-action="map-node" data-arg="${node.id}"` : ''}
      title="${meta.label} — Floor ${node.floor + 1}">${icon(meta.icon)}${label}</button>`;
  }
  const legend = Object.entries(NODE_META).map(([, m]) =>
    `<div class="legend-row"><span class="legend-dot" style="--c:${m.color}">${icon(m.icon)}</span>${m.label}</div>`).join('');
  return `${topBar(app)}
  <main class="map-screen">
    <div class="map-wrap">
      <h2 class="screen-title">The Glasshouse Wings</h2>
      <p class="screen-sub">${run.nodeId ? 'Choose your next room — the Heart Tree waits at the top.' : 'Choose where to begin pruning.'}</p>
      <div class="map-board" style="width:${W}px;height:${H}px">
        <svg class="map-svg" viewBox="0 0 ${W} ${H}">${paths}</svg>
        ${nodes}
      </div>
    </div>
    <aside class="map-side">
      <h3>Legend</h3>${legend}
      <div class="side-note">Elites guard relics. Rest sites heal or upgrade a card. The Warden waits on floor ${FLOORS}.</div>
      <div class="side-stat">Deck <b>${run.deck.length}</b> cards</div>
      <div class="side-stat">Relics <b>${run.relics.length}</b></div>
      <div class="side-stat">Battles won <b>${run.stats.battlesWon}</b></div>
    </aside>
  </main>`;
}

export function titleHtml(app) {
  const diffs = Object.entries(app.difficulties).map(([k, d]) =>
    `<button class="diff-btn ${app.difficulty === k ? 'on' : ''}" data-action="difficulty" data-arg="${k}">${d.label}</button>`).join('');
  return `<main class="title-screen">
    <div class="title-art left">${enemyArt('bramble-hound', 95)}</div>
    <div class="title-center">
      <div class="title-kicker">A ROGUELIKE DECKBUILDER</div>
      <h1>The Glass<br>Orchard</h1>
      <p class="title-blurb">You are the keeper of a clockwork glasshouse gone feral.
      Prune your way through its branching wings, grow a deck of seeds, tools and weather,
      and face the Glass Warden at the Heart Tree.</p>
      <div class="diff-row">${diffs}</div>
      <button class="big-btn" data-action="start">Start Run</button>
      <button class="ghost-btn" data-action="help">How to Play</button>
      <div class="title-meta">seed ${esc(app.seed)}${app.best ? ` · best score ${app.best}` : ''} · mouse + keys 1–5, E, M</div>
    </div>
    <div class="title-art right">${keeperArt()}</div>
  </main>`;
}

export function rewardHtml(app) {
  const r = app.reward;
  const cards = r.cards.map((inst, i) => cardHtml(inst, { action: 'reward-card', arg: i, big: true })).join('');
  return `${topBar(app)}
  <main class="panel-screen">
    <h2 class="screen-title gold">Victory!</h2>
    <div class="reward-lines">
      <span>${icon('coin')} +${r.gold} gold</span>
      ${r.relic ? `<span class="relic-line" style="--hue:${r.relic.hue}">${icon(r.relic.icon)} Relic: <b>${esc(r.relic.name)}</b> — ${esc(r.relic.text)}</span>` : ''}
      ${r.potion ? `<span>${icon('flask')} Potion: <b>${esc(r.potion.name)}</b> — ${esc(r.potion.text)}</span>` : ''}
    </div>
    <p class="screen-sub">Choose a card to add to your deck</p>
    <div class="choice-row">${cards}</div>
    <button class="ghost-btn" data-action="reward-skip">Skip card</button>
  </main>`;
}

export function shopHtml(app) {
  const s = app.shop, run = app.run;
  const cards = s.cards.map((entry, i) => entry.sold
    ? '<div class="card sold"><div class="card-name">Sold</div></div>'
    : cardHtml(entry.inst, { action: 'shop-card', arg: i, price: entry.price, disabled: run.gold < entry.price })).join('');
  return `${topBar(app)}
  <main class="panel-screen">
    <h2 class="screen-title">${icon('coin')} The Seed Merchant's Stall</h2>
    <p class="screen-sub">You have <b class="gold-text">${run.gold} gold</b>. Everything must grow.</p>
    <div class="choice-row">${cards}</div>
    <div class="shop-row">
      ${s.relic && !s.relic.sold ? `<button class="shop-item" data-action="shop-relic" ${run.gold < s.relic.price ? 'disabled' : ''}>
        <span class="relic big-relic" style="--hue:${s.relic.relic.hue}">${icon(s.relic.relic.icon)}</span>
        <b>${esc(s.relic.relic.name)}</b><small>${esc(s.relic.relic.text)}</small><span class="price">${icon('coin')} ${s.relic.price}</span></button>` : ''}
      ${!s.potion.sold ? `<button class="shop-item" data-action="shop-potion" ${run.gold < s.potion.price ? 'disabled' : ''}>
        <span class="relic big-relic" style="--hue:${s.potion.potion.hue}">${icon('flask')}</span>
        <b>${esc(s.potion.potion.name)}</b><small>${esc(s.potion.potion.text)}</small><span class="price">${icon('coin')} ${s.potion.price}</span></button>` : ''}
      <button class="shop-item" data-action="shop-remove" ${run.gold < s.removePrice ? 'disabled' : ''}>
        <span class="relic big-relic" style="--hue:355">${icon('shears')}</span>
        <b>Card Removal</b><small>Prune one card from your deck forever.</small>
        <span class="price">${icon('coin')} ${s.removePrice}</span></button>
    </div>
    <button class="big-btn small" data-action="leave-room">Leave Shop</button>
  </main>`;
}

export function restHtml(app) {
  if (app.restMode === 'upgrade') return deckGridHtml(app, 'Choose a card to upgrade', 'rest-upgrade',
    inst => !inst.upgraded);
  const heal = Math.round(app.run.maxHp * 0.3);
  return `${topBar(app)}
  <main class="panel-screen">
    <h2 class="screen-title">${icon('leaf')} A Quiet Alcove</h2>
    <p class="screen-sub">Sunlight, still water, and a bench that remembers keepers.</p>
    <div class="choice-row">
      <button class="choice-card" data-action="rest-heal">${icon('heart')}<b>Rest</b><span>Heal ${heal} HP</span></button>
      <button class="choice-card" data-action="rest-smith">${icon('shears')}<b>Sharpen</b><span>Upgrade a card</span></button>
    </div>
  </main>`;
}

export function eventHtml(app) {
  const ev = app.event;
  if (app.eventResult) return `${topBar(app)}
    <main class="panel-screen"><h2 class="screen-title">${esc(ev.title)}</h2>
    <p class="event-body">${esc(app.eventResult)}</p>
    <button class="big-btn small" data-action="leave-room">Continue</button></main>`;
  const choices = ev.choices.map((ch, i) =>
    `<button class="event-choice" data-action="event-choice" data-arg="${i}"><b>${esc(ch.label)}</b><span>${esc(ch.detail)}</span></button>`).join('');
  return `${topBar(app)}
  <main class="panel-screen">
    <h2 class="screen-title">${icon('question')} ${esc(ev.title)}</h2>
    <p class="event-body">${esc(ev.body)}</p>
    <div class="event-choices">${choices}</div>
  </main>`;
}

export function treasureHtml(app) {
  const t = app.treasure;
  return `${topBar(app)}
  <main class="panel-screen">
    <h2 class="screen-title gold">${icon('chest')} A Forgotten Cache</h2>
    <div class="treasure-relic">
      ${t.relic ? `<span class="relic huge-relic" style="--hue:${t.relic.hue}">${icon(t.relic.icon)}</span>
      <b>${esc(t.relic.name)}</b><p>${esc(t.relic.text)}</p>` : '<p>Only gold and good soil.</p>'}
      <p class="gold-text">${icon('coin')} +${t.gold} gold</p>
    </div>
    <button class="big-btn small" data-action="leave-room">Take and Continue</button>
  </main>`;
}

export function endHtml(app) {
  const run = app.run, won = app.screen === 'victory';
  const mins = Math.max(1, Math.round((Date.now() - run.stats.startedAt) / 60000));
  const stats = [
    ['Floors climbed', `${run.floor + 1} / ${FLOORS}`],
    ['Battles won', run.stats.battlesWon],
    ['Elites felled', run.stats.elitesWon],
    ['Cards collected', run.stats.cardsCollected],
    ['Relics found', run.relics.length],
    ['Damage dealt', run.stats.damageDealt],
    ['Time', `${mins} min`],
    ['Seed', run.seed],
  ].map(([k, v]) => `<div class="stat-cell"><span>${k}</span><b>${esc(v)}</b></div>`).join('');
  return `<main class="panel-screen end-screen">
    <div class="end-art">${won ? enemyArt('glass-warden', 175) : keeperArt()}</div>
    <h2 class="screen-title ${won ? 'gold' : 'red'}">${won ? 'The Orchard Blooms Again' : 'The Glasshouse Claims Another Keeper'}</h2>
    <p class="screen-sub">${won ? 'The Warden shatters into harmless rain. Spring, at last, is back on schedule.'
      : `You fell on floor ${run.floor + 1}. The ferns will keep your shears polished.`}</p>
    <div class="score-line">Score <b>${app.finalScore}</b>${app.best ? ` · Best ${app.best}` : ''}</div>
    <div class="stats-grid">${stats}</div>
    <div class="end-btns">
      <button class="big-btn small" data-action="start">New Run</button>
      <button class="ghost-btn" data-action="to-title">Title Screen</button>
    </div>
  </main>`;
}

export function deckGridHtml(app, title, action, filterFn) {
  const cards = app.run.deck.map((inst, i) =>
    cardHtml(inst, { action: filterFn && !filterFn(inst) ? '' : action, arg: i, small: true, disabled: filterFn && !filterFn(inst) })).join('');
  return `${topBar(app)}
  <main class="panel-screen">
    <h2 class="screen-title">${esc(title)}</h2>
    <div class="deck-grid">${cards}</div>
    ${action === 'close-overlay' ? '' : '<button class="ghost-btn" data-action="rest-back">Back</button>'}
  </main>`;
}

export function overlayHtml(app) {
  if (!app.overlay) return '';
  if (app.overlay === 'help') return `<div class="overlay"><div class="overlay-box help-box">
    <h2>How to Play</h2>
    <p><b>Goal:</b> climb 15 floors of the glasshouse and defeat the Glass Warden at the Heart Tree.</p>
    <p><b>Combat:</b> you have <b>3 Energy</b> each turn. Click a card to play it — targeted cards then ask you to click an enemy.
    Keys <b>1–5</b> select cards, <b>E</b> ends your turn, <b>M</b> mutes.</p>
    <p><b>Intents:</b> the bubble above each enemy shows exactly what it will do next. Block the big hits, punish the buffs.</p>
    <p><b>Blight</b> ticks for its stacks each turn, then fades by 1. <b>Weak</b> cuts attack damage by 25%.
    <b>Vulnerable</b> takes 50% more. <b>Vigour</b> adds damage to every hit. <b>Block</b> absorbs damage and resets each turn.</p>
    <p><b>Grow your deck:</b> win battles to draft 1 of 3 cards, hunt elites for relics, rest to heal or upgrade,
    and prune weak cards at shops. Every run is seeded — share the seed, share the orchard.</p>
    <button class="big-btn small" data-action="close-overlay">Close</button></div></div>`;
  const pile = app.overlayPile || [];
  const cards = pile.length ? pile.map(inst => cardHtml(inst, { small: true })).join('')
    : '<p class="screen-sub">Empty.</p>';
  return `<div class="overlay"><div class="overlay-box">
    <h2>${esc(app.overlayTitle || 'Cards')} (${pile.length})</h2>
    <div class="deck-grid">${cards}</div>
    <button class="big-btn small" data-action="close-overlay">Close</button></div></div>`;
}

export function renderApp(app) {
  let body = '';
  switch (app.screen) {
    case 'title': body = titleHtml(app); break;
    case 'map': body = mapHtml(app); break;
    case 'combat': body = combatHtml(app); break;
    case 'reward': body = rewardHtml(app); break;
    case 'shop': body = app.shopMode === 'remove'
      ? deckGridHtml(app, 'Choose a card to remove', 'shop-remove-card', null) : shopHtml(app); break;
    case 'rest': body = restHtml(app); break;
    case 'event': body = eventHtml(app); break;
    case 'treasure': body = treasureHtml(app); break;
    case 'victory': case 'defeat': body = endHtml(app); break;
    default: body = titleHtml(app);
  }
  return `${glasshouseBackdrop()}<div class="vignette"></div>${body}${overlayHtml(app)}`;
}
