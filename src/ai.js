import { moves } from "./data.js";
export function decide(f, o, level, random = Math.random) {
  const d = Math.abs(f.x - o.x),
    skill = [0.15, 0.38, 0.57, 0.77, 0.92][level],
    risk = [0.84, 0.37, 0.67, 0.52][f.c.style];
  if (f.delay > 0) return { ...f.plan, hit: null };
  f.delay = 0.095 + (1 - skill) * (0.22 + random() * 0.32);
  const plan = (f.plan = {});
  const repeated =
    o.counter <= 0 &&
    o.window > -0.6 &&
    o.history.length >= 3 &&
    new Set(o.history.slice(-3)).size === 1;
  const danger = o.move && o.t < o.move.wind && d < 1.45;
  if (
    (danger || (repeated && d < 1.25)) &&
    f.counter <= 0 &&
    random() < Math.min(0.94, skill + (repeated ? 0.22 : 0))
  ) {
    if (random() < 0.24 && f.energy > 22) plan.dodge = true;
    else {
      plan.block = true;
      plan.down = (o.move?.key || o.history.at(-1)) === "v";
    }
  } else if (f.energy < 19) {
    plan.axis = -f.dir;
    plan.block = d < 1;
  } else if (d > 1.14) {
    plan.axis = f.dir;
  } else if (
    f.counter > 0 ||
    (o.move && o.t > o.move.wind + o.move.active) ||
    random() < risk + 0.19
  ) {
    let list =
      d > 1
        ? "klrs"
        : o.state === "block"
          ? "vsh"
          : f.c.id === 3
            ? "jvkl"
            : f.c.chain + "jhk";
    let hit = list[Math.floor(random() * list.length)];
    if (random() < skill && f.chain && f.c.chain.startsWith(f.chain))
      hit = f.c.chain[f.chain.length] || hit;
    if (f.energy >= moves[hit].cost) return { hit };
  } else if (random() < 0.5) plan.axis = -f.dir;
  else plan.block = true;
  return plan;
}
