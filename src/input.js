import { save } from "./save.js";
const held = new Set(),
  pressed = new Set();
let axis = 0,
  down = false;
export function key(k, on) {
  if (on) {
    if (!held.has(k)) pressed.add(k);
    held.add(k);
  } else held.delete(k);
}
export function clear() {
  held.clear();
  pressed.clear();
  axis = 0;
  down = false;
}
export function read(i, dir) {
  let pad = navigator.getGamepads?.()[i];
  const codes = save.bindings.slice(i * 8, i * 8 + 8);
  const [left, right, low, p, k, b, d, s] = codes;
  {
    [14, 15, 13, 0, 1, 4, 5, 2].forEach((n, j) =>
      key(
        "pad" + codes[j],
        pad &&
          (pad.buttons[n]?.pressed ||
            (j === 0 && pad.axes[0] < -0.4) ||
            (j === 1 && pad.axes[0] > 0.4) ||
            (j === 2 && pad.axes[1] > 0.4)),
      ),
    );
  }
  const active = (set, k) => set.has(k) || set.has("pad" + k);
  let a =
      (!i && axis) || Number(active(held, right)) - Number(active(held, left)),
    c = (!i && down) || active(held, low);
  let hit = active(pressed, s)
    ? "s"
    : active(pressed, k)
      ? c
        ? "v"
        : a === dir
          ? "l"
          : a === -dir
            ? "r"
            : "k"
      : active(pressed, p)
        ? a === dir
          ? "h"
          : "j"
        : null;
  let out = {
    axis: a,
    down: c,
    hit,
    block: active(held, b),
    dodge: active(pressed, d),
  };
  codes.forEach((x) => {
    pressed.delete(x);
    pressed.delete("pad" + x);
  });
  return out;
}
export function touch() {
  return (
    '<div class="touch"><div id="stick"><div></div></div>' +
    ["Soco", "Chute", "Defesa", "Esquiva", "Giro"]
      .map(
        (n, i) =>
          `<button data-touch="${i + 3}" style="right:${[16, 0, 32, 48, 8][i]}vh;bottom:${[0, 6, 2, 0, 21][i]}vh">${n}</button>`,
      )
      .join("") +
    "</div>"
  );
}
export function bindTouch() {
  document.querySelectorAll(".touch>*").forEach((el) => {
    let id = null;
    function update(e) {
      if (e.pointerId !== id || !el.id) return;
      const r = el.getBoundingClientRect(),
        x = (e.clientX - r.left) / r.width - 0.5,
        y = (e.clientY - r.top) / r.height - 0.5;
      axis = Math.abs(x) > 0.14 ? Math.sign(x) : 0;
      down = y > 0.18;
      el.firstChild.style.transform =
        "translate(" +
        Math.max(-75, Math.min(75, x * 220)) +
        "%," +
        Math.max(-75, Math.min(75, y * 220)) +
        "%)";
    }
    el.onpointerdown = (e) => {
      e.preventDefault();
      id = e.pointerId;
      el.setPointerCapture(id);
      if (el.id) update(e);
      else key(save.bindings[el.dataset.touch], true);
    };
    el.onpointermove = update;
    el.onlostpointercapture = (e) => {
      if (id !== e.pointerId) return;
      id = null;
      if (el.id) {
        axis = 0;
        down = false;
        el.firstChild.style.transform = "";
      } else key(save.bindings[el.dataset.touch], false);
    };
  });
}
