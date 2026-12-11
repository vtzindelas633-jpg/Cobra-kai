// Keep only the last two seconds of poses. Replays never advance the match.
export class Replay {
  frames = [];
  step = 0;
  capture(g, time) {
    if (++this.step % 4 && g.winner === null) return;
    const fighters = g.fighters.map((f) => ({
      ...f,
      history: undefined,
      plan: undefined,
    }));
    this.frames.push({
      fighters,
      time,
      opts: g.opts,
      winner: g.winner,
      break: g.break,
      signal: g.signal,
    });
    if (this.frames.length > 60) this.frames.shift();
  }
  play() {
    this.position = 0;
  }
  next(delta) {
    this.position += delta * 15;
    return this.frames[Math.floor(this.position)];
  }
}
