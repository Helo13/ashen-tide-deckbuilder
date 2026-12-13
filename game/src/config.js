// Ashen Tide — global tuning: acts, classes, ascension, scoring.
export const GAME_TITLE = 'ASHEN TIDE';
export const GAME_SUBTITLE = 'a roguelike deckbuilder of the drowned spire';

export const ACTS = [
  { n: 1, name: 'The Sunken Stair', floors: 15, hue: '#2e7d8c', sky: ['#0b2233', '#123a4d', '#1b5a6b'],
    blurb: 'Flooded steps, silt-ghosts, and bells that ring underwater.' },
  { n: 2, name: 'The Glass Reef', floors: 15, hue: '#8c5aa8', sky: ['#1c1030', '#33204f', '#4d2a63'],
    blurb: 'A reef of mirrors where every reflection fights back.' },
  { n: 3, name: 'The Hollow Crown', floors: 15, hue: '#b8543f', sky: ['#2b0f0c', '#471a12', '#6b2a18'],
    blurb: 'The drowned king still deals the cards. Take his crown.' },
];

export const CLASSES = {
  oracle: {
    id: 'oracle', name: 'Silt Oracle', title: 'seer of drowned futures', hp: 75, energy: 3,
    color: '#39c2d7', glyph: 'eye',
    blurb: 'Reads the tide before it turns. Draws deep, poisons patiently, and always knows the next card.',
    starterRelic: 'tideglass',
    deck: ['strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'guard', 'undertow', 'foresight'],
  },
  warden: {
    id: 'warden', name: 'Cinder Warden', title: 'keeper of the last lantern', hp: 89, energy: 3,
    color: '#f0913c', glyph: 'flame',
    blurb: 'Burns bright and hits harder. Strength stacks, block bites back, and nothing survives the third bell.',
    starterRelic: 'emberheart',
    deck: ['strike', 'strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'guard', 'kindling'],
  },
  thorn: {
    id: 'thorn', name: 'Thorn Cartographer', title: 'mapper of roads that bite', hp: 81, energy: 3,
    color: '#7dc95e', glyph: 'thorn',
    blurb: 'Charts a path through briar and bone. Thorns, poison and a deck that grows teeth as it thins.',
    starterRelic: 'briarmap',
    deck: ['strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'guard', 'briarlash', 'survey'],
  },
};

export const ASCENSIONS = [
  'Ascension 0 — the tide as it is',
  'Ascension 1 — enemies +8% HP',
  'Ascension 2 — elites hit +2',
  'Ascension 3 — start with a curse: Waterlogged',
  'Ascension 4 — shops charge +15%',
  'Ascension 5 — bosses gain a second phase surge',
];

export const NODE_TYPES = {
  battle:   { icon: '⚔', label: 'Battle',   color: '#c8d6e0' },
  elite:    { icon: '☠', label: 'Elite',    color: '#f0b13c' },
  event:    { icon: '?', label: 'Event',    color: '#b48ce0' },
  rest:     { icon: '♨', label: 'Rest',     color: '#7dc95e' },
  shop:     { icon: '◈', label: 'Shop',     color: '#f0d13c' },
  treasure: { icon: '★', label: 'Treasure', color: '#39c2d7' },
  boss:     { icon: '♛', label: 'Boss',     color: '#e04f3f' },
};

export const SCORE_WEIGHTS = {
  floor: 40, act: 350, kill: 25, elite: 160, boss: 500, relic: 60,
  cardUpgraded: 30, goldLeft: 1, hpLeft: 6, victory: 1500, ascension: 250,
};

export function scoreRun(run) {
  const s = run.stats, w = SCORE_WEIGHTS;
  return Math.max(0, Math.round(
    s.floorsCleared * w.floor + (run.act - 1) * w.act + s.kills * w.kill +
    s.elites * w.elite + s.bosses * w.boss + run.relics.length * w.relic +
    run.deck.filter(c => c.up).length * w.cardUpgraded +
    run.gold * w.goldLeft + Math.max(0, run.hp) * w.hpLeft +
    (run.won ? w.victory : 0) + run.ascension * w.ascension - s.turns * 2));
}

export function fmtTime(ms) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
