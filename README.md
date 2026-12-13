# Ashen Tide — a roguelike deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Helo13/ashen-tide-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Helo13/ashen-tide-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

Climb three drowned acts on a branching map and take the Hollow King's crown.
A complete roguelike deckbuilder in plain static files: **59 cards, 27 foes
(18 regular, 6 elites, 3 bosses), 18 relics, 8 potions, 8 story events that
remember your choices, 3 classes, Ascension 0–5, and seeded runs** you can
share by seed word.

- **The map** — 3 acts × 15 floors of branching rooms: battle, elite, event,
  rest, shop, treasure, boss. Every road is reachable; the gold trail is yours.
- **Combat** — a hand of cards, an energy orb, draw/discard/exhaust piles, and
  enemies whose **intents** (attack / defend / buff / debuff / hex) are shown
  before they act. Poison, Vulnerable, Weak, Strength, Block, Thorns, Regen,
  powers, X-cost cards, retain and ethereal curses all interact.
- **Deckbuilding** — draft 1 of 3 cards after battles (or skip for gold),
  upgrade at rests, remove cards at shops and events, collect rule-bending
  relics and one-shot potions. Thin decks cycle faster; curses clog your hand.
- **Classes** — Silt Oracle (draw + poison), Cinder Warden (strength + thorns),
  Thorn Cartographer (thorns + poison), each with its own starter deck and relic.

## Play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static
server). No build step, no network requests, no libraries — DOM, inline SVG
art and WebAudio sound, all synthesised in code.

- **Click** a glowing card to play it, then click a target enemy
- **1–9** play/select a card · **E** end turn · **D** deck · **M** map · **H** help
- Add `?seed=your-word` for a reproducible run, or use the daily seed button

Death ends the run and scores it: floors, kills, elites, bosses, relics,
upgrades, gold and HP left all count. Win to unlock the next Ascension level.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
