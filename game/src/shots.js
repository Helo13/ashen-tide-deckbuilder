// Screenshot staging: builds honest mid/late-run states through the real game systems
// (real map, real combat, real shop stock) so screenshots show the game at its fullest.
import { newRun, cardInstance, makeShop, battleRewards } from './state.js';
import { startCombat } from './combat.js';
import { generateMap } from './map.js';
import { ACTS } from './config.js';

function richRun(seed, act) {
  const run = newRun(seed, 'oracle', 2);
  run.act = act;
  run.map = generateMap(run.rng, ACTS[act - 1].floors);
  run.maxHp = 78; run.hp = act === 3 ? 41 : 52;
  run.gold = act === 3 ? 486 : 342;
  run.deck = [
    'strike', 'strike', 'guard', 'guard', 'undertow', 'foresight', 'riptide', 'drown',
    'glassveil', 'prophecy', 'fatedcut', 'echo', 'twinfangs', 'sweep', 'bulwark',
    'expose', 'secondwind', 'venomdart', 'aegis', 'sunder', 'meditate', 'doom',
    'xstrike', 'adrenal',
  ].map((id, i) => cardInstance(id, i % 3 === 0));
  run.relics = ['tideglass', 'anchor', 'gullfeather', 'mirrorchip', 'bellclapper',
    'glassdagger', 'oldcompass'];
  if (act === 3) run.relics.push('secondbell', 'stormlantern');
  run.potions = ['fire', 'energy', 'regen'];
  run.stats = { floorsCleared: (act - 1) * 15 + 9, kills: act === 3 ? 41 : 23,
    elites: act === 3 ? 5 : 3, bosses: act - 1, cardsPlayed: act === 3 ? 214 : 118,
    damageDealt: act === 3 ? 1893 : 964, damageTaken: 312, goldEarned: 1180,
    turns: act === 3 ? 96 : 54, potionsUsed: 6, eventsSeen: 5, rests: 4, shopsVisited: 3 };
  run.log = [
    'Act 1 boss slain: King of the Sunken Stair.',
    'Relic gained: Bell Clapper.',
    'The Mirror Duelist: you gave your reflection a name.',
    'Bought Doom Bell for 148 gold.',
    'Smithed Drown+ at the rest site.',
  ];
  run.flags.namedReflection = true;
  run.startedAt = Date.now() - (act === 3 ? 47 : 26) * 60 * 1000;
  // Walk a real path up the map so the gold trail is genuine.
  let node = run.map.rows[0][1] || run.map.rows[0][0];
  const targetFloor = act === 3 ? 13 : 8;
  while (node.floor < targetFloor) {
    node.visited = true;
    const nextId = node.links[Math.min(1, node.links.length - 1)];
    node = run.map.nodes.find(n => n.id === nextId);
  }
  node.visited = true;
  run.nodeId = node.id;
  return run;
}

function stageCombat(run, kind, enemyIds, handIds) {
  startCombat(run, kind, enemyIds);
  const c = run.combat;
  c.turn = kind === 'boss' ? 6 : 4;
  c.hand = handIds.map((id, i) => cardInstance(id, i % 2 === 0));
  c.drawPile = c.drawPile.slice(0, Math.max(0, run.deck.length - handIds.length - 3));
  c.discard = run.deck.slice(0, 3).map(inst => ({ ...inst }));
  c.energy = 4; c.maxEnergy = 4;
  c.block = 14;
  c.status.str = 2; c.status.thorns = 3; c.status.regen = 2;
  c.powers = ['prophecy', 'fortify'];
  c.log = [
    `${c.enemies.map(e => e.name).join(' and ')} ${c.enemies.length > 1 ? 'block' : 'blocks'} the way upward!`,
    'Played Prophecy. Prophecy takes hold.',
    'Mirror Chip: all enemies Vulnerable.',
    'Played Drown+ — 13 damage, 9 Poison.',
    'Bell Clapper rings — draw 1.',
    'Enemy intent: heavy attack incoming. Block up!',
  ];
  return c;
}

export function stageShot(app, shot, seed) {
  if (shot === 'map') {
    app.run = richRun(seed, 2);
    app.run.screen = 'map';
  } else if (shot === 'shop') {
    app.run = richRun(seed, 2);
    app.run.shop = makeShop(app.run);
    app.run.screen = 'shop';
  } else if (shot === 'boss') {
    app.run = richRun(seed, 3);
    const c = stageCombat(app.run, 'boss', ['hollowking'],
      ['maelstrom', 'drown', 'echo', 'glassveil', 'doom', 'fatedcut', 'stillwater']);
    const boss = c.enemies[0];
    boss.hp = 187; boss.block = 12;
    boss.status.poison = 9; boss.status.vuln = 2; boss.status.str = 3;
    boss.intent = { kind: 'attack', dmg: 20 };
    app.run.screen = 'combat';
  } else { // combat (cover)
    app.run = richRun(seed, 2);
    const c = stageCombat(app.run, 'elite', ['glassknight', 'mirrorself', 'prismjelly'],
      ['riptide', 'drown', 'glassveil', 'echo', 'sunder', 'venomdart', 'aegis']);
    c.enemies[0].hp = 48; c.enemies[0].block = 10; c.enemies[0].status.vuln = 2;
    c.enemies[0].intent = { kind: 'attack', dmg: 14 };
    c.enemies[1].hp = 39; c.enemies[1].status.poison = 6; c.enemies[1].status.weak = 1;
    c.enemies[1].intent = { kind: 'defend', block: 14 };
    c.enemies[2].hp = 31; c.enemies[2].status.poison = 4;
    c.enemies[2].intent = { kind: 'attack', dmg: 5, hits: 3 };
    app.run.screen = 'combat';
  }
  app.overlay = null;
}
