const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const baseline = process.argv[2] || 'ea26ec4';

function load(reference) {
  const context = vm.createContext({});
  context.window = context;
  const source = file => reference
    ? execFileSync('git', ['show', `${reference}:${file}`], { cwd: root, encoding: 'utf8' })
    : fs.readFileSync(path.join(root, file), 'utf8');
  vm.runInContext(source('src/config.js'), context);
  context.CF.audio = { fx() {}, say() {}, vocal() {} };
  context.CF.art = { impact() {}, special() {}, pendrive() {} };
  vm.runInContext(source('src/combat.js'), context);
  return context.CF;
}

function seeded(initial) {
  const rand = () => {
    rand.state = (Math.imul(rand.state, 1664525) + 1013904223) >>> 0;
    return rand.state / 4294967296;
  };
  rand.state = initial;
  return rand;
}

function choose(game, tick, defensive) {
  const { p, e, keys } = game;
  const distance = Math.abs(p.x - e.x);
  const toward = p.x < e.x ? 'KeyD' : 'KeyA';
  keys.clear();
  if (p.attack && tick % 7 === 0) game.key('KeyK');
  if (!game.can(p)) return;
  if (e.attack && e.attack.t < e.attack.move.wind && distance < 180 && !e.attack.move.unblock && defensive) {
    keys.add('Space');
  } else if (p.energy >= 100 && distance < 300) {
    keys.add('KeyS');
    game.key('KeyL');
  } else if (tick % 61 === 0) {
    game.key('KeyW');
  } else if (distance > 140) {
    if (p.energy >= 35 && distance > 300) game.key('KeyL');
    else {
      keys.add(toward);
      if (tick % 8 === 0) game.key(toward);
    }
  } else if (distance < 90 && e.block) {
    game.key('KeyU');
  } else if (distance < 115 && tick % 3 !== 0) {
    if (tick % 5 === 0) keys.add('KeyS');
    game.key('KeyJ');
  } else game.key('KeyK');
}

function state(game) {
  const { p, e, time, elapsed, ready, done, score, combos, hits, damage, projectiles, history } = game;
  const fighter = ({ thresholds, ...current }) => ({ ...current, thresholds: [...thresholds] });
  return JSON.stringify([
    time, elapsed, ready, done, score, combos, hits, damage, game.rng.state,
    fighter(p), fighter(e), history,
    projectiles.map(({ owner, ...projectile }) => ({ owner: owner.id, ...projectile }))
  ]);
}

const original = load(baseline);
const updated = load();
let steps = 0;
for (let stage = 0; stage < 4; stage++) {
  for (let seed = 1; seed <= 12; seed++) {
    const a = new original.Combat(stage, 1000, seeded(seed));
    const b = new updated.Combat(stage, 1000, seeded(seed));
    for (let tick = 0; tick < 6100 && !a.done; tick++) {
      const defensive = seed % 2 === 0;
      choose(a, tick, defensive);
      choose(b, tick, defensive);
      a.update(1 / 60);
      b.update(1 / 60);
      assert.equal(state(b), state(a), `stage=${stage + 1} seed=${seed} tick=${tick}`);
      steps++;
    }
    assert.ok(a.done, `stage=${stage + 1} seed=${seed} did not finish`);
  }
}
console.log(`48 lutas e ${steps} passos idênticos à referência ${baseline}.`);
