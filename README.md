[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/haofanjiuju/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/haofanjiuju/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

# The Glass Orchard

A roguelike deckbuilder in a clockwork glasshouse gone feral. You are its keeper:
prune your way through 15 floors of branching wings, grow a deck of seeds, tools
and weather, and face the Glass Warden at the Heart Tree.

![Mid-combat against the Bramble Hound and Rust Mantis](screenshots/1-cover.jpg)

## How to play

- **Map:** choose your next room — battles, elites (relic rewards), mystery events,
  rest alcoves, shops, treasure caches, and the boss at the top. Every path reaches
  the Heart Tree; which one you take is the run.
- **Combat:** 3 Energy per turn, a hand of 5 cards. Click a card to play it;
  targeted cards then ask you to click an enemy. Keys **1–5** select, **Enter**
  plays, **E** ends the turn, **M** mutes, **D** views your deck.
- **Intents:** the bubble above each enemy shows exactly what it will do next —
  attack (and for how much), defend, buff, debuff, summon, or charge a huge hit.
  Plan around them.
- **Statuses:** **Blight** ticks for its stacks each turn then fades; **Weak** cuts
  attack damage 25%; **Vulnerable** takes 50% more; **Vigour** adds damage to every
  hit; **Block** absorbs damage and resets each turn.
- **Grow:** draft 1 of 3 cards after each battle, hunt elites for relics, rest to
  heal or upgrade a card, prune weak cards at shops, and keep potions for the
  turns that go wrong. Cards combo: seed Blight, then cash it in with Dewblade or
  Blight Bloom; play cheap cards first, then Harvest; stack Vigour behind
  multi-hit thorns.

## Features

- 37 cards (attacks, skills, powers; common/uncommon/rare; every card upgrades)
- 10 normal enemy types with distinct intent patterns, 2 elites, 1 two-phase boss
- 14 relics, 4 potions, 5 choice events, shops with card removal
- Branching 15-floor map, 3 difficulties, seeded runs (`?seed=12345` — share the
  seed, share the orchard), score + best-score tracking
- Hand-drawn inline SVG art, synthesized WebAudio sound, zero network requests,
  zero dependencies

## Run it

```sh
node serve.ts        # then open localhost:8080
```

Or open `game/index.html` through any static file server. Build the submission
bundle with `MAKEFUN_OUTPUT_DIR=out node main.ts`.

## Tests

```sh
node test/logic.test.mjs
```

18 checks over the pure logic modules (deck cycle, energy, blight ticks, intent
resolution, map connectivity, rewards, seeded determinism) plus a greedy-bot
simulation of 120 full runs for balance.

## Source layout

| File | What it does |
| --- | --- |
| `game/src/cards.js` | card pool, costs, upgrade text, reward rolls |
| `game/src/enemies.js` | enemy roster, intent patterns, encounter tables |
| `game/src/relics.js` | relics and potions |
| `game/src/map.js` | branching map generation + connectivity proof |
| `game/src/combat.js` | pure combat rules (no DOM), returns animation events |
| `game/src/run.js` | run state, rewards, shop, events, scoring |
| `game/src/render.js` | every screen as DOM strings |
| `game/src/art.js` | inline SVG icons, creatures, glasshouse backdrop |
| `game/src/audio.js` | synthesized sound effects |
| `game/src/input.js` | mouse + keyboard |
| `game/src/shots.js` | screenshot staging through real game states |
| `game/src/main.js` | boot + run state machine |

MIT licensed.
