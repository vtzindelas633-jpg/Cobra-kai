import { moves } from "./data.js";
import { clamp, separate, contact } from "./physics.js";
import { decide } from "./ai.js";
export const dt = 1 / 120;
export function create(a, b, opts = {}) {
  let fighters = [a, b].map((c, i) => ({
    c,
    dir: i ? -1 : 1,
    x: i ? 0.78 : -0.78,
    z: 0,
    hp: 100,
    energy: 100,
    balance: 100,
    score: 0,
    fouls: 0,
    history: [],
    chain: "",
    combo: 0,
    window: 0,
    state: "idle",
    t: 0,
    guard: 0,
    dip: 0,
    counter: 0,
    delay: 0,
    plan: {},
    step: 0,
    boost: i ? -1 : opts.boost,
  }));
  return {
    fighters,
    time: opts.time || 90,
    opts,
    events: [],
    break: 0,
    winner: null,
  };
}
function state(f, s) {
  if (s !== f.state || s === "hurt") {
    f.state = s;
    f.t = 0;
    f.move = null;
  }
}
function has(f, i) {
  return f.c.style === i || f.boost === i;
}
function update(f, o, input) {
  f.guard += clamp(
    Number(!!input.block && !f.move && f.state !== "hurt") - f.guard,
    -dt * 11,
    dt * 12,
  );
  f.dip += clamp(
    Number(!!input.block && !!input.down && !f.move && f.state !== "hurt") -
      f.dip,
    -dt * 9,
    dt * 10,
  );
  f.delay -= dt;
  f.t += dt;
  f.window -= dt;
  f.counter -= dt;
  if (f.window <= 0) {
    f.combo = 0;
    f.chain = "";
  }
  if (input.hit) {
    f.queue = input.hit;
    f.buffer = 0.2;
  }
  f.buffer -= dt;
  if (f.state === "hurt" && f.t < f.stun) return;
  if (f.state === "dodge") {
    f.z = 0.49 * Math.sin(Math.PI * clamp(f.t / 0.41));
    if (f.t < 0.41) {
      if (o.move && o.t >= o.move.wind && f.z > 0.28) f.counter = 0.38;
      return;
    }
  }
  if (f.move) {
    let m = f.move;
    if (f.t < m.wind + m.active + m.recover) {
      if (f.t < m.wind)
        f.x = clamp(
          f.x + (f.dir * (m.kick ? 0.12 : 0.16) * dt) / m.wind,
          -3,
          3,
        );
      if (!f.connected || f.t < m.wind + m.active + 0.075 || f.buffer <= 0)
        return;
    }
  }
  state(f, "idle");
  const m = moves[f.queue];
  if (input.dodge && f.energy >= 14) {
    state(f, "dodge");
    f.energy -= 14;
    return;
  }
  if (m && f.buffer > 0 && f.energy >= m.cost) {
    state(f, "attack");
    f.buffer = 0;
    f.energy -= m.cost * (has(f, 0) ? 0.9 : 1);
    f.history.push(m.key);
    if (f.history.length > 6) f.history.shift();
    let pace = (1.27 - f.c.speed * 0.0034) * (has(f, 2) ? 0.94 : 1);
    f.move = { ...m, wind: m.wind * pace, recover: m.recover * pace };
    f.connected = f.checked = false;
    return;
  }
  if (input.block) state(f, input.down ? "low" : "block");
  else if (input.axis) {
    state(f, "walk");
    let dx = input.axis * (0.91 + f.c.speed * 0.009) * dt;
    f.step += dx * 10;
    f.x = clamp(f.x + dx, -3, 3);
  }
  f.energy = Math.min(100, f.energy + dt * (10 + f.c.end * 0.1));
  f.balance = Math.min(100, f.balance + dt * (input.block ? 3 : 14));
}
function strike(g, f, o) {
  const m = f.move;
  if (
    !m ||
    f.checked ||
    f.t < m.wind ||
    f.t > m.wind + m.active ||
    !contact(f, o)
  )
    return;
  f.checked = true;
  const guarded = o.state === (m.key === "v" ? "low" : "block");
  const region = m.y < 0.5 ? "leg" : m.y > 1.3 ? "head" : "body";
  o.balance -= m.damage * (guarded ? 1.95 : 1) * (has(o, 3) ? 0.79 : 1);
  if (guarded && o.balance > 0) {
    o.counter = has(o, 1) ? 0.48 : 0.31;
    o.energy = Math.max(0, o.energy - 5);
    g.events.push({ kind: "block", f, o, region });
    return;
  }
  f.connected = true;
  f.combo++;
  f.chain = (f.chain + m.key).slice(-3);
  f.window = 0.95;
  let special = f.chain === f.c.chain,
    broken = o.balance <= 0;
  let counter = f.counter > 0;
  let amount =
    m.damage *
    (0.68 + f.c.power * 0.004) *
    (1.31 - o.c.end * 0.0036) *
    (counter ? (has(f, 1) ? 1.5 : 1.25) : 1) *
    (special ? 1.5 : 1);
  f.counter = 0;
  state(o, "hurt");
  o.z = 0;
  o.region = region;
  o.combo = 0;
  o.chain = "";
  o.stun = broken
    ? 0.83
    : region === "leg"
      ? 0.46
      : m.damage > 14
        ? 0.34
        : 0.215;
  if (broken) o.balance = 56;
  o.hp = Math.max(0, o.hp - amount);
  o.x = clamp(o.x + f.dir * (m.damage > 15 ? 0.22 : 0.09), -3, 3);
  g.events.push({
    kind: broken
      ? "Quebra de guarda"
      : special
        ? "Sequência especial"
        : counter
          ? "Contra-ataque"
          : m.name,
    f,
    o,
    amount,
    region,
  });
  if (g.opts.points) {
    if (m.key === "v" && g.opts.noSweep) {
      f.fouls++;
      if (f.fouls % 2 === 0) o.score++;
      g.call = "Penalidade • " + f.c.name;
    } else {
      f.score++;
      g.call = "Ponto • " + f.c.name;
    }
    g.signal = m.key === "v" && g.opts.noSweep ? -f.dir : f.dir;
    g.break = 1.18;
  }
}
export function tick(g, p1 = {}, p2 = {}) {
  if (g.winner !== null) return;
  let [a, b] = g.fighters,
    { dummy, points, level, local } = g.opts;
  if (g.break > 0) {
    g.break -= dt;
    if (g.break <= 0)
      for (const f of [a, b]) {
        state(f, "idle");
        f.counter = f.window = f.delay = 0;
        f.guard = f.dip = 0;
        f.plan = {};
        f.x = -0.78 * f.dir;
        f.z = 0;
        f.hp = 100;
        f.balance = 100;
        f.buffer = 0;
      }
    return;
  }
  if (!dummy) g.time = Math.max(0, g.time - dt);
  update(a, b, p1);
  update(b, a, dummy ? {} : local ? p2 : decide(b, a, level ?? 1));
  separate(a, b);
  for (const f of a.move && b.move && a.t - a.move.wind < b.t - b.move.wind
    ? [b, a]
    : [a, b]) {
    strike(g, f, f === a ? b : a);
  }
  if (dummy) {
    if (b.hp <= 0 || b.x > 2.9) {
      b.hp = 100;
      b.x = Math.min(2.8, a.x + 1.3);
      a.x = Math.min(a.x, 1.6);
    }
    return;
  }
  let result = points ? a.score - b.score : a.hp - b.hp;
  if (
    (points
      ? Math.max(a.score, b.score) >= points
      : Math.min(a.hp, b.hp) <= 0) ||
    (!g.time && result !== 0)
  )
    g.winner = result > 0 ? 0 : 1;
  else if (!g.time) {
    g.time = 15;
    g.events.push({ kind: "Prorrogação" });
  }
}
