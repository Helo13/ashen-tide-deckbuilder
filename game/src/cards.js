// Card database: 56 cards across 3 classes + shared pool, curses and status cards.
// fx keys are interpreted by combat.js: dmg, hits, aoe, block, draw, energy, poison,
// vuln, weak, str, heal, regen, thorns, exhaust, retain, selfDmg, gold, xCost, blockPerEnemy.
const C = (id, name, cost, type, rarity, cls, icon, text, fx, upText, upFx) =>
  ({ id, name, cost, type, rarity, cls, icon, text, fx, upText, upFx: { ...fx, ...upFx } });

export const CARDS = {};
function add(...cards) { for (const c of cards) CARDS[c.id] = c; }

add(
  // ---- starters ----
  C('strike', 'Strike', 1, 'attack', 'starter', 'any', 'blade', 'Deal 6 damage.', { dmg: 6 }, 'Deal 9 damage.', { dmg: 9 }),
  C('guard', 'Guard', 1, 'skill', 'starter', 'any', 'shield', 'Gain 5 Block.', { block: 5 }, 'Gain 8 Block.', { block: 8 }),
  C('undertow', 'Undertow', 1, 'attack', 'starter', 'oracle', 'wave', 'Deal 4 damage. Apply 3 Poison.', { dmg: 4, poison: 3 }, 'Deal 6 damage. Apply 5 Poison.', { dmg: 6, poison: 5 }),
  C('foresight', 'Foresight', 0, 'skill', 'starter', 'oracle', 'eye', 'Draw 2 cards. Exhaust.', { draw: 2, exhaust: 1 }, 'Draw 3 cards. Exhaust.', { draw: 3 }),
  C('kindling', 'Kindling', 1, 'skill', 'starter', 'warden', 'flame', 'Gain 2 Strength. Exhaust.', { str: 2, exhaust: 1 }, 'Gain 3 Strength. Exhaust.', { str: 3 }),
  C('briarlash', 'Briar Lash', 1, 'attack', 'starter', 'thorn', 'thorn', 'Deal 5 damage. Gain 2 Thorns.', { dmg: 5, thorns: 2 }, 'Deal 7 damage. Gain 3 Thorns.', { dmg: 7, thorns: 3 }),
  C('survey', 'Survey', 0, 'skill', 'starter', 'thorn', 'map', 'Draw 1 card. Gain 1 Energy. Exhaust.', { draw: 1, energy: 1, exhaust: 1 }, 'Draw 2 cards. Gain 1 Energy. Exhaust.', { draw: 2 }),

  // ---- shared commons ----
  C('heavyblow', 'Heavy Blow', 2, 'attack', 'common', 'any', 'hammer', 'Deal 14 damage.', { dmg: 14 }, 'Deal 19 damage.', { dmg: 19 }),
  C('twinfangs', 'Twin Fangs', 1, 'attack', 'common', 'any', 'fangs', 'Deal 4 damage twice.', { dmg: 4, hits: 2 }, 'Deal 6 damage twice.', { dmg: 6 }),
  C('sweep', 'Harbor Sweep', 1, 'attack', 'common', 'any', 'wave', 'Deal 5 damage to ALL enemies.', { dmg: 5, aoe: 1 }, 'Deal 8 damage to ALL enemies.', { dmg: 8 }),
  C('bulwark', 'Bulwark', 2, 'skill', 'common', 'any', 'shield', 'Gain 12 Block.', { block: 12 }, 'Gain 16 Block.', { block: 16 }),
  C('sidestep', 'Sidestep', 0, 'skill', 'common', 'any', 'wind', 'Gain 3 Block. Draw 1 card.', { block: 3, draw: 1 }, 'Gain 5 Block. Draw 1 card.', { block: 5 }),
  C('shove', 'Shove', 1, 'attack', 'common', 'any', 'fist', 'Deal 7 damage. Apply 1 Weak.', { dmg: 7, weak: 1 }, 'Deal 9 damage. Apply 2 Weak.', { dmg: 9, weak: 2 }),
  C('expose', 'Expose', 1, 'skill', 'common', 'any', 'eye', 'Apply 2 Vulnerable.', { vuln: 2 }, 'Apply 3 Vulnerable.', { vuln: 3 }),
  C('secondwind', 'Second Wind', 1, 'skill', 'common', 'any', 'wind', 'Draw 2 cards.', { draw: 2 }, 'Draw 3 cards.', { draw: 3 }),
  C('venomdart', 'Venom Dart', 0, 'attack', 'common', 'any', 'dart', 'Apply 4 Poison.', { poison: 4 }, 'Apply 6 Poison.', { poison: 6 }),
  C('ironstance', 'Iron Stance', 1, 'skill', 'common', 'any', 'shield', 'Gain 6 Block. Retain.', { block: 6, retain: 1 }, 'Gain 9 Block. Retain.', { block: 9 }),
  C('bloodprice', 'Blood Price', 0, 'skill', 'common', 'any', 'drop', 'Lose 3 HP. Gain 2 Energy. Exhaust.', { selfDmg: 3, energy: 2, exhaust: 1 }, 'Lose 3 HP. Gain 3 Energy. Exhaust.', { energy: 3 }),
  C('pickpocket', 'Pickpocket', 1, 'attack', 'common', 'any', 'coin', 'Deal 6 damage. Gain 8 Gold.', { dmg: 6, gold: 8 }, 'Deal 8 damage. Gain 14 Gold.', { dmg: 8, gold: 14 }),

  // ---- oracle ----
  C('riptide', 'Riptide', 1, 'attack', 'common', 'oracle', 'wave', 'Deal 8 damage. Draw 1 card.', { dmg: 8, draw: 1 }, 'Deal 11 damage. Draw 1 card.', { dmg: 11 }),
  C('drown', 'Drown', 2, 'attack', 'uncommon', 'oracle', 'wave', 'Deal 10 damage. Apply 6 Poison.', { dmg: 10, poison: 6 }, 'Deal 13 damage. Apply 9 Poison.', { dmg: 13, poison: 9 }),
  C('glassveil', 'Glass Veil', 1, 'skill', 'uncommon', 'oracle', 'mirror', 'Gain 4 Block per enemy.', { blockPerEnemy: 4 }, 'Gain 6 Block per enemy.', { blockPerEnemy: 6 }),
  C('prophecy', 'Prophecy', 1, 'power', 'uncommon', 'oracle', 'eye', 'At the start of your turn, draw 1 extra card.', { power: 'prophecy' }, 'Draw 1 extra card each turn. Draw 1 now.', { power: 'prophecy', draw: 1 }),
  C('maelstrom', 'Maelstrom', 3, 'attack', 'rare', 'oracle', 'storm', 'Deal 9 damage to ALL enemies 3 times.', { dmg: 9, hits: 3, aoe: 1 }, 'Deal 12 damage to ALL enemies 3 times.', { dmg: 12 }),
  C('stillwater', 'Stillwater', 2, 'skill', 'rare', 'oracle', 'drop', 'Heal 8 HP. Gain 10 Block. Exhaust.', { heal: 8, block: 10, exhaust: 1 }, 'Heal 12 HP. Gain 14 Block. Exhaust.', { heal: 12, block: 14 }),
  C('fatedcut', 'Fated Cut', 1, 'attack', 'uncommon', 'oracle', 'blade', 'Deal 12 damage. Retain.', { dmg: 12, retain: 1 }, 'Deal 17 damage. Retain.', { dmg: 17 }),
  C('echo', 'Echo of Bells', 0, 'skill', 'rare', 'oracle', 'bell', 'Gain 1 Energy. Draw 2 cards. Exhaust.', { energy: 1, draw: 2, exhaust: 1 }, 'Gain 2 Energy. Draw 2 cards. Exhaust.', { energy: 2 }),

  // ---- warden ----
  C('emberarc', 'Ember Arc', 1, 'attack', 'common', 'warden', 'flame', 'Deal 9 damage.', { dmg: 9 }, 'Deal 13 damage.', { dmg: 13 }),
  C('stoke', 'Stoke the Fire', 1, 'power', 'uncommon', 'warden', 'flame', 'Gain 1 Strength at the start of each turn.', { power: 'stoke' }, 'Gain 1 Strength each turn. Gain 1 now.', { power: 'stoke', str: 1 }),
  C('backdraft', 'Backdraft', 2, 'attack', 'uncommon', 'warden', 'storm', 'Deal 7 damage to ALL enemies. Apply 1 Vulnerable to ALL.', { dmg: 7, aoe: 1, vuln: 1 }, 'Deal 10 damage to ALL. Apply 2 Vulnerable to ALL.', { dmg: 10, vuln: 2 }),
  C('moltenplate', 'Molten Plate', 2, 'skill', 'uncommon', 'warden', 'shield', 'Gain 11 Block and 4 Thorns.', { block: 11, thorns: 4 }, 'Gain 15 Block and 6 Thorns.', { block: 15, thorns: 6 }),
  C('execution', 'Execution', 2, 'attack', 'rare', 'warden', 'axe', 'Deal 24 damage.', { dmg: 24 }, 'Deal 32 damage.', { dmg: 32 }),
  C('phoenix', 'Phoenix Heart', 3, 'power', 'rare', 'warden', 'flame', 'Heal 3 HP at the start of each turn.', { power: 'phoenix' }, 'Heal 4 HP each turn. Heal 4 now.', { power: 'phoenix', heal: 4 }),
  C('reckless', 'Reckless Swing', 0, 'attack', 'common', 'warden', 'axe', 'Deal 10 damage. Lose 2 HP.', { dmg: 10, selfDmg: 2 }, 'Deal 14 damage. Lose 2 HP.', { dmg: 14 }),
  C('warbanner', 'War Banner', 1, 'skill', 'uncommon', 'warden', 'banner', 'Gain 2 Strength. Draw 1 card.', { str: 2, draw: 1 }, 'Gain 3 Strength. Draw 1 card.', { str: 3 }),

  // ---- thorn ----
  C('thornvolley', 'Thorn Volley', 1, 'attack', 'common', 'thorn', 'thorn', 'Deal 3 damage 3 times.', { dmg: 3, hits: 3 }, 'Deal 4 damage 3 times.', { dmg: 4 }),
  C('overgrowth', 'Overgrowth', 1, 'power', 'uncommon', 'thorn', 'leaf', 'Gain 3 Thorns. Thorns grow +1 each turn.', { power: 'overgrowth', thorns: 3 }, 'Gain 5 Thorns. Thorns grow +1 each turn.', { thorns: 5 }),
  C('strangle', 'Stranglevine', 2, 'attack', 'uncommon', 'thorn', 'vine', 'Deal 8 damage. Apply 2 Weak and 2 Vulnerable.', { dmg: 8, weak: 2, vuln: 2 }, 'Deal 11 damage. Apply 3 Weak and 3 Vulnerable.', { dmg: 11, weak: 3, vuln: 3 }),
  C('barkskin', 'Barkskin', 1, 'skill', 'common', 'thorn', 'leaf', 'Gain 8 Block. Gain 2 Thorns.', { block: 8, thorns: 2 }, 'Gain 11 Block. Gain 3 Thorns.', { block: 11, thorns: 3 }),
  C('ambush', 'Ambush', 1, 'attack', 'uncommon', 'thorn', 'dart', 'Deal 14 damage. Exhaust.', { dmg: 14, exhaust: 1 }, 'Deal 20 damage. Exhaust.', { dmg: 20 }),
  C('worldroot', 'Worldroot', 3, 'power', 'rare', 'thorn', 'leaf', 'Gain 6 Block and 2 Regen each turn.', { power: 'worldroot' }, 'Gain 8 Block and 3 Regen each turn.', { power: 'worldroot2' }),
  C('seedbomb', 'Seed Bomb', 2, 'attack', 'rare', 'thorn', 'seed', 'Deal 6 damage to ALL enemies. Apply 5 Poison to ALL.', { dmg: 6, aoe: 1, poison: 5 }, 'Deal 9 damage to ALL. Apply 8 Poison to ALL.', { dmg: 9, poison: 8 }),
  C('shortcut', 'Shortcut', 0, 'skill', 'uncommon', 'thorn', 'map', 'Draw 2 cards. Gain 4 Block. Exhaust.', { draw: 2, block: 4, exhaust: 1 }, 'Draw 3 cards. Gain 6 Block. Exhaust.', { draw: 3, block: 6 }),

  // ---- shared uncommon / rare ----
  C('flurry', 'Flurry', 1, 'attack', 'uncommon', 'any', 'wind', 'Deal 2 damage 4 times.', { dmg: 2, hits: 4 }, 'Deal 3 damage 4 times.', { dmg: 3 }),
  C('aegis', 'Aegis of Tides', 2, 'skill', 'uncommon', 'any', 'shield', 'Gain 9 Block. Draw 2 cards.', { block: 9, draw: 2 }, 'Gain 13 Block. Draw 2 cards.', { block: 13 }),
  C('sunder', 'Sunder', 2, 'attack', 'uncommon', 'any', 'hammer', 'Deal 16 damage. Apply 2 Vulnerable.', { dmg: 16, vuln: 2 }, 'Deal 21 damage. Apply 3 Vulnerable.', { dmg: 21, vuln: 3 }),
  C('meditate', 'Meditate', 1, 'skill', 'uncommon', 'any', 'moon', 'Gain 2 Energy next turn. Draw 1 card. Exhaust.', { energyNext: 2, draw: 1, exhaust: 1 }, 'Gain 3 Energy next turn. Draw 1 card. Exhaust.', { energyNext: 3 }),
  C('vampiric', 'Vampiric Edge', 2, 'attack', 'rare', 'any', 'fangs', 'Deal 12 damage. Heal 6 HP.', { dmg: 12, heal: 6 }, 'Deal 16 damage. Heal 9 HP.', { dmg: 16, heal: 9 }),
  C('cataclysm', 'Cataclysm', 3, 'attack', 'rare', 'any', 'storm', 'Deal 20 damage to ALL enemies. Exhaust.', { dmg: 20, aoe: 1, exhaust: 1 }, 'Deal 28 damage to ALL enemies. Exhaust.', { dmg: 28 }),
  C('secondheart', 'Second Heart', 2, 'power', 'rare', 'any', 'heart', 'Gain 1 extra Energy each turn.', { power: 'secondheart' }, 'Gain 1 extra Energy each turn. Draw 2 now.', { power: 'secondheart', draw: 2 }),
  C('doom', 'Doom Bell', 1, 'skill', 'rare', 'any', 'bell', 'Apply 10 Poison. Exhaust.', { poison: 10, exhaust: 1 }, 'Apply 15 Poison. Exhaust.', { poison: 15 }),
  C('xstrike', 'Tidal Surge', 0, 'attack', 'uncommon', 'any', 'wave', 'Spend all Energy. Deal 5 damage X times.', { dmg: 5, xCost: 1 }, 'Spend all Energy. Deal 7 damage X times.', { dmg: 7 }),
  C('fortify', 'Fortify', 1, 'power', 'uncommon', 'any', 'shield', 'Block no longer expires at end of turn.', { power: 'fortify' }, 'Block persists. Gain 8 Block now.', { power: 'fortify', block: 8 }),
  C('adrenal', 'Adrenaline', 0, 'skill', 'uncommon', 'any', 'bolt', 'Gain 1 Energy. Exhaust.', { energy: 1, exhaust: 1 }, 'Gain 2 Energy. Exhaust.', { energy: 2 }),
  C('gambit', 'Gambler\u2019s Gambit', 1, 'attack', 'uncommon', 'any', 'dice', 'Deal 6 damage. Gain 15 Gold. Exhaust.', { dmg: 6, gold: 15, exhaust: 1 }, 'Deal 9 damage. Gain 25 Gold. Exhaust.', { dmg: 9, gold: 25 }),

  // ---- curse / status ----
  C('waterlogged', 'Waterlogged', 0, 'curse', 'curse', 'any', 'drop', 'Unplayable. A dead weight in your deck.', { unplayable: 1 }, 'Unplayable.', {}),
  C('regret', 'Regret', 0, 'curse', 'curse', 'any', 'moon', 'Unplayable. Lose 1 HP at end of turn.', { unplayable: 1, endTurnSelfDmg: 1 }, 'Unplayable.', {}),
  C('silt', 'Silt', 0, 'status', 'status', 'any', 'drop', 'Unplayable. Exhausts at end of turn.', { unplayable: 1, ethereal: 1 }, 'Unplayable.', {}),
  C('wound', 'Wound', 0, 'status', 'status', 'any', 'drop', 'Unplayable.', { unplayable: 1 }, 'Unplayable.', {}),
);

export function cardDef(id) { return CARDS[id]; }
export function cardFx(inst) { const d = CARDS[inst.id]; return inst.up ? d.upFx : d.fx; }
export function cardText(inst) { const d = CARDS[inst.id]; return inst.up ? d.upText : d.text; }
export function cardName(inst) { const d = CARDS[inst.id]; return d.name + (inst.up ? '+' : ''); }
export function isPlayable(inst) { return !cardFx(inst).unplayable; }
export function needsTarget(inst) {
  const d = CARDS[inst.id], fx = cardFx(inst);
  return d.type === 'attack' && !fx.aoe || (!!fx.poison && !fx.aoe) || (!!fx.vuln && d.type === 'skill') || (!!fx.weak && d.type !== 'attack');
}

export function rewardPool(cls) {
  return Object.values(CARDS).filter(c =>
    (c.cls === 'any' || c.cls === cls) && ['common', 'uncommon', 'rare'].includes(c.rarity));
}
export const CARD_COUNT = Object.keys(CARDS).length;
