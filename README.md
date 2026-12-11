# Karate Rivals

Jogo de karatê em português, em terceira pessoa, feito com Three.js e WebGL 2. A distribuição é estática e usa recursos locais. A partida não requer conta, banco de dados ou serviço de jogo.

![Tela de abertura](docs/menu.jpg)

[Combate no dojo](docs/fight.jpg) · [Versus em paisagem com controles de toque](docs/versus.jpg)

## Execução

Com Node.js 24 e npm, execute na raiz do repositório.

```sh
npm ci
npm run dev
```

Abra a URL HTTP exibida pelo Vite em um navegador com WebGL 2. No Android, use o Chrome em paisagem. Toque no ícone de tela cheia. O bloqueio de orientação depende do navegador. O som inicia com a primeira interação. Em aparelhos intermediários, comece com a qualidade Baixa.

Para gerar a distribuição e testá-la localmente, use os comandos abaixo.

```sh
npm run build
npx vite preview --host 127.0.0.1 --port 4173
```

A pasta `dist/` pode ser hospedada em um subdiretório. Preserve sua estrutura. Abrir o HTML diretamente via `file://` pode bloquear módulos e arquivos GLB.

## Comandos padrão

| Ação | Jogador 1 | Jogador 2 | Controle padrão |
|---|---|---|---|
| Deslocamento | A / D | ← / → | Direcional ou analógico esquerdo |
| Abaixar para combinação | S | ↓ | Baixo |
| Soco | J | 1 | A |
| Chute | K | 2 | B |
| Defesa | L | 3 | LB |
| Esquiva | I | 4 | RB |
| Giratório | O | 5 | X |

Use **Esc** para pausar ou voltar. A engrenagem permite trocar teclas, volumes, qualidade e nível da IA. As teclas numéricas do segundo jogador usam os valores de 1 a 5. Em telas sensíveis ao toque, mantenha o joystick deslocado e pressione o botão com outro dedo.

- Avançar com soco faz um soco forte. Avançar com chute faz um lateral. Recuar com chute faz um circular. Baixo com chute executa a rasteira.
- Segure a defesa para bloquear ataques altos e médios. Combine com baixo contra rasteiras. Ataque imediatamente após bloquear ou esquivar para aproveitar a janela de contra-ataque.
- A barra vermelha mostra vida, a dourada mostra resistência e a branca mostra equilíbrio. Golpes consomem resistência. Uma guarda quebrada deixa o lutador atordoado. A sequência exclusiva aparece na seleção de cada atleta.
- Serpente economiza resistência ao atacar. Equilíbrio amplia a janela e o bônus de contra-ataque. Águia reduz a preparação e a recuperação. Dragão reduz a perda de equilíbrio.

## Modos

- **Luta rápida** permite escolher os dois lutadores, arena e dificuldade.
- **História** acompanha Caio Reis em quatro capítulos. A cada vitória, o próximo capítulo incorpora uma característica de outro estilo.
- **Regional** tem três duelos. **Mundial** tem sete. O placar, a duração e a proibição de rasteiras são configuráveis. Cada golpe limpo vale um ponto. Uma rasteira proibida que acerta gera uma infração. Duas infrações dão um ponto ao adversário. Empates no relógio geram prorrogações de 15 segundos.
- **Sobrevivência** recupera até 18 pontos de vida entre lutas. A dificuldade sobe a cada três duelos até Lendário.
- **Treinamento** usa um oponente humano passivo que recupera a vida e retorna ao centro. Não há limite de tempo.
- **Carreira** libera uma característica extra a cada três vitórias até doze. Equipe uma de cada vez antes do duelo. A progressão é compartilhada pelo elenco.
- **Versus local** usa dois conjuntos de comandos no mesmo computador.

Preferências, faixa, capítulo e carreira ficam no armazenamento local do navegador, chave `kr1`. Partidas em andamento e sequências de torneio ou sobrevivência não são salvas. O replay no resultado guarda até dois segundos finais da simulação e os exibe em câmera lenta.

## Verificação

```sh
npm test
npx playwright install --with-deps chromium
npm run build
npx vite preview --host 127.0.0.1 --port 4173
```

Com o preview ativo, em outro terminal no Linux ou macOS, execute

```sh
CHROME="$(node -p "require('playwright').chromium.executablePath()")" URL=http://127.0.0.1:4173 npm run e2e
```

Para usar o Chromium de sistema em Linux com o servidor de desenvolvimento padrão, basta `npm run e2e`. Os testes usam Playwright com SwiftShader e gravam capturas em `evidence/`. Essa renderização por software serve para verificar fluxos e imagens. Ela não mede a taxa de quadros de um Galaxy A32.

## GitHub Pages

O workflow `.github/workflows/verify.yml` testa pushes em main e pull requests. Imagens ficam no artefato **screenshots**. Para publicar, verifique se o plano permite Pages em repositórios privados e se a visibilidade desejada está configurada. Um site de repositório privado pode ficar público.

1. Em **Settings → Pages**, escolha **GitHub Actions** como origem.
2. Em **Actions → Karate Rivals → Run workflow**, selecione **main**, marque **Publicar a versão validada no GitHub Pages** e execute.
3. Consulte o endereço no ambiente **github-pages** após a aprovação e a conclusão do job de publicação.

## Implementação e recursos

- `src/combat.js`, `physics.js` e `ai.js` simulam a luta a 120 passos por segundo. O renderizador usa o tempo do golpe e o alvo calculado pela física. As colisões aproximam as regiões corporais com volumes simples. Não há simulação física completa de pele, roupa ou contato entre todas as articulações.
- `src/render.js`, `resources.js` e `animation.js` cuidam da câmera, qualidade, luzes, materiais, animação procedural e cinemática inversa. O GLB modular é compartilhado entre oito variações. A versão Baixa usa malhas reduzidas para cabeça, cabelo e pés e sombras de contato. As demais ativam mapas de sombra. Ultra acrescenta reflexão planar. A resolução varia conforme o tempo de quadro.
- Os ambientes combinam geometria 3D com fundos estáticos e espectadores integrados à imagem. As texturas de cenário são WebP. Os materiais do uniforme usam cor por vértice e trama procedural. Não há captura de movimento, expressões faciais animadas, oclusão ambiental em espaço de tela ou texturas comprimidas na GPU.
- `src/audio.js` sintetiza música e efeitos estéreo por Web Audio. Não contém gravações de vozes ou de torcida. `input.js` reúne teclado, ponteiros e Gamepad API. `main.js` coordena as telas, com `ui.js`, `save.js`, `progression.js` e `replay.js`.
- Arte de menu e fundos gerados para o projeto. Personagens, história, roupas e sequências originais. Rosto e pés derivados da malha [MakeHuman hm08](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/3dobjs/base.obj), CC0. A distribuição inclui avisos em `public/licenses` para a base, Three.js (MIT), Anton, Barlow e Barlow Condensed (SIL OFL).
- Para regenerar o modelo opcionalmente, coloque `base.obj` do link na raiz. Com Python 3 e NumPy disponíveis, execute `python art/model.py` e `node art/pack.js`. O arquivo `public/karate.glb` já está incluído.

A validação automatizada não substitui testes em Android físico, controle Bluetooth, sessões longas, avaliação de equilíbrio entre todos os pares e inspeção de interpenetrações em cada quadro. Os alvos de 30 e 60 FPS dependem do dispositivo.
