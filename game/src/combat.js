// Turn-based combat engine: energy, hand/draw/discard/exhaust, intents, statuses,
// powers, relic hooks and potions. Pure logic — render.js draws what this computes.
import { CARDS, cardFx, cardName, isPlayable } from './cards.js';
import { ENEMIES, enemiesForAct } from './enemies.js';
import { POTIONS } from './relics.js';
import { CLASSES } from './config.js';
import { pick, randInt, shuffle, chance } from './random.js';
import { addLog, heal, gainGold, cardInstance } from './state.js';

export function makeEnemy(run, defId) {
  const def = ENEMIES[defId];
  let hp = randInt(run.rng, def.hp[0], def.hp[1]);
  if (run.ascension >= 1) hp = Math.round(hp * 1.08);
  const enemy = { defId, name: def.name, shape: def.shape, color: def.color,
    hp, maxHp: hp, block: 0, status: { poison: 0, vuln: 0, weak: 0, str: 0 },
    moveIndex: randInt(run.rng, 0, def.moves.length - 1), intent: null,
    elite: !!def.elite, boss: !!def.boss, surged: false };
  enemy.intent = def.moves[enemy.moveIndex];
  return enemy;
}

export function encounterFor(run, kind) {
  if (kind === 'boss') return [enemiesForAct(run.act, 'boss')[0].id];
  if (kind === 'elite') return [pick(run.rng, enemiesForAct(run.act, 'elite')).id];
  const pool = enemiesForAct(run.act, 'battle');
  const floor = run.map.nodes.find(n => n.id === run.nodeId)?.floor ?? 0;
  // Gentle opening: 1-2 foes early, triples only from Act 2 mid-floors onward.
  let count;
  if (floor < 2) count = 1;
  else if (run.act === 1 || floor < 6) count = chance(run.rng, 0.45) ? 1 : 2;
  else count = weightedCount(run);
  return Array.from({ length: count }, () => pick(run.rng, pool).id);
}
function weightedCount(run) {
  const roll = randInt(run.rng, 0, 99);
  return roll < 25 ? 1 : roll < 75 ? 2 : 3;
}

export function startCombat(run, kind, forcedIds = null) {
  const ids = forcedIds || encounterFor(run, kind);
  const combat = {
    kind, enemies: ids.map(id => makeEnemy(run, id)),
    hand: [], drawPile: shuffle(run.rng, run.deck.map(c => ({ ...c }))),
    discard: [], exhaust: [],
    energy: CLASSES[run.classId].energy, maxEnergy: CLASSES[run.classId].energy,
    block: 0, status: { str: 0, weak: 0, vuln: 0, poison: 0, regen: 0, thorns: 0 },
    powers: [], turn: 0, log: [], floaters: [], selectedUid: null,
    cardsThisTurn: 0, firstAttackDone: false, energyNext: 0, over: false, won: false,
  };
  run.combat = combat;
  // Relic hooks: combat start
  if (run.relics.includes('emberheart')) combat.status.str += 1;
  if (run.relics.includes('briarmap')) combat.status.thorns += 3;
  if (run.relics.includes('anchor')) combat.block += 10;
  if (run.relics.includes('bloodvial')) heal(run, 2);
  if (run.relics.includes('stormlantern')) combat.status.regen += 2;
  if (run.relics.includes('secondbell')) { combat.maxEnergy += 1; combat.status.weak += 1; }
  if (run.relics.includes('mirrorchip'))
    for (const e of combat.enemies) e.status.vuln += 1;
  combat.energy = combat.maxEnergy;
  logCombat(run, `${combat.enemies.map(e => e.name).join(' and ')} ${combat.enemies.length > 1 ? 'block' : 'blocks'} the way upward!`);
  beginPlayerTurn(run, true);
  return combat;
}

export function logCombat(run, text) {
  run.combat.log.push(text);
  if (run.combat.log.length > 40) run.combat.log.shift();
}

function floater(run, target, text, cls) {
  run.combat.floaters.push({ target, text, cls, id: Math.random() });
  if (run.combat.floaters.length > 14) run.combat.floaters.shift();
}

export function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) { logCombat(run, 'Hand is full — a card burns away.'); break; }
    if (!c.drawPile.length) {
      if (!c.discard.length) break;
      c.drawPile = shuffle(run.rng, c.discard);
      c.discard = [];
      logCombat(run, 'Discard pile shuffled into draw pile.');
    }
    c.hand.push(c.drawPile.pop());
  }
}

export function beginPlayerTurn(run, first = false) {
  const c = run.combat;
  c.turn++;
  run.stats.turns++;
  if (!first && !c.powers.includes('fortify')) c.block = 0;
  if (c.status.regen > 0) { const h = heal(run, c.status.regen); if (h) floater(run, 'player', `+${h}`, 'heal'); }
  if (c.status.poison > 0) { damagePlayer(run, c.status.poison, true); c.status.poison--; }
  c.energy = c.maxEnergy + c.energyNext;
  c.energyNext = 0;
  c.cardsThisTurn = 0;
  let draw = 5;
  if (first && run.relics.includes('tideglass')) draw += 1;
  if (first && run.flags.readLogbook && c.kind === 'boss') draw += 1;
  if (c.powers.includes('prophecy')) draw += 1;
  if (first && run.relics.includes('gullfeather')) c.energy += 1;
  drawCards(run, draw);
  // Start-of-turn powers
  if (c.powers.includes('stoke')) c.status.str += 1;
  if (c.powers.includes('phoenix')) heal(run, 3);
  if (c.powers.includes('phoenix2')) heal(run, 4);
  if (c.powers.includes('overgrowth')) c.status.thorns += 1;
  if (c.powers.includes('worldroot')) { c.block += 6; c.status.regen += 2; }
  if (c.powers.includes('worldroot2')) { c.block += 8; c.status.regen += 3; }
  if (c.powers.includes('secondheart')) c.energy += 1;
  checkCombatEnd(run);
}

function damageEnemy(run, enemy, amount, source = 'card') {
  const c = run.combat;
  let dmg = amount;
  if (enemy.status.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  dmg -= blocked;
  enemy.hp -= dmg;
  run.stats.damageDealt += dmg;
  floater(run, enemy.name, blocked && !dmg ? `Blocked` : `-${dmg}`, dmg ? 'dmg' : 'block');
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true;
    run.stats.kills++;
    logCombat(run, `${enemy.name} is destroyed!`);
    floater(run, enemy.name, '☠', 'kill');
  }
  return dmg;
}

export function damagePlayer(run, amount, ignoreBlock = false) {
  const c = run.combat;
  let dmg = amount;
  if (c && c.status.vuln > 0 && !ignoreBlock) dmg = Math.floor(dmg * 1.5);
  if (c && !ignoreBlock) {
    const blocked = Math.min(c.block, dmg);
    c.block -= blocked;
    dmg -= blocked;
    if (blocked) floater(run, 'player', `Blocked ${blocked}`, 'block');
  }
  if (dmg > 0) {
    run.hp -= dmg;
    run.stats.damageTaken += dmg;
    floater(run, 'player', `-${dmg}`, 'hurt');
    if (run.hp <= 0 && run.relics.includes('phylactery') && !run.phylacteryUsed) {
      run.phylacteryUsed = true;
      run.hp = 1;
      logCombat(run, 'The Silt Phylactery shatters — you survive at 1 HP!');
    }
  }
  return dmg;
}

export function canPlay(run, inst) {
  const c = run.combat;
  if (!c || c.over || !isPlayable(inst)) return false;
  const fx = cardFx(inst);
  return fx.xCost ? c.energy > 0 : CARDS[inst.id].cost <= c.energy;
}

// Play a card from hand. targetIndex required for single-target cards (defaults to first alive).
export function playCard(run, uid, targetIndex = null) {
  const c = run.combat;
  const idx = c.hand.findIndex(h => h.uid === uid);
  if (idx === -1) return false;
  const inst = c.hand[idx];
  if (!canPlay(run, inst)) return false;
  const def = CARDS[inst.id], fx = cardFx(inst);
  const alive = c.enemies.filter(e => !e.dead);
  if (!alive.length) return false;
  let target = targetIndex !== null ? c.enemies[targetIndex] : alive[0];
  if (!target || target.dead) target = alive[0];

  const xValue = fx.xCost ? c.energy : 0;
  c.energy -= fx.xCost ? c.energy : def.cost;
  c.hand.splice(idx, 1);
  c.cardsThisTurn++;
  run.stats.cardsPlayed++;
  logCombat(run, `Played ${cardName(inst)}.`);

  const targets = fx.aoe ? alive : [target];
  if (fx.dmg) {
    const hits = fx.xCost ? Math.max(1, xValue) : (fx.hits || 1);
    for (let h = 0; h < hits; h++) {
      for (const t of targets) {
        if (t.dead) continue;
        let dmg = fx.dmg + c.status.str;
        if (c.status.weak > 0) dmg = Math.floor(dmg * 0.75);
        if (!c.firstAttackDone && run.relics.includes('whetstone')) dmg += 4;
        damageEnemy(run, t, Math.max(0, dmg));
      }
      c.firstAttackDone = true;
    }
  }
  const poisonBonus = run.relics.includes('glassdagger') ? 1 : 0;
  for (const t of targets) {
    if (t.dead) continue;
    if (fx.poison) { t.status.poison += fx.poison + poisonBonus; floater(run, t.name, `☠ ${fx.poison + poisonBonus}`, 'poison'); }
    if (fx.vuln) t.status.vuln += fx.vuln;
    if (fx.weak) t.status.weak += fx.weak;
  }
  if (fx.block) { c.block += fx.block; floater(run, 'player', `🛡 ${fx.block}`, 'block'); }
  if (fx.blockPerEnemy) { const b = fx.blockPerEnemy * alive.length; c.block += b; floater(run, 'player', `🛡 ${b}`, 'block'); }
  if (fx.str) c.status.str += fx.str;
  if (fx.thorns) c.status.thorns += fx.thorns;
  if (fx.regen) c.status.regen += fx.regen;
  if (fx.heal) { const h = heal(run, fx.heal); if (h) floater(run, 'player', `+${h}`, 'heal'); }
  if (fx.energy) c.energy += fx.energy;
  if (fx.energyNext) c.energyNext += fx.energyNext;
  if (fx.gold) { gainGold(run, fx.gold); floater(run, 'player', `+${fx.gold}g`, 'gold'); }
  if (fx.selfDmg) damagePlayer(run, fx.selfDmg, true);
  if (fx.power) {
    const powerId = inst.id === 'phoenix' && inst.up ? 'phoenix2' : fx.power;
    if (!c.powers.includes(powerId)) c.powers.push(powerId);
    logCombat(run, `${def.name} takes hold.`);
  }
  if (fx.draw) drawCards(run, fx.draw);
  if (run.relics.includes('bellclapper') && c.cardsThisTurn % 3 === 0) {
    drawCards(run, 1);
    logCombat(run, 'Bell Clapper rings — draw 1.');
  }
  if (def.type === 'power' || fx.exhaust) c.exhaust.push(inst);
  else c.discard.push(inst);
  c.selectedUid = null;
  checkCombatEnd(run);
  return true;
}

export function usePotion(run, slot, targetIndex = null) {
  const c = run.combat;
  const potionId = run.potions[slot];
  if (!potionId || !c || c.over) return false;
  const potion = POTIONS[potionId], fx = potion.fx;
  const alive = c.enemies.filter(e => !e.dead);
  let target = targetIndex !== null ? c.enemies[targetIndex] : alive[0];
  if (!target || target.dead) target = alive[0];
  run.potions[slot] = null;
  run.stats.potionsUsed++;
  logCombat(run, `Drank ${potion.name}.`);
  if (fx.dmg) for (const t of fx.aoe ? alive : [target]) if (t && !t.dead) damageEnemy(run, t, fx.dmg, 'potion');
  if (fx.poison && target) target.status.poison += fx.poison;
  if (fx.block) c.block += fx.block;
  if (fx.energy) c.energy += fx.energy;
  if (fx.str) c.status.str += fx.str;
  if (fx.regen) c.status.regen += fx.regen;
  if (fx.draw) drawCards(run, fx.draw);
  checkCombatEnd(run);
  return true;
}

export function endTurn(run) {
  const c = run.combat;
  if (!c || c.over) return;
  // End-of-turn card effects, then discard (retain stays, ethereal exhausts)
  for (const inst of c.hand) {
    const fx = cardFx(inst);
    if (fx.endTurnSelfDmg) { damagePlayer(run, fx.endTurnSelfDmg, true); logCombat(run, `${cardName(inst)} gnaws at you.`); }
  }
  const kept = [];
  for (const inst of c.hand) {
    const fx = cardFx(inst);
    if (fx.retain) kept.push(inst);
    else if (fx.ethereal) c.exhaust.push(inst);
    else c.discard.push(inst);
  }
  c.hand = kept;
  c.selectedUid = null;
  if (run.hp <= 0) { checkCombatEnd(run); return; }

  // Enemy phase: poison ticks first, then each enemy acts on its intent.
  for (const enemy of c.enemies) {
    if (enemy.dead) continue;
    if (enemy.status.poison > 0) {
      enemy.hp -= enemy.status.poison;
      floater(run, enemy.name, `☠ -${enemy.status.poison}`, 'poison');
      run.stats.damageDealt += enemy.status.poison;
      enemy.status.poison--;
      if (enemy.hp <= 0) { enemy.dead = true; run.stats.kills++; logCombat(run, `${enemy.name} dissolves in poison!`); continue; }
    }
    enemy.block = 0;
    const move = enemy.intent;
    const str = enemy.status.str || 0;
    if (move.kind === 'attack' || move.kind === 'drain') {
      const hits = move.hits || 1;
      for (let h = 0; h < hits; h++) {
        let dmg = move.dmg + str;
        if (enemy.status.weak > 0) dmg = Math.floor(dmg * 0.75);
        if (enemy.elite && run.ascension >= 2) dmg += 2;
        const dealt = damagePlayer(run, Math.max(0, dmg));
        logCombat(run, `${enemy.name} hits you for ${dealt}.`);
        if (c.status.thorns > 0 && !enemy.dead) {
          const thornDmg = c.status.thorns + (run.relics.includes('thorncrown') ? 2 : 0);
          damageEnemy(run, enemy, thornDmg, 'thorns');
        }
        if (run.hp <= 0) break;
      }
      if (move.kind === 'drain' && !enemy.dead) enemy.hp = Math.min(enemy.maxHp, enemy.hp + move.heal);
    } else if (move.kind === 'defend') {
      enemy.block += move.block;
      logCombat(run, `${enemy.name} braces (+${move.block} Block).`);
    } else if (move.kind === 'buff') {
      enemy.status.str += move.str;
      logCombat(run, `${enemy.name} grows stronger (+${move.str} Strength).`);
    } else if (move.kind === 'debuff') {
      if (move.weak) c.status.weak += move.weak;
      if (move.vuln) c.status.vuln += move.vuln;
      if (move.poison) c.status.poison += move.poison;
      logCombat(run, `${enemy.name} curses you.`);
    } else if (move.kind === 'hex') {
      c.drawPile.splice(randInt(run.rng, 0, c.drawPile.length), 0, cardInstance(move.status));
      logCombat(run, `${enemy.name} shuffles ${CARDS[move.status].name} into your draw pile!`);
    }
    // Boss second-phase surge (ascension 5) / low-HP enrage
    if (enemy.boss && !enemy.surged && enemy.hp > 0 && enemy.hp <= enemy.maxHp * 0.5) {
      enemy.surged = true;
      enemy.status.str += run.ascension >= 5 ? 4 : 2;
      logCombat(run, `${enemy.name} SURGES with desperate fury!`);
    }
    if (run.hp <= 0) break;
  }
  // Status decay
  for (const enemy of c.enemies) {
    if (enemy.status.vuln > 0) enemy.status.vuln--;
    if (enemy.status.weak > 0) enemy.status.weak--;
  }
  if (c.status.weak > 0) c.status.weak--;
  if (c.status.vuln > 0) c.status.vuln--;
  // Next intents
  for (const enemy of c.enemies) {
    if (enemy.dead) continue;
    const def = ENEMIES[enemy.defId];
    enemy.moveIndex = (enemy.moveIndex + 1) % def.moves.length;
    if (chance(run.rng, 0.25)) enemy.moveIndex = randInt(run.rng, 0, def.moves.length - 1);
    enemy.intent = def.moves[enemy.moveIndex];
  }
  if (!checkCombatEnd(run)) beginPlayerTurn(run);
}

export function checkCombatEnd(run) {
  const c = run.combat;
  if (!c || c.over) return c?.over;
  if (run.hp <= 0) {
    c.over = true; c.won = false; run.dead = true;
    logCombat(run, 'The tide takes you.');
    return true;
  }
  if (c.enemies.every(e => e.dead)) {
    c.over = true; c.won = true;
    if (c.kind === 'elite') run.stats.elites++;
    if (c.kind === 'boss') run.stats.bosses++;
    logCombat(run, 'Victory! The way upward is open.');
    return true;
  }
  return false;
}

export function combatSummary(run) {
  const c = run.combat;
  return { turn: c.turn, enemiesAlive: c.enemies.filter(e => !e.dead).length,
    hand: c.hand.length, draw: c.drawPile.length, discard: c.discard.length,
    exhaust: c.exhaust.length, energy: c.energy, block: c.block };
}
