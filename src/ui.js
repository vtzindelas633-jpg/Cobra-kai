import "@fontsource/anton/latin-400.css";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/barlow/latin-600.css";
import "./theme.css";
const paths = {
  sound: "M2 9h4l5-5v16l-5-5H2z M15 8q4 4 0 8 M18 4q8 8 0 16",
  mute: "M2 9h4l5-5v16l-5-5H2z M16 9l6 6m0-6-6 6",
  gear: "M10 2h4l.7 2.4 2 .9 2.3-1 2.2 3.4-1.8 2V14l1.8 2-2.2 3.4-2.3-.8-2 .9L14 22h-4l-.8-2.5-2-.9-2.2.8L2.8 16l1.7-2V9.7l-1.7-2L5 4.3l2.2 1 2-.9z M15.4 12a3.4 3.4 0 1 1-6.8 0 3.4 3.4 0 1 1 6.8 0",
  full: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
  fight:
    "M2 2l4 1 13 14-2 2L3 6z M14 21l7-7m-3 4 4 4M14 8l4-5 4-1-1 4-5 5M10 14l-5 5m-2-5 7 7m-4-3-4 4",
  modes:
    "M8 3h8v6q0 5-4 6-4-1-4-6z M8 5H3q0 7 6 7m7-7h5q0 7-6 7m-3 3v5m-5 1h10",
  train:
    "M6 3l-3 3 4 4 3-3z M3 8l-2 2 3 3 2-2m12 10 3-3-4-4-3 3z M21 16l2-2-3-3-2 2M9 9l6 6M14 2l8 8M2 14l8 8",
  pad: "M7 6h10q3 0 4 5l1 6q-1 4-4 1l-3-3H9l-3 3q-4 3-4-1l1-6q1-5 4-5z M6 11h4m-2-2v4m7-1h.1m2-2h.1",
  next: "M5 5l7 7-7 7m8-14 7 7-7 7",
  back: "M21 12H3m7-7-7 7 7 7",
  pause: "M8 4v16m8-16v16",
  bolt: "M14 2 4 14h7l-1 8 10-12h-7z",
  target:
    "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 11v2",
  book: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  people:
    "M12 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M1 21v-2a7 6 0 0 1 14 0v2M16 5q6 4 0 7M18 15q4 1 4 6",
  belt: "M2 9l20-2v5L2 14zM9 13l-5 5 4 2 4-7 5 7 4-2-6-6",
};
export const icon = (k) =>
  '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="' +
  paths[k] +
  '"/></svg>';
export const ui = document.querySelector("#ui");
export const button = (action, label, cls = "") =>
  `<button class="${cls}" data-do="${action}">${label}</button>`;
export const tool = (action, label, k) =>
  `<button data-do="${action}" class="tool" title="${label}" aria-label="${label}">${icon(k)}</button>`;
export function header(title, home = false, mute = false) {
  return `<header><div class="brand">${home ? `<svg viewBox="0 0 48 42" fill="#ed2924"><path d="M0 1q24 5 48 0l-4 7-30 1-2 5h7l2-4h6l-1 4h9l-1-4h6l1 4h4v5h-4l3 21h-8l-2-21H14l-2 21H4l3-21H3v-5h5l1-5H4Z"/></svg>` : tool("back", "Voltar", "back")}<i></i>${title}</div><nav>${tool("sound", mute ? "Ativar som" : "Silenciar", mute ? "mute" : "sound")}${tool("settings", "Configurações", "gear")}${tool("full", "Tela cheia", "full")}</nav></header>`;
}
export const row = (action, title, k) =>
  button(action, `<span>${icon(k)}${title}${icon("next")}</span>`, "row");
export function home(save) {
  return (
    header("Menu principal", true, save.mute) +
    `<section class="home">
 <h1><span>KARATE</span><strong>RIVALS</strong></h1>
 <div class="menu">${row("play0", "Luta rápida", "fight")}${row("modes", "Modos de jogo", "modes")}${row("play5", "Treinamento", "target")}${row("help", "Como jogar", "pad")}</div>
 </section><footer><div class="hints"><kbd>↑</kbd><kbd>↓</kbd> Navegar <kbd>Enter</kbd> Selecionar</div><div class="rank">${icon("belt")} Faixa ${["branca", "amarela", "laranja", "verde", "azul", "roxa", "marrom", "preta"][Math.min(7, Math.floor(save.wins / 3))]} <i></i> <b>Nív. ${1 + Math.floor(save.wins / 3)}</b></div></footer>`
  );
}
export function notify(s) {
  let n = document.querySelector("#notice");
  n.textContent = s;
  clearTimeout(notify.id);
  notify.id = setTimeout(() => (n.textContent = ""), 2400);
}
