import { save } from "./save.js";
let ctx,
  noise,
  beat = 0;
export function unlock() {
  if (ctx) {
    if (ctx.state === "suspended") ctx.resume();
    return;
  }
  ctx = new AudioContext();
  noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const a = noise.getChannelData(0);
  for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
  setInterval(() => {
    if (save.mute || document.hidden) return;
    let n = beat++ % 32;
    if (n % 4 === 0)
      tone(
        [73, 73, 87, 65, 73, 98, 87, 55][n / 4],
        0.58,
        0.24,
        "music",
        0,
        "triangle",
      );
    if (n % 8 === 0 || n % 8 === 3)
      tone(120, 0.19, 0.52, "music", 0, "sine", 36);
    if (n % 4 === 2) tone(5600, 0.06, 0.07, "music");
    if ([0, 6, 10, 19, 23, 26].includes(n))
      tone(
        [293, 349, 440, 392][Math.floor(n / 8)],
        0.44,
        0.105,
        "music",
        0.38,
        "triangle",
      );
  }, 156);
}
function tone(freq, len, vol, bus = "fx", x = 0, wave, end) {
  if (!ctx || save.mute || !save[bus]) return;
  let t = ctx.currentTime,
    source = wave ? ctx.createOscillator() : ctx.createBufferSource();
  let filter = ctx.createBiquadFilter(),
    pan = ctx.createStereoPanner(),
    gain = ctx.createGain();
  if (wave) {
    source.type = wave;
    source.frequency.value = freq;
    if (end) source.frequency.exponentialRampToValueAtTime(end, t + len);
  } else {
    source.buffer = noise;
    filter.type = "bandpass";
    filter.frequency.value = freq;
  }
  pan.pan.value = Math.max(-1, Math.min(1, x / 3));
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime((vol * save[bus]) / 100, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
  source.connect(filter).connect(gain).connect(pan).connect(ctx.destination);
  if (wave) filter.frequency.value = 5000;
  source.start(t);
  source.stop(t + len);
}
export function sound(e, x = 0, crowd = false) {
  if (e === "step") tone(270, 0.13, 0.21, "fx", x);
  else if (e === "air") tone(820, 0.32, 0.2, "fx", x);
  else if (e === "room")
    tone(crowd ? 830 : 310, 1.9, crowd ? 0.13 : 0.06, "ambient");
  else if (e === "hit" || e === "block") {
    tone(154, 0.18, 0.78, "fx", x, "sine", 39);
    tone(e === "hit" ? 1300 : 540, 0.18, 0.58, "fx", x);
    if (crowd) tone(650, 1.1, 0.33, "ambient", x);
  } else tone(640, 0.08, 0.18, "fx", 0, "triangle", 260);
}
