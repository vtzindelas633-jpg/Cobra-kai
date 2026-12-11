import { save, store } from "./save.js";
export const story = [
  [
    "Uma vaga no dojo",
    "Lia",
    "Fecharam nosso ginásio para reformas. O Dojo do Sol só oferece uma bolsa. Mostre que consegue ler minha guarda.",
    6,
    2,
  ],
  [
    "Antigos parceiros",
    "Raul",
    "Treinamos juntos por anos e você saiu sem avisar. Quer a minha vaga na equipe? Vai ter que me alcançar.",
    2,
    5,
  ],
  [
    "A proposta",
    "Ken",
    "Minha academia cobre a reforma se você abandonar sua equipe. Ainda prefere disputar o prêmio?",
    4,
    3,
  ],
  [
    "Uma última chance",
    "Otto",
    "Seu ginásio precisa do prêmio e o meu também. Depois da final, podemos juntar as equipes. Agora, em guarda!",
    5,
    4,
  ],
];
export function opponent(mode, n, p) {
  let id = mode === 1 ? story[save.chapter % 4][3] : (p + 1 + (n % 7)) % 8;
  return id === p ? (p + 1) % 8 : id;
}
export function finish(mode, n, won) {
  if (!won) return false;
  if (mode !== 7) save.wins++;
  if (mode === 1) save.chapter++;
  if (mode === 6) save.career++;
  store();
  return (
    mode === 4 ||
    (mode === 1 && save.chapter % 4 !== 0) ||
    (mode === 2 && n < 2) ||
    (mode === 3 && n < 6)
  );
}
