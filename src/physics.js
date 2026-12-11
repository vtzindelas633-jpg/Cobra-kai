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
// Each vulnerable region is a vertical capsule in the fighter's frame.
// Expand it by the striking glove/foot radius for the point contact test.
function region(o, m) {
  const size = o.c.size;
  const drop = o.dip * 0.24;
  if (m.y < 0.5)
    return {
      offset: 0.23 * size,
      min: 0.12 * size,
      max: 0.54 * size,
      r: 0.091 * size,
    };
  if (m.y > 1.3)
    return {
      offset: 0.064 * size,
      min: (1.43 - drop) * size,
      max: (1.57 - drop) * size,
      r: 0.103 * size,
    };
  return {
    offset: 0.016 * size,
    min: (0.88 - drop) * size,
    max: (1.29 - drop) * size,
    r: 0.146 * size,
  };
}
export function target(f, o) {
  const m = f.move,
    box = region(o, m);
  const radius = box.r + (m.kick ? 0.065 : 0.053) * f.c.size;
  const center = Math.abs(o.x - f.x) - box.offset;
  const y = m.y * o.c.size;
  const dy = y - clamp(y, box.min, box.max);
  const edge = Math.sqrt(Math.max(0, radius ** 2 - dy ** 2));
  const x = clamp(center - edge + 0.008, 0.18, m.reach * f.c.size);
  return { x, y: m.y * o.c.size, radius, box, center };
}
export function contact(f, o) {
  const { x, y, radius, box, center } = target(f, o);
  const dy = y - clamp(y, box.min, box.max);
  return Math.hypot(center - x * extension(f), dy, o.z - f.z) <= radius;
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
