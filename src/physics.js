export const clamp = (x, l = 0, h = 1) => Math.min(h, Math.max(l, x));
export const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
export function extension(f) {
  let m = f.move;
  if (!m) return 0;
  return (
    smooth((f.t / m.wind - 0.35) / 0.65) *
    (1 - smooth((f.t - m.wind - m.active) / m.recover))
  );
}
export function target(f, o) {
  const m = f.move,
    dist = Math.abs(o.x - f.x),
    low = m.y < 0.5;
  const radius = low ? 0.29 : 0.17;
  const y = m.y * o.c.size;
  const reach = Math.min(
    m.reach * f.c.size,
    Math.max(0.22, dist - radius + 0.045),
  );
  return { x: reach, y, radius };
}
export function contact(f, o) {
  const { x, y, radius } = target(f, o);
  let height = o.c.size * (o.state === "low" ? 1.29 : 1.7);
  return (
    y < height &&
    Math.hypot(Math.abs(f.x - o.x) - x * extension(f), o.z - f.z) <=
      radius + 0.01
  );
}
export function separate(a, b) {
  const overlap = 0.61 - (b.x - a.x);
  if (overlap > 0) {
    a.x = clamp(a.x - overlap / 2, -3, 2.39);
    b.x = a.x + 0.61;
    if (b.x > 3) {
      b.x = 3;
      a.x = 2.39;
    }
  }
}
