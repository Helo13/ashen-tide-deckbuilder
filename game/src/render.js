// DOM rendering for every screen: title, map, combat, reward, shop, rest, event, endings.
import { GAME_TITLE, GAME_SUBTITLE, ACTS, CLASSES, ASCENSIONS, NODE_TYPES, scoreRun, fmtTime } from './config.js';
import { CARDS, CARD_COUNT, cardName, cardText, cardFx, isPlayable } from './cards.js';
import { ENEMY_COUNT, intentLabel, intentText } from './enemies.js';
import { RELICS, RELIC_COUNT, POTIONS, POTION_COUNT, EVENTS } from './relics.js';
import { reachableNext, countByType } from './map.js';
import { canPlay } from './combat.js';
import { iconSvg, creatureSvg, heroSvg } from './art.js';
import { isMuted } from './audio.js';

export const SCOPE_LINE =
  `${CARD_COUNT} cards · ${ENEMY_COUNT} foes · ${RELIC_COUNT} relics · ${POTION_COUNT} potions · ` +
  `${EVENTS.length} events · 3 acts × 15 floors · 3 classes · Ascension 0–5 · seeded runs`;

const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const RARITY_COLOR = { starter: '#9fb4c4', common: '#c8d6e0', uncommon: '#4bc9d8', rare: '#f0d13c', curse: '#8a6bd8', status: '#7a8694' };
const TYPE_COLOR = { attack: '#e0654f', skill: '#4b9ad8', power: '#b48ce0', curse: '#6b4ba8', status: '#5a6672' };

export function cardHtml(inst, opts = {}) {
  const def = CARDS[inst.id], fx = cardFx(inst);
  const cls = ['card', `rarity-${def.rarity}`, opts.small ? 'card-small' : '',
    opts.selected ? 'card-selected' : '', opts.disabled ? 'card-disabled' : '',
    opts.playable ? 'card-playable' : ''].join(' ');
  const cost = fx.xCost ? 'X' : def.cost;
  return `<div class="${cls}" ${opts.act ? `data-act="${opts.act}" data-arg="${opts.arg ?? ''}"` : ''}
    style="--rarity:${RARITY_COLOR[def.rarity]};--type:${TYPE_COLOR[def.type]}" title="${esc(cardName(inst))} — ${esc(cardText(inst))}">
    <div class="card-cost">${cost}</div>
    <div class="card-name">${esc(cardName(inst))}</div>
    <div class="card-art">${iconSvg(def.icon, TYPE_COLOR[def.type], opts.small ? 30 : 44)}</div>
    <div class="card-type">${def.type} · ${def.rarity}${def.cls !== 'any' ? ' · ' + CLASSES[def.cls].name.split(' ')[1] : ''}</div>
    <div class="card-text">${esc(cardText(inst))}</div>
    ${opts.price !== undefined ? `<div class="card-price">◈ ${opts.price} gold</div>` : ''}
    ${opts.keyHint ? `<div class="card-key">${opts.keyHint}</div>` : ''}
  </div>`;
}

function hpBar(hp, maxHp, cls = '') {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct}%"></div>
    <span>${Math.max(0, hp)} / ${maxHp}</span></div>`;
}

function statusChips(status, isPlayer = false) {
  const chips = [];
  const add = (label, value, color, title) => {
    if (value > 0) chips.push(`<span class="chip" style="--chip:${color}" title="${title}">${label} ${value}</span>`);
  };
  add('☠ Poison', status.poison, '#7dc95e', 'Takes this much damage each turn, then decreases');
  add('▲ Str', status.str, '#f0913c', 'Attacks deal this much extra damage');
  add('▼ Weak', status.weak, '#b48ce0', 'Attacks deal 25% less damage');
  add('▼ Vuln', status.vuln, '#e0654f', 'Takes 50% more attack damage');
  if (isPlayer) {
    add('♥ Regen', status.regen, '#e87aa8', 'Heals this much each turn');
    add('✦ Thorns', status.thorns, '#7dc95e', 'Attackers take this much damage back');
  }
  return chips.length ? `<div class="chips">${chips.join('')}</div>` : '';
}

export function hudHtml(run) {
  const cls = CLASSES[run.classId];
  const floor = run.nodeId === null ? 0
    : run.map.nodes.find(n => n.id === run.nodeId).floor + 1;
  const relics = run.relics.map(id =>
    `<span class="relic-icon" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${iconSvg(RELICS[id].icon, '#f0d13c', 22)}</span>`).join('');
  const potions = run.potions.map((id, i) => id
    ? `<button class="potion" data-act="potion" data-arg="${i}" title="${esc(POTIONS[id].name)} — ${esc(POTIONS[id].text)}">${iconSvg(POTIONS[id].icon, '#7dd8e8', 22)}</button>`
    : `<span class="potion potion-empty" title="Empty potion slot">·</span>`).join('');
  return `<header class="hud">
    <div class="hud-brand">${iconSvg('bell', '#39c2d7', 26)}<b>${GAME_TITLE}</b></div>
    <div class="hud-hero" style="--cls:${cls.color}">${esc(cls.name)} · A${run.ascension}</div>
    <div class="hud-hp">♥ ${hpBar(run.hp, run.maxHp, 'hpbar-hud')}</div>
    <div class="hud-stat" title="Gold">◈ ${run.gold}</div>
    <div class="hud-stat" title="Act and floor">Act ${run.act} · Floor ${floor}/15</div>
    <button class="hud-btn" data-act="overlay" data-arg="deck" title="View deck (D)">🂡 Deck ${run.deck.length}</button>
    <button class="hud-btn" data-act="overlay" data-arg="map" title="View map (M)">Map</button>
    <button class="hud-btn" data-act="overlay" data-arg="help" title="How to play (H)">?</button>
    <button class="hud-btn" data-act="mute" title="Toggle sound">${isMuted() ? '🔇' : '🔊'}</button>
    <div class="hud-relics" title="Relics">${relics}</div>
    <div class="hud-potions">${potions}</div>
    <div class="hud-stat hud-score" title="Current score">Score ${scoreRun(run)}</div>
    <div class="hud-seed" title="Run seed">seed ${esc(run.seed)}</div>
  </header>`;
}

function footerHtml() {
  return `<footer class="scope-footer">${SCOPE_LINE} · keyboard: 1–9 play card · E end turn · D deck · M map</footer>`;
}

// ---------------- Title ----------------
export function titleHtml(app) {
  const { title } = app;
  const classCards = Object.values(CLASSES).map(cls => `
    <div class="class-card ${title.classId === cls.id ? 'class-selected' : ''}"
      data-act="pick-class" data-arg="${cls.id}" style="--cls:${cls.color}">
      <div class="class-hero">${heroSvg(cls.id, cls.color, 118)}</div>
      <h3>${cls.name}</h3><div class="class-title">${cls.title}</div>
      <p>${cls.blurb}</p>
      <div class="class-stats">♥ ${cls.hp} HP · ⚡ ${cls.energy} energy · ${cls.deck.length} starting cards</div>
      <div class="class-relic">${iconSvg(RELICS[cls.starterRelic].icon, '#f0d13c', 18)}
        ${RELICS[cls.starterRelic].name}: ${RELICS[cls.starterRelic].text}</div>
    </div>`).join('');
  const meta = app.meta;
  return `<div class="screen title-screen">
    <div class="title-bell">${iconSvg('bell', '#39c2d7', 64)}</div>
    <h1 class="game-title">${GAME_TITLE}</h1>
    <div class="game-subtitle">${GAME_SUBTITLE}</div>
    <p class="title-pitch">Climb three drowned acts on a branching map. Build a deck from
      ${CARD_COUNT} cards, read enemy intents, spend energy wisely — and take the Hollow King's crown.</p>
    <div class="class-row">${classCards}</div>
    <div class="title-controls">
      <label>Ascension
        <select id="ascension-select">${ASCENSIONS.map((label, i) =>
          `<option value="${i}" ${title.ascension === i ? 'selected' : ''} ${i > meta.ascensionUnlocked ? 'disabled' : ''}>${label}${i > meta.ascensionUnlocked ? ' (locked)' : ''}</option>`).join('')}
        </select></label>
      <label>Seed <input id="seed-input" value="${esc(title.seed)}" maxlength="24"></label>
      <button class="btn" data-act="daily-seed">Daily seed</button>
      <button class="btn btn-big" data-act="start-run">▶ Begin the climb</button>
      <button class="btn" data-act="overlay" data-arg="help">How to play</button>
    </div>
    <div class="title-meta">Runs ${meta.runs} · Victories ${meta.wins} · Best score ${meta.bestScore}
      · Highest act ${meta.bestAct} · Ascension unlocked ${meta.ascensionUnlocked}</div>
    ${footerHtml()}
  </div>`;
}

// ---------------- Map ----------------
export function mapHtml(run, interactive = true) {
  const act = ACTS[run.act - 1];
  const reachable = new Set(interactive ? reachableNext(run.map, run.nodeId) : []);
  const W = 640, H = 488, padX = 56, padY = 30;
  const pos = node => ({
    x: (node.width === 1 ? W / 2 : padX + (node.col / (node.width - 1)) * (W - padX * 2))
      + ((node.id * 37) % 25) - 12,
    y: H - padY - (node.floor / (run.map.floors - 1)) * (H - padY * 2),
  });
  let paths = '';
  for (const node of run.map.nodes) {
    const a = pos(node);
    for (const link of node.links) {
      const b = pos(run.map.nodes.find(n => n.id === link));
      const traveled = node.visited && run.map.nodes.find(n => n.id === link).visited;
      const open = reachable.has(link) && node.id === run.nodeId;
      paths += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"
        class="map-path ${traveled ? 'path-traveled' : ''} ${open ? 'path-open' : ''}"/>`;
    }
  }
  const nodes = run.map.nodes.map(node => {
    const p = pos(node), type = NODE_TYPES[node.type];
    const isCurrent = node.id === run.nodeId;
    const isReachable = reachable.has(node.id);
    return `<button class="map-node ${node.visited ? 'node-visited' : ''} ${isCurrent ? 'node-current' : ''}
        ${isReachable ? 'node-reachable' : ''} node-${node.type}"
      style="left:${p.x}px;top:${p.y}px;--node:${type.color}"
      ${isReachable ? `data-act="travel" data-arg="${node.id}"` : 'disabled'}
      title="Floor ${node.floor + 1}: ${type.label}${isCurrent ? ' (you are here)' : ''}">${type.icon}</button>`;
  }).join('');
  const counts = countByType(run.map);
  const legend = Object.entries(NODE_TYPES).map(([key, t]) =>
    `<div class="legend-row"><span style="color:${t.color}">${t.icon}</span> ${t.label} ×${counts[key] || 0}</div>`).join('');
  const s = run.stats;
  const checklist = [
    run.act > 1 ? [`Slay the Act ${run.act - 1} boss`, s.bosses >= run.act - 1]
      : ['Reach the Act 1 boss (floor 15)', false],
    ['Slay an elite for a relic', s.elites > 0],
    ['Hold 5 relics', run.relics.length >= 5],
    ['Upgrade 3 cards', run.deck.filter(c => c.up).length >= 3],
    ['Grow the deck to 20 cards', run.deck.length >= 20],
    ['Take the Hollow King\u2019s crown', run.won],
  ].map(([label, done]) => `<div class="check-row ${done ? 'check-done' : ''}">${done ? '☑' : '☐'} ${label}</div>`).join('');
  return `<div class="screen map-screen">
    ${hudHtml(run)}
    <div class="map-layout">
      <div class="map-panel">
        <h2>Act ${run.act} — ${act.name}</h2>
        <div class="map-blurb">${act.blurb}</div>
        <div class="map-board" style="width:${W}px;height:${H}px">
          <svg width="${W}" height="${H}" class="map-svg">${paths}</svg>${nodes}
          <div class="map-boss-label">♛ BOSS — floor 15</div>
        </div>
        <div class="map-hint">${run.nodeId === null
          ? 'Choose a starting room on floor 1. Every road ends at the boss.'
          : 'Choose your next room. Glowing rooms are reachable; the gold trail is the road you took.'}</div>
      </div>
      <aside class="side-panel">
        <h3>Rooms in this act</h3>${legend}
        <h3>Run checklist</h3>${checklist}
        <h3>Run so far</h3>
        <div class="stat-grid">
          <span>Floors cleared</span><b>${s.floorsCleared}</b>
          <span>Kills</span><b>${s.kills}</b>
          <span>Elites slain</span><b>${s.elites}</b>
          <span>Bosses slain</span><b>${s.bosses}</b>
          <span>Cards played</span><b>${s.cardsPlayed}</b>
          <span>Damage dealt</span><b>${s.damageDealt}</b>
          <span>Gold earned</span><b>${s.goldEarned}</b>
          <span>Time</span><b>${fmtTime(Date.now() - run.startedAt)}</b>
        </div>
        <h3>Journal</h3>
        <div class="journal">${run.log.slice(-4).map(l => `<div>${esc(l)}</div>`).join('')}</div>
      </aside>
    </div>
    ${footerHtml()}
  </div>`;
}

// ---------------- Combat ----------------
export function combatHtml(run) {
  const c = run.combat, cls = CLASSES[run.classId];
  const act = ACTS[run.act - 1];
  const enemies = c.enemies.map((enemy, i) => {
    const selected = c.selectedUid !== null;
    return `<div class="enemy ${enemy.dead ? 'enemy-dead' : ''} ${selected && !enemy.dead ? 'enemy-targetable' : ''}"
        ${!enemy.dead ? `data-act="target" data-arg="${i}"` : ''}
        title="${esc(enemy.name)} — ${esc(intentText(enemy.intent, enemy))}">
      <div class="intent intent-${enemy.intent.kind}">${intentLabel(enemy.intent, enemy)}</div>
      <div class="enemy-art">${creatureSvg(enemy.shape, enemy.color, enemy.boss ? 158 : enemy.elite ? 136 : 118)}</div>
      <div class="enemy-name">${enemy.boss ? '♛ ' : enemy.elite ? '☠ ' : ''}${esc(enemy.name)}</div>
      ${hpBar(enemy.hp, enemy.maxHp)}
      <div class="enemy-meta">${enemy.block > 0 ? `<span class="chip" style="--chip:#4b9ad8">🛡 ${enemy.block}</span>` : ''}
        ${statusChips(enemy.status)}</div>
      ${c.floaters.filter(f => f.target === enemy.name).slice(-3)
        .map(f => `<div class="floater floater-${f.cls}">${esc(f.text)}</div>`).join('')}
    </div>`;
  }).join('');
  const hand = c.hand.map((inst, i) => {
    const playable = canPlay(run, inst);
    const angle = (i - (c.hand.length - 1) / 2) * 4;
    return `<div class="hand-slot" style="transform:rotate(${angle}deg) translateY(${Math.abs(angle) * 1.6}px)">
      ${cardHtml(inst, { act: 'play-card', arg: inst.uid, playable,
        disabled: !playable, selected: c.selectedUid === inst.uid, keyHint: i < 9 ? i + 1 : '' })}
    </div>`;
  }).join('');
  const powers = c.powers.length
    ? `<div class="powers">${c.powers.map(p => `<span class="chip" style="--chip:#b48ce0">✦ ${p.replace(/\d$/, '')}</span>`).join('')}</div>` : '';
  return `<div class="screen combat-screen" style="--sky1:${act.sky[0]};--sky2:${act.sky[1]};--sky3:${act.sky[2]}">
    ${hudHtml(run)}
    <div class="arena">
      <div class="hero-side">
        <div class="hero-art">${heroSvg(run.classId, cls.color, 132)}</div>
        <div class="enemy-name" style="color:${cls.color}">${cls.name}</div>
        ${hpBar(run.hp, run.maxHp)}
        <div class="enemy-meta">${c.block > 0 ? `<span class="chip" style="--chip:#4b9ad8">🛡 ${c.block} Block</span>` : ''}
          ${statusChips(c.status, true)}</div>
        ${powers}
        ${c.floaters.filter(f => f.target === 'player').slice(-3)
          .map(f => `<div class="floater floater-${f.cls}">${esc(f.text)}</div>`).join('')}
      </div>
      <div class="enemy-side">${enemies}</div>
      <aside class="combat-log">
        <h3>Turn ${c.turn} · ${c.kind === 'boss' ? 'BOSS' : c.kind === 'elite' ? 'ELITE' : 'Battle'}</h3>
        <div class="log-lines">${c.log.slice(-9).map(l => `<div>${esc(l)}</div>`).join('')}</div>
        <div class="combat-counters">
          <span>Deck ${run.deck.length}</span><span>Relics ${run.relics.length}</span>
          <span>Potions ${run.potions.filter(Boolean).length}/3</span><span>Kills ${run.stats.kills}</span>
        </div>
      </aside>
    </div>
    <div class="combat-bottom">
      <div class="pile pile-draw" title="Draw pile">🂠<b>${c.drawPile.length}</b><span>Draw</span></div>
      <div class="energy-orb" title="Energy">${c.energy}<span>/${c.maxEnergy}</span></div>
      <div class="hand">${hand || '<div class="hand-empty">No cards in hand — end your turn.</div>'}</div>
      <div class="pile pile-discard" title="Discard pile">🂡<b>${c.discard.length}</b><span>Discard</span></div>
      <div class="pile pile-exhaust" title="Exhaust pile">✦<b>${c.exhaust.length}</b><span>Exhaust</span></div>
      <button class="btn btn-endturn" data-act="end-turn">End Turn<br><small>(E)</small></button>
    </div>
    <div class="combat-hint">${c.selectedUid !== null
      ? 'Choose a target enemy — or click the card again to cancel.'
      : 'Click a glowing card to play it. Enemy intent icons show what happens after your turn.'}</div>
    ${footerHtml()}
  </div>`;
}

// ---------------- Reward / treasure ----------------
export function rewardHtml(run) {
  const r = run.reward;
  const title = r.kind === 'boss' ? '♛ Boss slain!' : r.kind === 'elite' ? '☠ Elite slain!'
    : r.kind === 'treasure' ? '★ Treasure!' : 'Victory!';
  return `<div class="screen panel-screen">
    ${hudHtml(run)}
    <div class="center-panel reward-panel">
      <h2>${title}</h2>
      <p class="panel-sub">Spoils of floor ${run.stats.floorsCleared} · Act ${run.act} of 3 ·
        Score ${scoreRun(run)}</p>
      <div class="reward-row">
        ${!r.goldTaken ? `<button class="reward-item" data-act="take-gold">${iconSvg('coin', '#f0d13c', 40)}<b>${r.gold} Gold</b><span>take</span></button>` : ''}
        ${r.potion && !r.potionTaken ? `<button class="reward-item" data-act="take-potion">${iconSvg(POTIONS[r.potion].icon, '#7dd8e8', 40)}<b>${POTIONS[r.potion].name}</b><span>${POTIONS[r.potion].text}</span></button>` : ''}
        ${r.relic && !r.relicTaken ? `<button class="reward-item reward-relic" data-act="take-relic">${iconSvg(RELICS[r.relic].icon, '#f0d13c', 40)}<b>${RELICS[r.relic].name}</b><span>${RELICS[r.relic].text}</span></button>` : ''}
      </div>
      ${!r.cardTaken ? `<h3>Add a card to your deck (${run.deck.length} cards)</h3>
        <div class="card-row">${r.cards.map(inst =>
          cardHtml(inst, { act: 'take-card', arg: inst.uid, playable: true })).join('')}</div>
        <button class="btn" data-act="skip-card">Skip card (+10 gold)</button>`
        : '<p class="panel-sub">Card added to your deck.</p>'}
      <div><button class="btn btn-big" data-act="leave-reward">Continue the climb →</button></div>
    </div>
    ${footerHtml()}
  </div>`;
}

// ---------------- Shop ----------------
export function shopHtml(run) {
  const shop = run.shop;
  return `<div class="screen panel-screen">
    ${hudHtml(run)}
    <div class="center-panel shop-panel">
      <h2>◈ The Drowned Market</h2>
      <p class="panel-sub">"Everything washed up eventually, friend. Even you." · You have ◈ ${run.gold} gold</p>
      <h3>Cards</h3>
      <div class="card-row">${shop.cards.map((item, i) => item.sold
        ? '<div class="card card-sold">SOLD</div>'
        : cardHtml(item.inst, { act: 'buy-card', arg: i, price: item.price,
            disabled: run.gold < item.price, playable: run.gold >= item.price })).join('')}</div>
      <div class="shop-columns">
        <div><h3>Relics</h3>${shop.relics.map((item, i) => `
          <button class="shop-item" data-act="buy-relic" data-arg="${i}" ${item.sold || run.gold < item.price ? 'disabled' : ''}>
            ${iconSvg(RELICS[item.id].icon, '#f0d13c', 30)}
            <span><b>${RELICS[item.id].name}</b><small>${RELICS[item.id].text}</small></span>
            <b>${item.sold ? 'SOLD' : '◈ ' + item.price}</b></button>`).join('') || '<p>Sold out.</p>'}</div>
        <div><h3>Potions & services</h3>${shop.potions.map((item, i) => `
          <button class="shop-item" data-act="buy-potion" data-arg="${i}" ${item.sold || run.gold < item.price ? 'disabled' : ''}>
            ${iconSvg(POTIONS[item.id].icon, '#7dd8e8', 30)}
            <span><b>${POTIONS[item.id].name}</b><small>${POTIONS[item.id].text}</small></span>
            <b>${item.sold ? 'SOLD' : '◈ ' + item.price}</b></button>`).join('')}
          <button class="shop-item" data-act="buy-remove" ${shop.removeUsed || run.gold < shop.removePrice ? 'disabled' : ''}>
            ${iconSvg('dagger', '#e0654f', 30)}
            <span><b>Card removal</b><small>Remove a random card from your deck (${run.deck.length} cards)</small></span>
            <b>${shop.removeUsed ? 'USED' : '◈ ' + shop.removePrice}</b></button>
        </div>
      </div>
      <button class="btn btn-big" data-act="leave-shop">Leave the market →</button>
    </div>
    ${footerHtml()}
  </div>`;
}

// ---------------- Rest / Event ----------------
export function restHtml(run) {
  const healAmt = Math.round(run.maxHp * 0.3);
  return `<div class="screen panel-screen">
    ${hudHtml(run)}
    <div class="center-panel">
      <div class="panel-icon">${iconSvg('flame', '#f0913c', 72)}</div>
      <h2>♨ A Dry Alcove</h2>
      <p class="panel-sub">For once, the water stops at the threshold. Your lantern steadies.
        HP ${run.hp}/${run.maxHp} · Deck ${run.deck.length} cards · ${run.deck.filter(c => c.up).length} upgraded</p>
      <div class="choice-row">
        <button class="choice-card" data-act="rest-heal">${iconSvg('heart', '#e87aa8', 44)}
          <b>Rest</b><span>Heal ${healAmt} HP (30% of max)</span></button>
        <button class="choice-card" data-act="rest-upgrade">${iconSvg('hammer', '#f0d13c', 44)}
          <b>Smith</b><span>Upgrade a random card in your deck</span></button>
        <button class="choice-card" data-act="rest-dig">${iconSvg('compass', '#39c2d7', 44)}
          <b>Dig</b><span>Search the silt: find a potion or gold</span></button>
      </div>
    </div>
    ${footerHtml()}
  </div>`;
}

export function eventHtml(run) {
  const ev = run.event;
  return `<div class="screen panel-screen">
    ${hudHtml(run)}
    <div class="center-panel">
      <div class="panel-icon">${iconSvg(ev.icon, '#b48ce0', 72)}</div>
      <h2>? ${esc(ev.title)}</h2>
      <p class="event-body">${esc(ev.body)}</p>
      <div class="choice-row">${ev.choices.map((choice, i) => `
        <button class="choice-card" data-act="event-choice" data-arg="${i}">
          <b>${esc(choice.label)}</b><span>${esc(choice.hint)}</span></button>`).join('')}
      </div>
      <p class="panel-sub">Events remember: choices set flags that change later rooms and the ending.</p>
    </div>
    ${footerHtml()}
  </div>`;
}

export function eventResultHtml(run, text) {
  return `<div class="screen panel-screen">
    ${hudHtml(run)}
    <div class="center-panel">
      <div class="panel-icon">${iconSvg(run.event.icon, '#b48ce0', 64)}</div>
      <h2>${esc(run.event.title)}</h2>
      <p class="event-body">${esc(text)}</p>
      <button class="btn btn-big" data-act="leave-event">Continue the climb →</button>
    </div>
    ${footerHtml()}
  </div>`;
}

// ---------------- Endings ----------------
export function endingHtml(run) {
  const s = run.stats, cls = CLASSES[run.classId];
  const flags = [];
  if (run.flags.namedReflection) flags.push('You gave your reflection a name, and it let you pass.');
  if (run.flags.bowedToReflection) flags.push('Your reflection still has your gold. And your dignity.');
  if (run.flags.refusedTax) flags.push('The King\u2019s ledger still holds your name, unpaid.');
  if (run.flags.readLogbook) flags.push('The captain\u2019s logbook served you well.');
  const rows = [
    ['Class / Ascension', `${cls.name} · A${run.ascension}`],
    ['Seed', run.seed],
    ['Act reached', `${run.act} — ${ACTS[run.act - 1].name}`],
    ['Floors cleared', s.floorsCleared],
    ['Kills / Elites / Bosses', `${s.kills} / ${s.elites} / ${s.bosses}`],
    ['Deck size / upgraded', `${run.deck.length} / ${run.deck.filter(c => c.up).length}`],
    ['Relics held', run.relics.length],
    ['Cards played / turns', `${s.cardsPlayed} / ${s.turns}`],
    ['Damage dealt / taken', `${s.damageDealt} / ${s.damageTaken}`],
    ['Gold earned / left', `${s.goldEarned} / ${run.gold}`],
    ['Events seen / rests / shops', `${s.eventsSeen} / ${s.rests} / ${s.shopsVisited}`],
    ['Time', fmtTime(Date.now() - run.startedAt)],
    ['FINAL SCORE', scoreRun(run)],
  ].map(([k, v]) => `<div class="stat-row"><span>${k}</span><b>${v}</b></div>`).join('');
  return `<div class="screen panel-screen ending-screen">
    <div class="center-panel">
      <div class="panel-icon">${iconSvg(run.won ? 'crown' : 'bell', run.won ? '#f0d13c' : '#39c2d7', 80)}</div>
      <h2>${run.won ? '♛ THE CROWN IS YOURS' : 'The tide takes another climber'}</h2>
      <p class="event-body">${run.won
        ? 'The Hollow King folds like a wet map. Above the spire, for the first time in a century, the bells ring dry.'
        : `The ${cls.name} sinks beneath ${ACTS[run.act - 1].name}. The deck scatters like startled gulls — but every run teaches the tide something.`}</p>
      ${flags.length ? `<p class="event-body">${flags.join(' ')}</p>` : ''}
      <div class="ending-stats">${rows}</div>
      <div class="relic-strip">${run.relics.map(id =>
        `<span title="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${iconSvg(RELICS[id].icon, '#f0d13c', 30)}</span>`).join('')}</div>
      <button class="btn btn-big" data-act="back-title">New run</button>
      <button class="btn" data-act="same-seed">Retry seed ${esc(run.seed)}</button>
    </div>
    ${footerHtml()}
  </div>`;
}

// ---------------- Overlays ----------------
export function overlayHtml(app) {
  const { run, overlay } = app;
  if (!overlay) return '';
  let body = '';
  if (overlay === 'help') {
    body = `<h2>How to play ${GAME_TITLE}</h2>
      <div class="help-grid">
        <div><h3>The climb</h3><p>Three acts of 15 floors. Pick a glowing room on the map:
          ⚔ battle, ☠ elite (relic reward), ? event, ♨ rest, ◈ shop, ★ treasure, ♛ boss.
          Beat the Act 3 boss to take the crown. Death ends the run — that is the roguelike deal.</p></div>
        <div><h3>Combat</h3><p>Each turn: draw 5, gain ⚡ energy. Click a card to play it;
          attacks then ask for a target. The icon above each enemy is its <b>intent</b> —
          ⚔ attack, 🛡 defend, ▲ buff, ▼ debuff, ✦ hex. Block absorbs damage and expires
          each turn. Poison ticks through Block. Vulnerable = +50% damage taken,
          Weak = −25% damage dealt, Strength adds to every hit.</p></div>
        <div><h3>Deckbuilding</h3><p>After battles, add 1 of 3 cards (or skip for gold).
          Thin decks cycle faster: remove weak cards at shops and events, upgrade at rests.
          Relics bend the rules; potions are one-shot saves. Curses clog your hand — purge them.</p></div>
        <div><h3>Keys</h3><p>1–9 play/select a card · E end turn · D deck · M map · H help · Esc close.
          Every run is seeded: share the seed word and a friend climbs the identical spire.</p></div>
      </div>`;
  } else if (overlay === 'deck' && run) {
    const sorted = run.deck.slice().sort((a, b) =>
      CARDS[a.id].name.localeCompare(CARDS[b.id].name));
    const byType = {};
    for (const inst of run.deck) byType[CARDS[inst.id].type] = (byType[CARDS[inst.id].type] || 0) + 1;
    body = `<h2>Your deck — ${run.deck.length} cards</h2>
      <p class="panel-sub">${Object.entries(byType).map(([t, n]) => `${t} ×${n}`).join(' · ')}
        · ${run.deck.filter(c => c.up).length} upgraded · average cost
        ${(run.deck.reduce((sum, c) => sum + CARDS[c.id].cost, 0) / Math.max(1, run.deck.length)).toFixed(2)}</p>
      <div class="deck-grid">${sorted.map(inst => cardHtml(inst, { small: true })).join('')}</div>`;
  } else if (overlay === 'map' && run) {
    body = `<h2>Act ${run.act} — ${ACTS[run.act - 1].name}</h2>` +
      mapHtml(run, false).match(/<div class="map-board"[\s\S]*?<div class="map-hint">/)?.[0].replace('<div class="map-hint">', '') ;
  }
  return `<div class="overlay" data-act="overlay" data-arg="">
    <div class="overlay-panel">${body}
      <button class="btn" data-act="overlay" data-arg="">Close (Esc)</button></div></div>`;
}

export function renderApp(app) {
  const { run } = app;
  let html;
  if (!run) html = titleHtml(app);
  else if (run.screen === 'map') html = mapHtml(run);
  else if (run.screen === 'combat') html = combatHtml(run);
  else if (run.screen === 'reward') html = rewardHtml(run);
  else if (run.screen === 'shop') html = shopHtml(run);
  else if (run.screen === 'rest') html = restHtml(run);
  else if (run.screen === 'event') html = eventHtml(run);
  else if (run.screen === 'event-result') html = eventResultHtml(run, app.eventResult || '');
  else if (run.screen === 'ending') html = endingHtml(run);
  else html = titleHtml(app);
  return html + overlayHtml(app);
}
