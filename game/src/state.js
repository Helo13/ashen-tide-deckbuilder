// Run state: creation, deck operations, rewards, shop stock, event resolution.
import { CLASSES, ACTS } from './config.js';
import { CARDS, rewardPool } from './cards.js';
import { RELICS, POTIONS, EVENTS, relicPool } from './relics.js';
import { makeRng, pick, randInt, chance, shuffle, weightedPick } from './random.js';
import { generateMap } from './map.js';

let uidCounter = 1;
export function cardInstance(id, up = false) { return { uid: uidCounter++, id, up }; }

export function newRun(seedWord, classId, ascension = 0) {
  const cls = CLASSES[classId];
  const rng = makeRng(seedWord);
  const run = {
    seed: seedWord, rng, classId, ascension,
    act: 1, hp: cls.hp, maxHp: cls.hp, gold: 99,
    deck: cls.deck.map(id => cardInstance(id)),
    relics: [cls.starterRelic],
    potions: [null, null, null],
    map: generateMap(rng, ACTS[0].floors),
    nodeId: null, screen: 'map', combat: null, reward: null, shop: null,
    event: null, restUsed: false, won: false, dead: false, flags: {},
    log: [`The ${cls.name} begins the climb. Seed ${seedWord}.`],
    stats: { floorsCleared: 0, kills: 0, elites: 0, bosses: 0, cardsPlayed: 0,
      damageDealt: 0, damageTaken: 0, goldEarned: 0, turns: 0, potionsUsed: 0,
      eventsSeen: 0, rests: 0, shopsVisited: 0 },
    startedAt: Date.now(), phylacteryUsed: false,
  };
  if (ascension >= 3) run.deck.push(cardInstance('waterlogged'));
  return run;
}

export function addLog(run, text) {
  run.log.push(text);
  if (run.log.length > 60) run.log.shift();
}

export function heal(run, amount) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  return run.hp - before;
}

export function gainGold(run, amount) {
  run.gold += amount;
  if (amount > 0) run.stats.goldEarned += amount;
}

export function gainRelic(run, relicId) {
  if (!run.relics.includes(relicId)) {
    run.relics.push(relicId);
    addLog(run, `Relic gained: ${RELICS[relicId].name}.`);
  }
}

export function randomRelic(run) {
  const pool = relicPool(run);
  return pool.length ? pick(run.rng, pool).id : null;
}

export function gainPotion(run, potionId) {
  const slot = run.potions.indexOf(null);
  if (slot === -1) return false;
  run.potions[slot] = potionId;
  addLog(run, `Potion gained: ${POTIONS[potionId].name}.`);
  return true;
}

export function randomPotion(run) { return pick(run.rng, Object.keys(POTIONS)); }

export function rollCardRewards(run, count, rareBoost = 0) {
  const pool = rewardPool(run.classId);
  const out = [];
  const used = new Set();
  for (let i = 0; i < count; i++) {
    const rarity = weightedPick(run.rng,
      [['common', 58], ['uncommon', 32], ['rare', 10 + rareBoost]]);
    let candidates = pool.filter(c => c.rarity === rarity && !used.has(c.id));
    if (!candidates.length) candidates = pool.filter(c => !used.has(c.id));
    const card = pick(run.rng, candidates);
    used.add(card.id);
    out.push(cardInstance(card.id, chance(run.rng, 0.12 + run.act * 0.05)));
  }
  return out;
}

export function battleRewards(run, kind) {
  const goldBase = kind === 'boss' ? randInt(run.rng, 90, 120)
    : kind === 'elite' ? randInt(run.rng, 55, 80) : randInt(run.rng, 18, 38);
  const gold = Math.round(goldBase * (run.relics.includes('coinpurse') ? 1.25 : 1));
  const choices = run.relics.includes('oldcompass') ? 4 : 3;
  const reward = {
    kind, gold,
    cards: rollCardRewards(run, choices, kind === 'elite' ? 14 : kind === 'boss' ? 30 : 0),
    potion: chance(run.rng, kind === 'battle' ? 0.35 : 0.8) ? randomPotion(run) : null,
    relic: kind === 'battle' ? null : randomRelic(run),
    cardTaken: false, potionTaken: false, relicTaken: false, goldTaken: false,
  };
  if ((kind === 'elite' || kind === 'boss') && run.relics.includes('kingscoin'))
    reward.gold += 120;
  return reward;
}

export function makeShop(run) {
  const discount = (run.relics.includes('merchantseal') ? 0.8 : 1) *
    (run.ascension >= 4 ? 1.15 : 1);
  const price = base => Math.round(base * discount);
  const cards = rollCardRewards(run, 5, 8).map(inst => ({
    inst, price: price({ common: 55, uncommon: 85, rare: 150 }[CARDS[inst.id].rarity] +
      randInt(run.rng, -8, 12)), sold: false }));
  const relics = [];
  const pool = shuffle(run.rng, relicPool(run));
  for (let i = 0; i < Math.min(3, pool.length); i++)
    relics.push({ id: pool[i].id, price: price(160 + randInt(run.rng, -20, 40)), sold: false });
  const potions = [0, 1].map(() => ({
    id: randomPotion(run), price: price(randInt(run.rng, 45, 65)), sold: false }));
  return { cards, relics, potions, removePrice: price(75), removeUsed: false };
}

export function pickEvent(run) {
  const unseen = EVENTS.filter(e => !run.flags['event_' + e.id]);
  const ev = pick(run.rng, unseen.length ? unseen : EVENTS);
  run.flags['event_' + ev.id] = true;
  run.stats.eventsSeen++;
  return ev;
}

// Resolve an event choice; returns {text, startElite} for the UI layer.
export function resolveEvent(run, ev, choiceIndex) {
  const fx = ev.choices[choiceIndex].fx;
  const out = { text: '', startElite: false };
  const removeRandom = () => {
    const i = randInt(run.rng, 0, run.deck.length - 1);
    return run.deck.splice(i, 1)[0];
  };
  const upgradeRandom = () => {
    const candidates = run.deck.filter(c => !c.up && CARDS[c.id].rarity !== 'curse');
    if (candidates.length) pick(run.rng, candidates).up = true;
  };
  switch (fx) {
    case 'bellRing': { const r = randomRelic(run); if (r) gainRelic(run, r);
      run.deck.push(cardInstance('silt')); out.text = 'The bell tolls once, deep and kind. Something ancient approves of you.'; break; }
    case 'bellReach': gainGold(run, 90); run.hp -= 8;
      out.text = 'Gold coins, and teeth. Mostly gold.'; break;
    case 'ghostCard': if (run.gold >= 60) { run.gold -= 60;
        const rares = rewardPool(run.classId).filter(c => c.rarity === 'rare');
        const c = pick(run.rng, rares); run.deck.push(cardInstance(c.id));
        out.text = `She hands you ${CARDS[c.id].name}, still warm from a life not lived.`; }
      else out.text = 'You cannot afford even a memory. She shrugs, kindly.'; break;
    case 'ghostSell': { const gone = removeRandom(); gainGold(run, 70);
      out.text = `You forget ${CARDS[gone.id].name} entirely. The gold feels like compensation.`; break; }
    case 'shrineHeal': { const healed = heal(run, Math.round(run.maxHp * 0.25));
      out.text = `The warm water knits you back together. Healed ${healed} HP.`; break; }
    case 'shrineUpgrade': upgradeRandom(); upgradeRandom();
      out.text = 'Two of your cards surface from the basin, brighter than before.'; break;
    case 'shrineDrink': run.maxHp += 6; run.hp += 6; run.deck.push(cardInstance('regret'));
      out.text = 'You feel larger, and sadder, in equal measure.'; break;
    case 'duelFight': out.startElite = true;
      out.text = 'Your reflection smiles with too many teeth. It begins.'; break;
    case 'duelBow': run.gold = Math.max(0, run.gold - 40); run.flags.bowedToReflection = true;
      out.text = 'It pockets your gold and your dignity, in that order.'; break;
    case 'duelName': run.flags.namedReflection = true; gainGold(run, 40);
      out.text = '"Then I am you, and you are free to go." It leaves 40 Gold as a naming gift.'; break;
    case 'wreckCrate': gainPotion(run, randomPotion(run)); gainGold(run, 50);
      out.text = 'A sealed potion and a purse of dry coins. The sea provides.'; break;
    case 'wreckLantern': { const r = randomRelic(run); if (r) gainRelic(run, r); run.hp -= 6;
      out.text = 'The lantern still burns. So, briefly, do you.'; break; }
    case 'wreckLog': run.flags.readLogbook = true;
      out.text = 'The captain charted the boss\u2019s habits in a shaking hand. You memorize them.'; break;
    case 'gardenRose': run.maxHp += 3; run.hp += 3; run.deck.push(cardInstance('wound'));
      out.text = 'The rose is beautiful. The thorn is honest.'; break;
    case 'gardenPrune': { const gone = removeRandom();
      out.text = `The gardener snips ${CARDS[gone.id].name} from your deck like a dead branch.`; break; }
    case 'gardenSteal': upgradeRandom(); run.hp -= 10;
      out.text = 'You escape with sharper cards and a new scar to match.'; break;
    case 'poolTake': upgradeRandom(); gainGold(run, 30);
      out.text = 'The glowing card rises to meet your hand.'; break;
    case 'poolStir': { const i = randInt(run.rng, 0, run.deck.length - 1);
      const rares = rewardPool(run.classId).filter(c => c.rarity === 'rare');
      run.deck[i] = cardInstance(pick(run.rng, rares).id);
      out.text = 'The water rewrites one of your cards entirely.'; break; }
    case 'poolLeave': { const healed = heal(run, 10);
      out.text = `Stillness is its own medicine. Healed ${healed} HP.`; break; }
    case 'taxGold': if (run.gold >= 75) { run.gold -= 75; out.text = 'Paid in full. The ledger closes like a mouth.'; }
      else { run.hp -= 12; out.text = 'Short on gold, you pay the difference in blood.'; } break;
    case 'taxBlood': run.hp -= 12; { const r = randomRelic(run); if (r) gainRelic(run, r); }
      out.text = 'He bottles your payment carefully, and leaves a relic as change.'; break;
    case 'taxRefuse': run.flags.refusedTax = true;
      out.text = 'He writes your name very slowly. Somewhere above, a king looks up.'; break;
    default: out.text = 'You move on. The spire keeps its secrets a little longer.';
  }
  if (run.hp <= 0) { run.hp = 1; out.text += ' You barely crawl away alive (1 HP).'; }
  addLog(run, `${ev.title}: ${out.text}`);
  return out;
}

export function advanceAct(run) {
  run.act++;
  run.map = generateMap(run.rng, ACTS[run.act - 1].floors);
  run.nodeId = null;
  heal(run, Math.round(run.maxHp * 0.3));
  addLog(run, `Act ${run.act}: ${ACTS[run.act - 1].name}. You recover some strength.`);
}
