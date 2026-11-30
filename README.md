# A3 COMPUTAÇÃO GRÁFICA — Periféricos: a Aventura

Experiência 3D interativa em que o jogador aprende a usar e a entender os periféricos do computador mexendo neles, guiado pelo robô **Bit**. Roda no navegador, com uma engine própria (matemática, gameloop, física, óptica espectral e áudio octa-direcional) e three.js para o render.

![Fase 1 — o mouse](out/fig_mouse.jpg)

## Contextualização da ideia

Criar uma experiência virtual que explica a utilização e funcionamento de periféricos, enquanto você interage diretamente com eles, como por exemplo o que é feito em Astro Bot. A ideia é entregar um projeto funcional e com experiência imersiva. Utilizando principalmente a computação gráfica.

Porque? Para alinharmos ideias e gostos pessoais com esforço acadêmico.

Para alcançarmos este resultado, criamos a nossa própria engine, com os parâmetros de refração de luz para geração de cores e transparência de ambientes, sem utilização linear de RGB. Também com um sistema de áudio octa-direcional.

Porque? Para entregar um sistema fisicamente coerente e diferencial e não apenas um sistema básico e comum. Além de nos dar maior liberdade para lidar com necessidades e features.

Em paralelo, utilizamos three.js para o render das cenas e para prototipação, o que também permite um rollback mais pé no chão caso seja necessário.

Porque? Pois é um open source capaz de entregar o que precisamos e buscamos para criar essa experiência imersiva com a utilização de computação gráfica.

## Estado atual

| Fase | Periférico | Status | O que se aprende |
|------|-----------|--------|------------------|
| 1 | Mouse | ✅ Pronta | Mover a seta, clicar, rolar, levantar o mouse; sensor óptico, microchave, encoder da roda, foco e DPI |
| 2 | Teclado | ✅ Pronta | Digitar, Shift, Backspace/Enter, copiar e colar; matriz de teclas, códigos de varredura, debounce e teclas fantasma |
| 3 | Fone | 🔜 Em breve | De onde vem o som: áudio octa-direcional com 8 alto-falantes virtuais |
| 4 | Monitor | 🔜 Em breve | Como a tela forma as cores: refração e cor espectral |

### Modos de jogo

Escolhidos no menu inicial (a escolha fica salva no navegador):

- **👵 Modo Iniciante** — letras grandes, sem relógio e missões do dia a dia. Para quem está começando no computador.
- **🔬 Modo Curioso** — mostra o que acontece dentro de cada peça, com os números da própria partida.

Cada fase tem 5 missões e, ao final, mostra um resumo com tempo e erros por missão.

**Fase 1 — O mouse:** Mova o mouse · Aperte os botões · Gire a roda · Levante o mouse · Desafio relâmpago (6 moedas em 25 s, com DPI ajustável nas teclas 1–4).

**Fase 2 — O teclado:** Ache as letras · Maiúscula com Shift · Apagar e confirmar · Teclas fantasma (Curioso) / Copiar e colar (Iniciante) · Desafio de digitação (frase em 30 s).

## Como rodar

Precisa de [Node.js](https://nodejs.org/) 18+ e internet (o three.js vem de um CDN). Não há dependências para instalar. Na raiz do repositório:

```bash
npm start
```

Depois abra <http://localhost:8000/demo/>. Para usar outra porta: `PORT=3000 npm start` (no PowerShell: `$env:PORT=3000; npm start`).

O servidor é o [serve.mjs](serve.mjs). Ele é necessário porque as páginas usam ES modules, e abrir o HTML direto com `file://` não funciona.

| Página | Conteúdo |
|--------|----------|
| [demo/index.html](demo/index.html) | Menu inicial com escolha de modo e de fase |
| [demo/mouse.html](demo/mouse.html) | Fase 1 — O mouse |
| [demo/teclado.html](demo/teclado.html) | Fase 2 — O teclado |
| [demo/prototipo.html](demo/prototipo.html) | Protótipo técnico da engine: esferas com física, cor espectral e ganhos do áudio octa |

## Arquitetura

A engine segue 5 camadas — núcleo matemático, gameloop, física, render e integração física/render — com o sistema de áudio octa-direcional interagindo principalmente com o núcleo matemático e físico, para retornos sonoros e não apenas visuais. O render é feito com three.js; a engine fornece a simulação e as cores.

| Módulo | Camada | Responsabilidade |
|--------|--------|------------------|
| [engine/vec3.js](engine/vec3.js) | 1 — Núcleo matemático | Operações vetoriais 3D |
| [engine/loop.js](engine/loop.js) | 2 — Gameloop | Passo fixo (modelo Update/FixedUpdate), limite de 0,25 s por frame contra a "espiral da morte" |
| [engine/physics.js](engine/physics.js) | 3 — Física | Esferas e plano com solver de impulsos sequenciais (Catto, GDC 2006) e correção de Baumgarte |
| [engine/optics.js](engine/optics.js) | 1/4 — Óptica / cor | Snell, Fresnel dielétrico, Beer-Lambert, dispersão de Cauchy e conversão espectro → CIE XYZ → sRGB, com balanço de branco (von Kries) |
| [engine/audio.js](engine/audio.js) | Áudio | 8 alto-falantes virtuais nos vértices de um cubo, ganho por cosseno com potência constante e atenuação 1/r |
| [engine/keyboard.js](engine/keyboard.js) | Fase 2 | Matriz de teclas com/sem diodos (ghosting), sinal de bounce e debounce |

## Testes e figuras

Testes automatizados da engine (Node 18+), rodados a partir da raiz:

```bash
npm test
```

São 15 testes cobrindo Snell, reflexão interna total, Fresnel, dispersão, balanço de branco, gameloop, física (quique, chão, pilha estável), áudio e teclado (ghosting, diodos, debounce). O resultado vai para [out/test-log.txt](out/test-log.txt) e os dados para `out/data.json`.

Para gerar os gráficos a partir desses dados (precisa de `matplotlib` e `numpy`):

```bash
python tests/plots.py
```

| | |
|---|---|
| ![Fresnel](out/fig_fresnel.png) | ![Cor espectral](out/fig_cor.png) |
| ![Quique](out/fig_quique.png) | ![Áudio octa](out/fig_audio.png) |
| ![Debounce](out/fig_debounce.png) | ![Fase 2 — teclado](out/fig_teclado_fantasma.jpg) |

## Estrutura

```
demo/      páginas jogáveis (menu, fases e protótipo)
engine/    engine própria (JS puro, sem dependências)
tests/     testes (run.mjs) e geração de gráficos (plots.py)
out/       log dos testes, dados e figuras/capturas
serve.mjs  servidor estático local (npm start)
```

## Membros

> Diogo Rafael Varela Butzke - 172316253

> José Elias Soares Galvão - 172313623

> Felipe André Tanello - 172310311

> Gabriel Gomes Fernandes - 172317728
