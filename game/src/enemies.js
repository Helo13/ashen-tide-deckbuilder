// Enemy roster: 18 regular foes, 6 elites, 3 act bosses — each with an intent pattern.
// Move kinds: attack {dmg,hits}, defend {block}, buff {str}, debuff {weak|vuln|poison},
// hex {status: card id shuffled into draw pile}, drain {dmg, heal}.
const E = (id, name, act, hp, shape, color, moves, opts = {}) =>
  ({ id, name, act, hp, shape, color, moves, ...opts });

export const ENEMIES = {};
function add(...list) { for (const e of list) ENEMIES[e.id] = e; }

add(
  // Act 1 — The Sunken Stair
  E('siltghost', 'Silt Ghost', 1, [24, 30], 'ghost', '#9fd8e0', [
    { kind: 'attack', dmg: 6 }, { kind: 'debuff', weak: 1 }, { kind: 'attack', dmg: 8 }]),
  E('bellcrab', 'Bell Crab', 1, [30, 38], 'crab', '#d98a4b', [
    { kind: 'defend', block: 8 }, { kind: 'attack', dmg: 7 }, { kind: 'attack', dmg: 4, hits: 2 }]),
  E('drownedacolyte', 'Drowned Acolyte', 1, [26, 32], 'cultist', '#7a9cc4', [
    { kind: 'buff', str: 2 }, { kind: 'attack', dmg: 5 }, { kind: 'attack', dmg: 9 }]),
  E('lanterneel', 'Lantern Eel', 1, [20, 26], 'eel', '#e8d44d', [
    { kind: 'attack', dmg: 3, hits: 3 }, { kind: 'debuff', vuln: 1 }, { kind: 'attack', dmg: 10 }]),
  E('stairwarden', 'Stair Warden', 1, [38, 46], 'golem', '#8a94a0', [
    { kind: 'attack', dmg: 11 }, { kind: 'defend', block: 12 }, { kind: 'attack', dmg: 7, hits: 2 }]),
  E('gullshade', 'Gull Shade', 1, [18, 24], 'bird', '#cfd8dc', [
    { kind: 'attack', dmg: 5, hits: 2 }, { kind: 'hex', status: 'silt' }, { kind: 'attack', dmg: 8 }]),

  // Act 2 — The Glass Reef
  E('mirrorself', 'Mirror Self', 2, [48, 58], 'mirror', '#c9a8e8', [
    { kind: 'attack', dmg: 10 }, { kind: 'defend', block: 14 }, { kind: 'attack', dmg: 6, hits: 2 }, { kind: 'buff', str: 2 }]),
  E('reefserpent', 'Reef Serpent', 2, [44, 54], 'serpent', '#5ec98a', [
    { kind: 'debuff', poison: 3 }, { kind: 'attack', dmg: 12 }, { kind: 'attack', dmg: 6, hits: 2 }]),
  E('glassknight', 'Glass Knight', 2, [58, 68], 'knight', '#a8d8f0', [
    { kind: 'attack', dmg: 14 }, { kind: 'defend', block: 16 }, { kind: 'attack', dmg: 9, hits: 2 }]),
  E('choirhusk', 'Choir Husk', 2, [40, 50], 'husk', '#b48ce0', [
    { kind: 'hex', status: 'wound' }, { kind: 'attack', dmg: 11 }, { kind: 'debuff', weak: 2 }]),
  E('prismjelly', 'Prism Jelly', 2, [36, 46], 'jelly', '#f0a8d8', [
    { kind: 'attack', dmg: 5, hits: 3 }, { kind: 'debuff', vuln: 2 }, { kind: 'attack', dmg: 13 }]),
  E('tidehunter', 'Tide Hunter', 2, [52, 62], 'hunter', '#4ba8a0', [
    { kind: 'attack', dmg: 15 }, { kind: 'buff', str: 3 }, { kind: 'attack', dmg: 8, hits: 2 }]),

  // Act 3 — The Hollow Crown
  E('crownsguard', 'Crown\u2019s Guard', 3, [78, 90], 'knight', '#e0b13c', [
    { kind: 'attack', dmg: 18 }, { kind: 'defend', block: 20 }, { kind: 'attack', dmg: 11, hits: 2 }]),
  E('ashwraith', 'Ash Wraith', 3, [66, 78], 'ghost', '#e08a6b', [
    { kind: 'attack', dmg: 9, hits: 3 }, { kind: 'debuff', weak: 2 }, { kind: 'drain', dmg: 14, heal: 10 }]),
  E('bonecartographer', 'Bone Cartographer', 3, [72, 84], 'skeleton', '#d8d0c0', [
    { kind: 'hex', status: 'regret' }, { kind: 'attack', dmg: 17 }, { kind: 'buff', str: 3 }, { kind: 'attack', dmg: 10, hits: 2 }]),
  E('emberleviathan', 'Ember Leviathan', 3, [92, 106], 'leviathan', '#e04f3f', [
    { kind: 'attack', dmg: 21 }, { kind: 'attack', dmg: 8, hits: 3 }, { kind: 'defend', block: 18 }]),
  E('voidchorister', 'Void Chorister', 3, [62, 74], 'cultist', '#8a6bd8', [
    { kind: 'debuff', vuln: 2 }, { kind: 'attack', dmg: 15 }, { kind: 'hex', status: 'silt' }, { kind: 'attack', dmg: 9, hits: 2 }]),
  E('thornrevenant', 'Thorn Revenant', 3, [80, 92], 'revenant', '#6ba84b', [
    { kind: 'attack', dmg: 14 }, { kind: 'defend', block: 14 }, { kind: 'debuff', poison: 4 }, { kind: 'attack', dmg: 12, hits: 2 }]),

  // Elites (2 per act)
  E('bellkeeper', 'The Bellkeeper', 1, [70, 80], 'golem', '#f0b13c', [
    { kind: 'attack', dmg: 12 }, { kind: 'hex', status: 'silt' }, { kind: 'attack', dmg: 7, hits: 2 }, { kind: 'buff', str: 2 }], { elite: 1 }),
  E('siltmother', 'Silt Mother', 1, [64, 74], 'jelly', '#6bb8c9', [
    { kind: 'debuff', poison: 3 }, { kind: 'attack', dmg: 11 }, { kind: 'defend', block: 14 }, { kind: 'attack', dmg: 6, hits: 2 }], { elite: 1 }),
  E('prismtyrant', 'Prism Tyrant', 2, [112, 126], 'mirror', '#e8a8f0', [
    { kind: 'attack', dmg: 16 }, { kind: 'debuff', vuln: 2 }, { kind: 'attack', dmg: 8, hits: 3 }, { kind: 'buff', str: 3 }], { elite: 1 }),
  E('reefrevenant', 'Reef Revenant', 2, [104, 118], 'revenant', '#4bd8a8', [
    { kind: 'drain', dmg: 15, heal: 12 }, { kind: 'attack', dmg: 11, hits: 2 }, { kind: 'defend', block: 18 }], { elite: 1 }),
  E('ashgeneral', 'Ash General', 3, [150, 168], 'knight', '#f0784b', [
    { kind: 'attack', dmg: 20 }, { kind: 'buff', str: 3 }, { kind: 'attack', dmg: 11, hits: 3 }, { kind: 'defend', block: 22 }], { elite: 1 }),
  E('hollowduchess', 'Hollow Duchess', 3, [136, 154], 'husk', '#d8b8f0', [
    { kind: 'hex', status: 'regret' }, { kind: 'attack', dmg: 18 }, { kind: 'debuff', weak: 2 }, { kind: 'drain', dmg: 16, heal: 14 }], { elite: 1 }),

  // Bosses
  E('drownedking1', 'King of the Sunken Stair', 1, [118, 118], 'king', '#39c2d7', [
    { kind: 'attack', dmg: 13 }, { kind: 'hex', status: 'silt' }, { kind: 'attack', dmg: 8, hits: 2 },
    { kind: 'defend', block: 16 }, { kind: 'buff', str: 2 }, { kind: 'attack', dmg: 18 }], { boss: 1 }),
  E('mirrorqueen', 'The Mirror Queen', 2, [185, 185], 'queen', '#c9a8e8', [
    { kind: 'attack', dmg: 16 }, { kind: 'debuff', vuln: 2 }, { kind: 'attack', dmg: 7, hits: 3 },
    { kind: 'defend', block: 20 }, { kind: 'buff', str: 3 }, { kind: 'attack', dmg: 22 }], { boss: 1 }),
  E('hollowking', 'THE HOLLOW KING', 3, [265, 265], 'king', '#e04f3f', [
    { kind: 'attack', dmg: 20 }, { kind: 'hex', status: 'regret' }, { kind: 'attack', dmg: 10, hits: 3 },
    { kind: 'debuff', weak: 2 }, { kind: 'defend', block: 24 }, { kind: 'buff', str: 3 }, { kind: 'attack', dmg: 28 }], { boss: 1 }),
);

export function enemiesForAct(act, kind) {
  return Object.values(ENEMIES).filter(e => e.act === act &&
    (kind === 'elite' ? e.elite : kind === 'boss' ? e.boss : !e.elite && !e.boss));
}
export const ENEMY_COUNT = Object.keys(ENEMIES).length;

export function intentLabel(move, enemy) {
  const str = enemy.status.str || 0;
  switch (move.kind) {
    case 'attack': return `⚔ ${move.dmg + str}${move.hits > 1 ? `×${move.hits}` : ''}`;
    case 'defend': return `🛡 ${move.block}`;
    case 'buff': return `▲ +${move.str} Str`;
    case 'debuff': return move.weak ? `▼ Weak ${move.weak}` : move.vuln ? `▼ Vuln ${move.vuln}` : `☠ Poison ${move.poison}`;
    case 'hex': return '✦ Hex';
    case 'drain': return `⚔ ${move.dmg + str} drain`;
    default: return '?';
  }
}
export function intentText(move, enemy) {
  const str = enemy.status.str || 0;
  switch (move.kind) {
    case 'attack': return `Intends to attack for ${move.dmg + str}${move.hits > 1 ? ` damage ${move.hits} times` : ' damage'}.`;
    case 'defend': return `Intends to gain ${move.block} Block.`;
    case 'buff': return `Intends to gain ${move.str} Strength.`;
    case 'debuff': return 'Intends to weaken you.';
    case 'hex': return 'Intends to shuffle a curse into your draw pile.';
    case 'drain': return `Intends to drain ${move.dmg + str} HP.`;
    default: return '';
  }
}
