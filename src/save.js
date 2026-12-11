export const save = {
  wins: 0,
  chapter: 0,
  level: 1,
  quality: matchMedia("(pointer:coarse)").matches ? 0 : 2,
  round: 90,
  points: 3,
  noSweep: false,
  music: 25,
  fx: 65,
  ambient: 40,
  boost: -1,
  career: 0,
  mute: false,
  bindings: [
    "a",
    "d",
    "s",
    "j",
    "k",
    "l",
    "i",
    "o",
    "arrowleft",
    "arrowright",
    "arrowdown",
    "1",
    "2",
    "3",
    "4",
    "5",
  ],
};
try {
  Object.assign(save, JSON.parse(localStorage.getItem("kr1")));
} catch {}
export function store() {
  try {
    localStorage.setItem("kr1", JSON.stringify(save));
  } catch {}
}
