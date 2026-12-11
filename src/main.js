import { Replay } from "./replay.js";
let reel;
import { icon, header, home, ui, button, tool, notify } from "./ui.js";
import { save, store } from "./save.js";
import { roster, styles, arenas, modes, levels, moves } from "./data.js";
import { engine } from "./render.js";
import { create, tick, dt } from "./combat.js";
import { story, finish, opponent } from "./progression.js";
import { read, clear, key, touch, bindTouch } from "./input.js";
import { sound, unlock } from "./audio.js";
let screen = "main",
  mode = 0,
  p = 0,
  q = 1,
  arena = 0,
  n = 0,
  g,
  renderer,
  remap = -1,
  menuIndex = 0,
  carry = 100,
  more = false,
  call = "",
  ttl = 0,
  stop = 0,
  over = 0,
  history = [],
  boutTime = 0;
const canvas = document.querySelector("canvas");
const ready = engine(canvas)
  .then((r) => {
    renderer = r;
    r.setQuality(save.quality);
    if (screen === "select" || screen === "rival") preview();
  })
  .catch((e) => {
    console.error(e);
    notify("Falha ao iniciar WebGL 2 ou carregar os recursos.");
  });
const labels = [
  "Esquerda",
  "Direita",
  "Abaixar",
  "Soco",
  "Chute",
  "Defesa",
  "Esquiva",
  "Giro",
];
const cta = (act, label) => button(act, label + icon("next"), "cta");
const grid = (a) => '<div class="grid">' + a.join("") + "</div>";
const select = (key, label, options, offset = 0) =>
  `<label class="line">${label}<select data-key="${key}">${options.map((o, i) => `<option value="${i + offset}" ${save[key] === i + offset ? "selected" : ""}>${o}</option>`).join("")}</select></label>`;
function panel(title, html) {
  ui.innerHTML =
    header(title, false, save.mute) +
    '<section class="panel">' +
    html +
    "</section>";
}
function preview() {
  if (!renderer) return;
  let c = roster[screen === "select" ? p : q];
  g = create(c, c);
  renderer.size();
  renderer.setup(g, arena);
}
function show(s, remember = true) {
  if (remember && s !== screen) history.push(screen);
  screen = s;
  remap = -1;
  clear();
  ui.scrollTop = 0;
  document.body.className = ["rival", "select"].includes(s) ? "select" : s;
  if (s === "main") {
    history = [];
    menuIndex = 0;
    ui.innerHTML = home(save);
    focusRow(0);
    ui.querySelectorAll(".row").forEach(
      (el, i) => (el.onpointerenter = () => focusRow(i)),
    );
  } else if (s === "modes") {
    panel(
      "Menu principal",
      "<h2>Modos de jogo</h2>" +
        grid(
          modes.map((m, i) =>
            button(
              "play" + i,
              icon(
                [
                  "fight",
                  "book",
                  "modes",
                  "modes",
                  "bolt",
                  "target",
                  "belt",
                  "people",
                ][i],
              ) + m,
            ),
          ),
        ),
    );
  } else if (s === "help") {
    panel(
      "Guia de combate",
      `<h2>Como jogar</h2><div class="box"><h3>Comandos</h3>${labels.map((l, i) => `<div class="line">${l}<span>J1 <kbd>${save.bindings[i]}</kbd> &nbsp; J2 <kbd>${save.bindings[i + 8]}</kbd></span></div>`).join("")}</div>
 <div class="box"><h3>Combinações</h3>Avance + soco para o soco forte. Avance + chute para o lateral. Recue + chute para o circular. Abaixo + chute para a rasteira. Defenda embaixo contra rasteiras e em cima contra os demais golpes. Ataque logo após bloquear ou esquivar para contra-atacar.<p>A barra dourada indica resistência. A branca indica equilíbrio. A guarda quebra ao esgotá-la. Em torneios, cada golpe limpo vale um ponto. Duas infrações dão um ponto ao rival.</p>Esc pausa. No celular, use a tela cheia na horizontal. Controle padrão Xbox usa direcional, A, B, LB, RB e X.</div>`,
    );
  } else if (s === "settings") {
    panel(
      "Opções",
      '<h2>Configurações</h2><div class="box">' +
        select("quality", "Qualidade", ["Baixa", "Média", "Alta", "Ultra"]) +
        select("level", "Dificuldade", levels) +
        ["music", "fx", "ambient"]
          .map(
            (k, i) =>
              `<label class="line">${["Música", "Efeitos", "Ambiente"][i]}<input type="range" data-key="${k}" value="${save[k]}"></label>`,
          )
          .join("") +
        '</div><div class="box"><h3>Teclado</h3>' +
        labels
          .map(
            (l, i) =>
              `<div class="line">${l}<span>${[i, i + 8].map((k) => button("key" + k, "J" + (k < 8 ? 1 : 2) + " · " + (remap === k ? "…" : save.bindings[k]), "box")).join(" ")}</span></div>`,
          )
          .join("") +
        "</div>",
    );
  } else if (s === "select" || s === "rival") {
    let first = s === "select",
      c = roster[first ? p : q];
    panel(
      modes[mode],
      `<small>${first ? "Jogador 1" : mode === 7 ? "Jogador 2" : "Adversário"} • ${styles[c.style]}</small><h2>${c.name}</h2>` +
        grid(
          roster.map((r, i) =>
            button("pick" + i, r.name, r === c ? "active" : ""),
          ),
        ) +
        `<div class="stats">Velocidade <b>${c.speed}</b> Força <b>${c.power}</b> Resistência <b>${c.end}</b></div><p>${[...c.chain].map((k) => moves[k].name).join(" › ")}</p>` +
        cta("choose", "Confirmar"),
    );
    preview();
  } else if (s === "arena") {
    panel(
      modes[mode],
      "<h2>Escolha a arena</h2>" +
        grid(
          arenas.map((a, i) =>
            button(
              "stage" + i,
              '<span class="thumb t' + i + '"></span>' + a,
              i === arena ? "active" : "",
            ),
          ),
        ) +
        (mode !== 7 && mode !== 5
          ? select("level", "Dificuldade", levels)
          : "") +
        cta("start", "Lutar"),
    );
  } else if (s === "brief") {
    let [title, name, line, id, index] = story[save.chapter % 4];
    q = opponent(mode, n, p);
    arena =
      mode === 1
        ? index
        : mode === 2
          ? 3
          : mode === 3
            ? 4
            : mode === 6
              ? save.career % 7
              : n % 7;
    let text =
      mode === 1
        ? `<small>Capítulo ${(save.chapter % 4) + 1} de 4${save.chapter % 4 ? " • Estilo extra " + styles[[2, 0, 3][(save.chapter % 4) - 1]] : ""}</small><h2>${title}</h2><p><b>${name}</b> — ${line}</p>`
        : mode === 6
          ? `<h2>Carreira • ${save.career} vitórias</h2><p>Uma técnica complementar a cada três vitórias.</p>`
          : "<h2>" + modes[mode] + "</h2>";
    panel(
      modes[mode],
      text +
        `<div class="box"><small>${arenas[arena]} • ${[2, 3].includes(mode) ? (n === (mode === 2 ? 2 : 6) ? "Final" : "Etapa " + (n + 1)) : "Duelo " + (n + 1)}</small><h3>${roster[p].name} × ${roster[q].name}</h3>` +
        ([2, 3].includes(mode)
          ? select("points", "Pontos para vencer", [1, 2, 3, 4, 5, 6, 7], 1) +
            '<label class="line">Proibir rasteiras<input type="checkbox" data-key="noSweep" ' +
            (save.noSweep ? "checked" : "") +
            '></label><label class="line">Tempo em segundos<input type="range" min="30" max="180" step="30" value="' +
            save.round +
            '" data-key="round"><output>' +
            save.round +
            "</output></label>"
          : "") +
        (mode === 6
          ? select(
              "boost",
              "Técnica extra",
              [
                "Nenhuma",
                ...[
                  "Pressão",
                  "Contra-ataque",
                  "Velocidade",
                  "Equilíbrio",
                ].slice(0, Math.floor(save.career / 3)),
              ],
              -1,
            )
          : "") +
        select("level", "Dificuldade", levels) +
        "</div><br>" +
        cta("start", "Lutar"),
    );
  }
}
function focusRow(i) {
  menuIndex = (i + 4) % 4;
  ui.querySelectorAll(".row").forEach((r, j) =>
    r.classList.toggle("active", menuIndex === j),
  );
}
function hud() {
  const side = (f, i) =>
    `<div class="side">${i && mode === 5 ? "Boneco" : f.c.name} <b id="score${i}"></b>${["hp", "energy", "balance"].map((k) => `<div class="meter ${k}"><div id="${k + i}"></div></div>`).join("")}<span id="combo${i}"></span></div>`;
  ui.innerHTML =
    '<div class="hud">' +
    side(g.fighters[0], 0) +
    '<div class="clock"><div id="timer"></div>' +
    tool("pause", "Pausar", "pause") +
    "</div>" +
    side(g.fighters[1], 1) +
    '</div><div class="call"></div>' +
    touch();
  bindTouch();
}
function refresh() {
  const set = (el, v) => {
    if (el.textContent !== v) el.textContent = v;
  };
  g.fighters.forEach((f, i) => {
    for (let k of ["hp", "energy", "balance"])
      document.getElementById(k + i).style.width = f[k] + "%";
    set(
      document.getElementById("score" + i),
      g.opts.points ? " • " + f.score + "/" + g.opts.points : "",
    );
    set(
      document.getElementById("combo" + i),
      f.combo > 1 ? f.combo + " golpes" : "",
    );
  });
  set(
    document.querySelector("#timer"),
    mode === 5 ? "∞" : String(Math.ceil(g.time)),
  );
  set(
    document.querySelector(".call"),
    g.break > 0 ? g.call : ttl > 0 ? call : "",
  );
}
async function start() {
  await ready;
  if (!renderer) return notify("Ative WebGL 2 para jogar");
  screen = "fight";
  document.body.className = "play";
  clear();
  reel = new Replay();
  acc = 0;
  g = create(roster[p], roster[q], {
    level: Math.min(
      4,
      save.level + ([2, 3, 4].includes(mode) ? Math.floor(n / 3) : 0),
    ),
    local: mode === 7,
    dummy: mode === 5,
    points: [2, 3].includes(mode) ? save.points : 0,
    noSweep: save.noSweep,
    time: [2, 3].includes(mode) ? save.round : 90,
    boost:
      mode === 6
        ? save.boost
        : mode === 1 && save.chapter % 4
          ? [2, 0, 3][(save.chapter % 4) - 1]
          : -1,
  });
  g.fighters[0].hp = carry;
  renderer.size();
  renderer.setup(g, arena);
  hud();
  refresh();
  call = "Lutem!";
  ttl = 0.76;
  stop = over = boutTime = 0;
}
function modal(title, msg, buttons) {
  ui.insertAdjacentHTML(
    "beforeend",
    '<div class="modal"><h2>' +
      title +
      "</h2><p>" +
      msg +
      "</p>" +
      buttons +
      button("main", "Menu principal") +
      "</div>",
  );
}
function pause() {
  if (screen === "fight" && g.winner === null) {
    screen = "paused";
    clear();
    modal(
      "Pausa",
      modes[mode] + " • " + arenas[arena],
      cta("resume", "Continuar") + button("start", "Reiniciar"),
    );
  } else if (screen === "paused") {
    screen = "fight";
    ui.querySelector(".modal").remove();
    clear();
  }
}
function result() {
  screen = "result";
  let won = g.winner === 0;
  const resetRun = !won && [2, 3, 4].includes(mode);
  more = finish(mode, n, won);
  let msg =
    mode === 1 && won && !more
      ? "A bolsa garantiu a reforma. Agora os dois dojos treinam juntos."
      : mode === 4
        ? "Vitórias consecutivas • " + (n + Number(won))
        : modes[mode] + " • " + arenas[arena];
  modal(
    mode === 7
      ? roster[won ? p : q].name + " venceu"
      : won
        ? [2, 3].includes(mode) && !more
          ? "Campeão"
          : "Vitória"
        : "Derrota",
    msg,
    cta(
      more ? "next" : won || resetRun ? "again" : "start",
      more
        ? "Continuar"
        : resetRun
          ? "Recomeçar"
          : won
            ? "Jogar de novo"
            : "Revanche",
    ) + button("replay", "Replay"),
  );
}
function go(a) {
  if (!a) return;
  sound("click");
  let i = Number(a.match(/\d+$/)?.[0]);
  if (a === "back") {
    let previous = history.pop() || "main";
    if (screen === "brief" && n > 0) {
      n = 0;
      carry = 100;
    }
    show(previous, false);
  } else if (a === "sound") {
    save.mute = !save.mute;
    store();
    ui.querySelector("[data-do=sound]").outerHTML = tool(
      "sound",
      save.mute ? "Ativar som" : "Silenciar",
      save.mute ? "mute" : "sound",
    );
  } else if (a === "full") {
    if (document.fullscreenElement) document.exitFullscreen();
    else
      document.documentElement
        .requestFullscreen?.()
        .then(() =>
          window.screen.orientation?.lock?.("landscape").catch(() => {}),
        )
        .catch(() => notify("Tela cheia indisponível"));
  } else if (a.startsWith("play")) {
    mode = i;
    n = 0;
    carry = 100;
    if (mode === 1) p = 0;
    show(mode === 1 ? "brief" : "select");
  } else if (a.startsWith("pick")) {
    if (screen === "select") p = i;
    else q = i;
    show(screen, false);
  } else if (a === "choose") {
    if (screen === "select" && [0, 7].includes(mode)) {
      q = (p + 1) % 8;
      show("rival");
    } else show([0, 7, 5].includes(mode) ? "arena" : "brief");
  } else if (a.startsWith("stage")) {
    arena = i;
    show("arena", false);
  } else if (a.startsWith("key")) {
    remap = i;
    notify("Pressione a nova tecla");
  } else if (a === "replay") {
    screen = "replay";
    reel.play();
    ui.querySelector(".modal").hidden = true;
    ui.querySelector(".hud").hidden = true;
    ui.querySelector(".touch").style.display = "none";
    ui.querySelector(".call").innerHTML = button(
      "skip",
      "Replay • Sair",
      "box",
    );
  } else if (a === "skip") {
    screen = "result";
    ui.querySelector(".modal").hidden = false;
    ui.querySelector(".call").textContent = "";
    ui.querySelector(".hud").hidden = false;
    renderer.draw(g, boutTime, 0.1);
  } else if (a === "start") start();
  else if (a === "next") {
    if (mode === 4) carry = Math.min(100, g.fighters[0].hp + 18);
    n++;
    show("brief", false);
  } else if (a === "again") {
    n = 0;
    carry = 100;
    if ([0, 7].includes(mode)) start();
    else show("brief", false);
  } else if (["pause", "resume"].includes(a)) pause();
  else show(a);
}
ui.onclick = (e) => {
  unlock();
  go(e.target.closest("button")?.dataset.do);
};
ui.oninput = (e) => {
  let t = e.target,
    k = t.dataset.key;
  if (k) {
    save[k] = t.type === "checkbox" ? t.checked : +t.value;
    store();
    if (k === "quality") renderer?.setQuality(save.quality);
    if (k === "round") t.nextElementSibling.value = t.value;
  }
};
addEventListener("keydown", (e) => {
  if (e.repeat) return;
  unlock();
  let k = e.key.toLowerCase();
  if (remap >= 0) {
    e.preventDefault();
    if (k !== "escape" && k.length < 16) {
      let j = save.bindings.indexOf(k);
      if (j >= 0) save.bindings[j] = save.bindings[remap];
      save.bindings[remap] = k;
      store();
    }
    notify("");
    show("settings", false);
    return;
  }
  if (k === "escape" && screen === "replay") {
    go("skip");
    return;
  }
  if (k === "escape") {
    if (["paused", "fight"].includes(screen)) pause();
    else go(screen === "result" ? "main" : "back");
    return;
  }
  if (screen === "fight") {
    e.preventDefault();
    key(k, true);
    return;
  }
  if (
    screen === "main" &&
    ["arrowdown", "arrowup", "enter"].includes(k) &&
    !(k === "enter" && document.activeElement.matches("button:focus-visible"))
  ) {
    e.preventDefault();
    if (k === "enter") ui.querySelector(".active").click();
    else focusRow(menuIndex + (k === "arrowdown" ? 1 : -1));
  }
});
addEventListener("keyup", (e) => key(e.key.toLowerCase(), false));
addEventListener("blur", () => {
  clear();
  if (screen === "fight") pause();
});
let last = performance.now(),
  acc = 0;
function loop(now) {
  const delta = Math.min(0.12, (now - last) / 1000);
  last = now;
  if (renderer && g) {
    if (screen === "fight") {
      ttl -= delta;
      acc += Math.max(0, delta - stop);
      stop = Math.max(0, stop - delta);
      while (acc >= dt && g.winner === null && stop <= 0) {
        let prev = g.fighters.map((f) => [
          f.move,
          Math.floor(f.step / Math.PI),
        ]);
        tick(g, read(0, 1), mode === 7 ? read(1, -1) : {});
        acc -= dt;
        boutTime += dt;
        reel.capture(g, boutTime);
        const crowd = arena === 3 || arena === 4;
        if (boutTime % 1.5 < dt) sound("room", 0, crowd);
        g.fighters.forEach((f, i) => {
          if (f.move && !prev[i][0]) sound("air", f.x);
          if (prev[i][1] !== Math.floor(f.step / Math.PI)) sound("step", f.x);
        });
        for (let e of g.events.splice(0)) {
          renderer.impact(e);
          sound(e.amount ? "hit" : "block", e.o?.x, crowd);
          stop = e.amount > 14 ? 0.065 : 0.026;
          call = e.kind === "block" ? "Bloqueio" : e.kind;
          ttl = 0.54;
        }
      }
      if (stop > 0 && acc > 0) {
        const consumed = Math.min(stop, acc);
        acc -= consumed;
        stop -= consumed;
      }
      if (g.winner !== null) {
        acc = 0;
        over += delta;
        g.fighters[1 - g.winner].fall = over;
        if (over > 0.85) result();
      }
      refresh();
      renderer.draw(g, boutTime, delta);
    } else if (screen === "replay") {
      let frame = reel.next(delta);
      if (frame) renderer.draw(frame, frame.time, delta);
      else go("skip");
    } else if (["select", "rival"].includes(screen))
      renderer.draw(g, now / 1000, delta, true);
  }
  requestAnimationFrame(loop);
}
show("main");
requestAnimationFrame(loop);
