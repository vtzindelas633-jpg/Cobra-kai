import { test } from "node:test";
import assert from "node:assert/strict";
import { create, tick, dt } from "../src/combat.js";
import { roster, keys } from "../src/data.js";
const match = (options = {}) =>
  create(roster[0], roster[1], { local: true, ...options });
function run(g, time, one = {}, two = {}) {
  for (let i = 0; i < Math.round(time / dt); i++)
    tick(g, i ? { ...one, hit: null } : one, two);
}
function close(g) {
  g.fighters[0].x = -0.46;
  g.fighters[1].x = 0.46;
  return g.fighters;
}
for (let hit of keys)
  test("Janela única " + hit, () => {
    let g = match(),
      [a, b] = close(g);
    run(g, 0.08, { hit });
    assert.equal(b.hp, 100);
    assert.ok(a.energy < 100);
    run(g, 1);
    assert.ok(b.hp < 100);
    assert.equal(g.events.length, 1);
    assert.equal(a.state, "idle");
  });
test("Fora de alcance e esquiva", () => {
  let g = match();
  run(g, 1, { hit: "s" });
  assert.equal(g.events.length, 0);
  let [a, b] = close(g);
  tick(g, { hit: "h" }, { dodge: true });
  run(g, 0.55);
  assert.equal(b.hp, 100);
  assert.ok(b.counter > 0);
});
test("Guarda alta, baixa e contra-ataque", () => {
  let g = match(),
    [a, b] = close(g);
  run(g, 0.2, { hit: "j" }, { block: true });
  assert.equal(b.hp, 100);
  tick(g, {}, { hit: "j" });
  run(g, 0.4);
  assert.ok(a.hp < 100);
  assert.equal(g.events.at(-1).kind, "Contra-ataque");
  g = match();
  close(g);
  run(g, 0.6, { hit: "v" }, { block: true, down: true });
  assert.equal(g.fighters[1].hp, 100);
});
test("Penalidade e decisão por pontos", () => {
  let g = match({ noSweep: true, points: 1 });
  for (let i = 0; i < 2; i++) {
    close(g);
    run(g, 2, { hit: "v" });
  }
  assert.equal(g.winner, 1);
  assert.equal(g.fighters[0].fouls, 2);
});
test("Treino sem encerramento", () => {
  let g = match({ dummy: true });
  for (let i = 0; i < 55; i++) {
    close(g);
    run(g, 1, { hit: "s" });
  }
  assert.equal(g.winner, null);
  assert.equal(g.time, 90);
});
test("KO e reinício", () => {
  let g = match();
  close(g);
  g.fighters[1].hp = 2;
  run(g, 1, { hit: "k" });
  assert.equal(g.winner, 0);
  assert.equal(match().fighters[1].hp, 100);
});
test("IA alcança o jogador e vence em cada dificuldade", () => {
  for (let level = 0; level < 5; level++) {
    let g = match({ local: false, level });
    run(g, 100);
    assert.equal(g.winner, 1);
  }
});
test("Combo exclusivo e gasto de energia", () => {
  const g = match(),
    [a, b] = close(g);
  run(g, 0.3, { hit: "j" });
  run(g, 0.3, { hit: "j" });
  run(g, 0.4, { hit: "k" });
  assert.equal(a.combo, 3);
  assert.equal(g.events.at(-1).kind, "Sequência especial");
  assert.ok(b.hp < 70);
  a.energy = 0;
  run(g, 0.1, { hit: "s" });
  assert.notEqual(a.move?.key, "s");
});
test("Quebra da guarda e atordoamento", () => {
  const g = match(),
    [a, b] = close(g);
  b.balance = 5;
  run(g, 0.4, { hit: "k" }, { block: true });
  assert.equal(b.state, "hurt");
  assert.ok(b.hp < 100);
  assert.equal(g.events[0].kind, "Quebra de guarda");
});
test("Tempo esgotado e prorrogação", () => {
  const g = match({ time: 0.1 });
  run(g, 0.3);
  assert.ok(g.time > 14);
  g.fighters[1].hp = 90;
  run(g, 15);
  assert.equal(g.winner, 0);
});
