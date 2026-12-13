// Relics (18), potions (8) and story events (8). Hooks live in combat.js / state.js.
const R = (id, name, icon, rarity, text) => ({ id, name, icon, rarity, text });
export const RELICS = {};
function addR(...list) { for (const r of list) RELICS[r.id] = r; }
addR(
  R('tideglass', 'Tideglass', 'eye', 'starter', 'Draw 1 extra card on turn 1 of each combat.'),
  R('emberheart', 'Ember Heart', 'flame', 'starter', 'Start each combat with 1 Strength.'),
  R('briarmap', 'Briar Map', 'map', 'starter', 'Start each combat with 3 Thorns.'),
  R('anchor', 'Drowned Anchor', 'anchor', 'common', 'Start each combat with 10 Block.'),
  R('gullfeather', 'Gull Feather', 'feather', 'common', 'Gain 1 extra Energy on turn 1.'),
  R('coinpurse', 'Coin Purse', 'coin', 'common', 'Gain 25% more Gold from battles.'),
  R('bloodvial', 'Blood Vial', 'drop', 'common', 'Heal 2 HP at the start of each combat.'),
  R('whetstone', 'Whetstone', 'blade', 'uncommon', 'Your first Attack each combat deals +4 damage.'),
  R('mirrorchip', 'Mirror Chip', 'mirror', 'uncommon', 'Start each combat with 1 Vulnerable on ALL enemies.'),
  R('thorncrown', 'Thorn Crown', 'thorn', 'uncommon', 'Thorns deal +2 damage.'),
  R('merchantseal', 'Merchant\u2019s Seal', 'coin', 'uncommon', 'Shops charge 20% less.'),
  R('bellclapper', 'Bell Clapper', 'bell', 'rare', 'Every 3rd card you play each turn draws 1 card.'),
  R('secondbell', 'The Second Bell', 'bell', 'rare', 'Gain 1 extra Energy each turn. Start combats with 1 Weak.'),
  R('kingscoin', 'King\u2019s Coin', 'crown', 'rare', 'Elites and bosses drop an extra relic choice of Gold: +120 Gold.'),
  R('phylactery', 'Silt Phylactery', 'heart', 'rare', 'The first time you would die, survive at 1 HP instead.'),
  R('stormlantern', 'Storm Lantern', 'lantern', 'uncommon', 'Start each combat with 2 Regen.'),
  R('glassdagger', 'Glass Dagger', 'dagger', 'uncommon', 'Poison you apply is +1.'),
  R('oldcompass', 'Old Compass', 'compass', 'common', 'You may see 1 extra card choice after battles (4 instead of 3).'),
);
export const RELIC_COUNT = Object.keys(RELICS).length;
export function relicPool(run) {
  return Object.values(RELICS).filter(r => r.rarity !== 'starter' && !run.relics.includes(r.id));
}

const P = (id, name, icon, text, fx) => ({ id, name, icon, text, fx });
export const POTIONS = {};
function addP(...list) { for (const p of list) POTIONS[p.id] = p; }
addP(
  P('fire', 'Fire Potion', 'flame', 'Deal 20 damage to an enemy.', { dmg: 20 }),
  P('block', 'Block Potion', 'shield', 'Gain 12 Block.', { block: 12 }),
  P('energy', 'Energy Potion', 'bolt', 'Gain 2 Energy.', { energy: 2 }),
  P('strength', 'Strength Potion', 'fist', 'Gain 2 Strength.', { str: 2 }),
  P('poison', 'Poison Potion', 'drop', 'Apply 8 Poison to an enemy.', { poison: 8 }),
  P('swift', 'Swift Potion', 'wind', 'Draw 3 cards.', { draw: 3 }),
  P('regen', 'Regen Potion', 'heart', 'Gain 5 Regen.', { regen: 5 }),
  P('explosive', 'Explosive Potion', 'storm', 'Deal 10 damage to ALL enemies.', { dmg: 10, aoe: 1 }),
);
export const POTION_COUNT = Object.keys(POTIONS).length;

// Events remember what you did: flags set here change later events and the ending text.
export const EVENTS = [
  { id: 'bell', title: 'The Underwater Bell', icon: 'bell',
    body: 'A bronze bell hangs in a flooded archway, ringing softly with no hand to pull it. Something glints inside its mouth.',
    choices: [
      { label: 'Ring it properly', hint: 'Gain a relic. Shuffle a Silt into your deck.', fx: 'bellRing' },
      { label: 'Reach inside', hint: 'Gain 90 Gold. Lose 8 HP.', fx: 'bellReach' },
      { label: 'Walk away', hint: 'Nothing happens. The ringing follows you a while.', fx: 'none' },
    ] },
  { id: 'ghostmerchant', title: 'The Ghost Merchant', icon: 'coin',
    body: 'A translucent merchant lays out wares on a drowned counter. "Prices are memories, friend. Or gold. Gold is fine too."',
    choices: [
      { label: 'Buy a mystery card', hint: 'Pay 60 Gold. Gain a random rare card.', fx: 'ghostCard' },
      { label: 'Sell a memory', hint: 'Remove a random card from your deck. Gain 70 Gold.', fx: 'ghostSell' },
      { label: 'Decline politely', hint: 'She bows. The counter sinks.', fx: 'none' },
    ] },
  { id: 'shrine', title: 'Shrine of the Ninth Tide', icon: 'moon',
    body: 'Nine candles burn underwater around a stone basin. The water is warm. It smells of rain that has not fallen yet.',
    choices: [
      { label: 'Bathe', hint: 'Heal 25% of max HP.', fx: 'shrineHeal' },
      { label: 'Pray for strength', hint: 'Upgrade 2 random cards.', fx: 'shrineUpgrade' },
      { label: 'Drink deep', hint: 'Gain 6 max HP. Gain the curse Regret.', fx: 'shrineDrink' },
    ] },
  { id: 'duelist', title: 'The Mirror Duelist', icon: 'mirror',
    body: 'Your reflection steps out of a glass wall, sword drawn, wearing your face badly. "One of us is the copy," it says.',
    choices: [
      { label: 'Fight your reflection', hint: 'Elite fight. Big rewards.', fx: 'duelFight' },
      { label: 'Bow and back away', hint: 'Lose 40 Gold to your own reflection.', fx: 'duelBow' },
      { label: 'Ask what it wants', hint: 'It wants a name. Give it yours? (flag)', fx: 'duelName' },
    ] },
  { id: 'wreck', title: 'Wreck of the Lantern Fleet', icon: 'anchor',
    body: 'A ship rests upside-down on the reef, its lanterns still lit. Crates spill across the glass sand.',
    choices: [
      { label: 'Pry open the captain\u2019s crate', hint: 'Gain a potion and 50 Gold.', fx: 'wreckCrate' },
      { label: 'Salvage the lanterns', hint: 'Gain a relic. Lose 6 HP to broken glass.', fx: 'wreckLantern' },
      { label: 'Read the logbook', hint: 'Learn the boss\u2019s pattern. Draw +1 on boss turn 1.', fx: 'wreckLog' },
    ] },
  { id: 'garden', title: 'The Thorn Garden', icon: 'leaf',
    body: 'Roses grow through the ribs of something enormous. A gardener with shears for hands tends them, humming.',
    choices: [
      { label: 'Accept a rose', hint: 'Gain 3 max HP. Shuffle a Wound into your deck.', fx: 'gardenRose' },
      { label: 'Help prune', hint: 'Remove a card from your deck.', fx: 'gardenPrune' },
      { label: 'Steal the shears', hint: 'Upgrade a random card. Lose 10 HP.', fx: 'gardenSteal' },
    ] },
  { id: 'oraclepool', title: 'The Oracle Pool', icon: 'eye',
    body: 'The pool shows not your reflection but your deck, fanned out, one card glowing gold.',
    choices: [
      { label: 'Take the glowing card', hint: 'Upgrade a random card. Gain 30 Gold.', fx: 'poolTake' },
      { label: 'Stir the water', hint: 'Transform a random card into a random rare.', fx: 'poolStir' },
      { label: 'Leave it still', hint: 'Heal 10 HP.', fx: 'poolLeave' },
    ] },
  { id: 'kingstax', title: 'The King\u2019s Tax Collector', icon: 'crown',
    body: 'A skeleton in royal livery holds out a ledger. "The Hollow King taxes all who climb. Gold, blood, or a card — choose."',
    choices: [
      { label: 'Pay 75 Gold', hint: 'The collector bows and dissolves.', fx: 'taxGold' },
      { label: 'Pay in blood', hint: 'Lose 12 HP. Gain a relic.', fx: 'taxBlood' },
      { label: 'Refuse', hint: 'He marks your name in the ledger. (flag)', fx: 'taxRefuse' },
    ] },
];
