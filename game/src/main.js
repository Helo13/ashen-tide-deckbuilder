// Ashen Tide — app controller: screens, travel, rewards, shop, rest, events, keys, meta.
import { CLASSES, scoreRun } from './config.js';
import { CARDS, needsTarget, isPlayable } from './cards.js';
import { RELICS, POTIONS } from './relics.js';
import { newRun, addLog, heal, gainGold, gainRelic, gainPotion, randomPotion, randomRelic,
  battleRewards, makeShop, pickEvent, resolveEvent, advanceAct, cardInstance } from './state.js';
import { startCombat, playCard, usePotion, endTurn, canPlay } from './combat.js';
import { nodeById } from './map.js';
import { renderApp } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';
import { makeRng, randomSeedWord, pick, randInt, chance } from './random.js';
import { stageShot } from './shots.js';

const app = {
  run: null, overlay: null, eventResult: '',
  title: { classId: 'oracle', ascension: 0, seed: '' },
  meta: loadMeta(),
};
app.title.seed = randomSeedWord(makeRng(String(Date.now())));

function loadMeta() {
  const fallback = { runs: 0, wins: 0, bestScore: 0, bestAct: 0, ascensionUnlocked: 0 };
  try {
    const saved = JSON.parse(localStorage.getItem('ashen-tide-meta') || 'null');
    return saved ? { ...fallback, ...saved } : fallback;
  } catch { return fallback; }
}
function saveMeta() {
  try { localStorage.setItem('ashen-tide-meta', JSON.stringify(app.meta)); } catch { /* private mode */ }
}

function draw() {
  document.getElementById('app').innerHTML = renderApp(app);
}

function startRun(seed, classId, ascension) {
  app.run = newRun(seed || app.title.seed, classId, ascension);
  app.overlay = null;
  app.meta.runs++;
  saveMeta();
  sfx.bell();
  draw();
}

function finishRunIfDead() {
  const run = app.run;
  if (run.hp > 0) return false;
  run.dead = true;
  run.screen = 'ending';
  recordMeta();
  sfx.defeat();
  return true;
}

function recordMeta() {
  const run = app.run;
  app.meta.bestScore = Math.max(app.meta.bestScore, scoreRun(run));
  app.meta.bestAct = Math.max(app.meta.bestAct, run.act);
  if (run.won) {
    app.meta.wins++;
    app.meta.ascensionUnlocked = Math.min(5, Math.max(app.meta.ascensionUnlocked, run.ascension + 1));
  }
  saveMeta();
}

function travel(nodeId) {
  const run = app.run;
  const node = nodeById(run.map, nodeId);
  if (!node || node.visited) return;
  node.visited = true;
  run.nodeId = nodeId;
  run.stats.floorsCleared = Math.max(run.stats.floorsCleared,
    (run.act - 1) * 15 + node.floor + 1);
  addLog(run, `Act ${run.act} floor ${node.floor + 1}: ${node.type}.`);
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, node.type);
    run.screen = 'combat';
    sfx.bell();
  } else if (node.type === 'shop') {
    run.shop = makeShop(run);
    run.stats.shopsVisited++;
    run.screen = 'shop';
    sfx.coin();
  } else if (node.type === 'rest') {
    run.screen = 'rest';
  } else if (node.type === 'treasure') {
    run.reward = battleRewards(run, 'treasure');
    run.reward.gold = randInt(run.rng, 40, 70);
    run.reward.relic = randomRelic(run);
    run.screen = 'reward';
    sfx.relic();
  } else if (node.type === 'event') {
    run.event = pickEvent(run);
    run.screen = 'event';
  }
  draw();
}

function afterCombat() {
  const run = app.run, c = run.combat;
  if (!c.over) return;
  if (!c.won) { finishRunIfDead(); draw(); return; }
  sfx.victory();
  if (c.kind === 'boss' && run.act === 3) {
    run.won = true;
    run.screen = 'ending';
    recordMeta();
    draw();
    return;
  }
  run.reward = battleRewards(run, c.kind);
  run.screen = 'reward';
  draw();
}

function leaveReward() {
  const run = app.run;
  const wasBoss = run.reward.kind === 'boss';
  run.reward = null;
  if (wasBoss && run.act < 3) advanceAct(run);
  run.screen = 'map';
  sfx.click();
  draw();
}

const actions = {
  'pick-class': arg => { app.title.classId = arg; sfx.click(); draw(); },
  'daily-seed': () => {
    const d = new Date();
    app.title.seed = `daily-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    draw();
  },
  'start-run': () => {
    const seedInput = document.getElementById('seed-input');
    const ascSelect = document.getElementById('ascension-select');
    if (seedInput) app.title.seed = seedInput.value.trim() || app.title.seed;
    if (ascSelect) app.title.ascension = Number(ascSelect.value);
    startRun(app.title.seed, app.title.classId, app.title.ascension);
  },
  'back-title': () => { app.run = null; app.overlay = null; draw(); },
  'same-seed': () => {
    const { seed, classId, ascension } = app.run;
    startRun(seed, classId, ascension);
  },
  'overlay': arg => { app.overlay = arg || null; sfx.click(); draw(); },
  'mute': () => { setMuted(!isMuted()); draw(); },
  'travel': arg => travel(Number(arg)),

  'play-card': arg => {
    const run = app.run, c = run.combat;
    const inst = c.hand.find(h => h.uid === Number(arg));
    if (!inst || !isPlayable(inst) || !canPlay(run, inst)) return;
    if (c.selectedUid === inst.uid) { c.selectedUid = null; draw(); return; }
    const alive = c.enemies.filter(e => !e.dead);
    if (needsTarget(inst) && alive.length > 1) {
      c.selectedUid = inst.uid;
      sfx.card();
      draw();
      return;
    }
    const targetIndex = alive.length ? c.enemies.indexOf(alive[0]) : 0;
    if (playCard(run, inst.uid, targetIndex)) {
      sfx[CARDS[inst.id].type === 'attack' ? 'attack' : 'card']();
      afterCombat();
      if (run.screen === 'combat') draw();
    }
  },
  'target': arg => {
    const run = app.run, c = run.combat;
    if (c.selectedUid === null) return;
    const inst = c.hand.find(h => h.uid === c.selectedUid);
    if (inst && playCard(run, inst.uid, Number(arg))) {
      sfx.attack();
      afterCombat();
      if (run.screen === 'combat') draw();
    }
  },
  'end-turn': () => {
    const run = app.run;
    sfx.turn();
    endTurn(run);
    afterCombat();
    if (run.screen === 'combat') draw();
  },
  'potion': arg => {
    const run = app.run;
    if (run.screen !== 'combat') return;
    if (usePotion(run, Number(arg))) {
      sfx.potion();
      afterCombat();
      if (run.screen === 'combat') draw();
    }
  },

  'take-gold': () => { const r = app.run.reward; gainGold(app.run, r.gold); r.goldTaken = true; sfx.coin(); draw(); },
  'take-potion': () => {
    const r = app.run.reward;
    if (gainPotion(app.run, r.potion)) { r.potionTaken = true; sfx.potion(); }
    else addLog(app.run, 'Potion belt is full (3/3).');
    draw();
  },
  'take-relic': () => { const r = app.run.reward; gainRelic(app.run, r.relic); r.relicTaken = true; sfx.relic(); draw(); },
  'take-card': arg => {
    const run = app.run, r = run.reward;
    const inst = r.cards.find(c => c.uid === Number(arg));
    if (inst) { run.deck.push({ ...inst }); r.cardTaken = true; addLog(run, `Added ${CARDS[inst.id].name} to the deck (${run.deck.length} cards).`); }
    sfx.card(); draw();
  },
  'skip-card': () => { const r = app.run.reward; r.cardTaken = true; gainGold(app.run, 10); sfx.coin(); draw(); },
  'leave-reward': () => leaveReward(),

  'buy-card': arg => {
    const run = app.run, item = run.shop.cards[Number(arg)];
    if (item.sold || run.gold < item.price) return;
    run.gold -= item.price; item.sold = true;
    run.deck.push({ ...item.inst });
    addLog(run, `Bought ${CARDS[item.inst.id].name} for ${item.price} gold.`);
    sfx.coin(); draw();
  },
  'buy-relic': arg => {
    const run = app.run, item = run.shop.relics[Number(arg)];
    if (item.sold || run.gold < item.price) return;
    run.gold -= item.price; item.sold = true;
    gainRelic(run, item.id);
    sfx.relic(); draw();
  },
  'buy-potion': arg => {
    const run = app.run, item = run.shop.potions[Number(arg)];
    if (item.sold || run.gold < item.price) return;
    if (!gainPotion(run, item.id)) { addLog(run, 'Potion belt is full (3/3).'); draw(); return; }
    run.gold -= item.price; item.sold = true;
    sfx.potion(); draw();
  },
  'buy-remove': () => {
    const run = app.run, shop = run.shop;
    if (shop.removeUsed || run.gold < shop.removePrice || run.deck.length <= 5) return;
    run.gold -= shop.removePrice; shop.removeUsed = true;
    const i = randInt(run.rng, 0, run.deck.length - 1);
    const gone = run.deck.splice(i, 1)[0];
    addLog(run, `Removed ${CARDS[gone.id].name} from the deck (${run.deck.length} cards left).`);
    sfx.card(); draw();
  },
  'leave-shop': () => { app.run.shop = null; app.run.screen = 'map'; sfx.click(); draw(); },

  'rest-heal': () => {
    const run = app.run;
    const healed = heal(run, Math.round(run.maxHp * 0.3));
    run.stats.rests++;
    addLog(run, `Rested. Healed ${healed} HP.`);
    run.screen = 'map'; sfx.potion(); draw();
  },
  'rest-upgrade': () => {
    const run = app.run;
    const candidates = run.deck.filter(c => !c.up && CARDS[c.id].rarity !== 'curse' && CARDS[c.id].rarity !== 'status');
    if (candidates.length) {
      const card = pick(run.rng, candidates);
      card.up = true;
      addLog(run, `Smithed ${CARDS[card.id].name}+ at the rest site.`);
    }
    run.stats.rests++;
    run.screen = 'map'; sfx.relic(); draw();
  },
  'rest-dig': () => {
    const run = app.run;
    if (chance(run.rng, 0.55) && gainPotion(run, randomPotion(run)))
      addLog(run, 'Dug a sealed potion out of the silt.');
    else { const gold = randInt(run.rng, 35, 65); gainGold(run, gold); addLog(run, `Dug up ${gold} gold.`); }
    run.stats.rests++;
    run.screen = 'map'; sfx.coin(); draw();
  },

  'event-choice': arg => {
    const run = app.run;
    const result = resolveEvent(run, run.event, Number(arg));
    if (result.startElite) {
      startCombat(run, 'elite');
      run.screen = 'combat';
      sfx.bell();
    } else {
      app.eventResult = result.text;
      run.screen = 'event-result';
      sfx.click();
    }
    if (!finishRunIfDead()) draw(); else draw();
  },
  'leave-event': () => { app.run.event = null; app.run.screen = 'map'; sfx.click(); draw(); },
};

document.getElementById('app').addEventListener('click', event => {
  const overlay = event.target.closest('.overlay');
  if (overlay && !event.target.closest('.overlay-panel')) { app.overlay = null; draw(); return; }
  const el = event.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const fn = actions[el.dataset.act];
  if (fn) fn(el.dataset.arg);
});

document.addEventListener('keydown', event => {
  const run = app.run;
  if (event.key === 'Escape') { app.overlay = null; draw(); return; }
  if (event.target.tagName === 'INPUT' || event.target.tagName === 'SELECT') return;
  const key = event.key.toLowerCase();
  if (key === 'h') { app.overlay = app.overlay === 'help' ? null : 'help'; draw(); return; }
  if (!run) {
    if (event.key === 'Enter') actions['start-run']();
    return;
  }
  if (key === 'd') { app.overlay = app.overlay === 'deck' ? null : 'deck'; draw(); return; }
  if (key === 'm') { app.overlay = app.overlay === 'map' ? null : 'map'; draw(); return; }
  if (run.screen === 'combat' && !app.overlay) {
    if (key === 'e') { actions['end-turn'](); return; }
    const n = Number(event.key);
    if (n >= 1 && n <= 9) {
      const inst = run.combat.hand[n - 1];
      if (inst) actions['play-card'](String(inst.uid));
    }
  }
});

// Screenshot staging (?shot=combat|map|shop|boss) builds a rich, honest mid-run state.
const params = new URLSearchParams(location.search);
if (params.get('shot')) {
  stageShot(app, params.get('shot'), params.get('seed') || 'ashen-tide-1');
} else if (params.get('seed')) {
  app.title.seed = params.get('seed');
}
draw();
export { app };
