# Como fazer um jogo do Meu Jogo Favorito

Site de jogos educativos para crianças de 2 a 12 anos, com o nome da criança e da família. Foco em CELULAR (iPhone e Android), leve, sem travar, offline-friendly.

## Arquivo e contrato
- Cada jogo: `public/mundo/js/minigames/<id>/game.js` (pode ter outros arquivos na mesma pasta). Módulo ES, JS puro, sem bibliotecas, sem imagens/sons externos, sem fetch.
- Exporta `export function start(ui, n)` e devolve `{ destroy() }` (destroy para timers, requestAnimationFrame, listeners de window/document).
- `n` = número da fase (1, 2, 3…, sem fim). A dificuldade sobe com `n` E com a idade.
- `ui` (fornecido pela tela):
  - `ui.stage` — elemento que ocupa o espaço do jogo (position: relative; flex:1). Coloque tudo dentro dele. Ele muda de tamanho (girar o celular): use ResizeObserver ou CSS flexível.
  - `ui.tools` — barra embaixo para botões extras (use `<button class="btn sm">`). Opcional.
  - `ui.info(html)` — placar curto no topo (ex.: `Acertos <b>3</b>/5`).
  - `ui.hint(texto)` — uma frase de instrução curta.
  - `ui.win({ stars })` — chamar UMA vez quando passar de fase (stars 1–3).
  - `ui.lose(msg)` — chamar UMA vez se perder (opcional; jogos de criança pequena nunca perdem).
- Globais: `globalThis.MJ_IDADE` (2–14) e `globalThis.MJ_CRIANCA = { crianca: 'Laura', sexo: 'menina'|'menino'|'', familia: [{quem:'Mamãe', nome:'Carla'}, …] }`. USE o nome da criança e da família no jogo quando fizer sentido (ex.: falas, palavras).
- Som: `import { msfx } from '../common.js'` tem `msfx.tap()`, `msfx.lift()` e outros (veja o arquivo); opcional. Pode usar `speechSynthesis` (pt-BR ou en-US) para falar palavras — sempre dentro de try/catch e só depois de um toque.

## Visual e jogabilidade
- Colorido, alegre, "com vida": fundos com gradiente, emojis grandes como arte (🐶🍎🚗⭐), animações curtas (CSS transitions/keyframes), confete ao acertar. Nada de personagens de marcas (Sonic, Mario, Disney etc.).
- Alvos de toque grandes (mínimo 56px; para 2–4 anos, 80px+). Letras grandes. Funciona em retrato e paisagem, 320px a 1400px de largura.
- Use `pointerdown`/`click` (funciona em toque e mouse). Teclado opcional para PC.
- Crianças de 2–4 anos: sem tempo, sem perder, acerto com festa, erro só balança o item.
- Fase curta (30 s a 2 min). Nunca travar: sem loops pesados, canvas só quando precisar.
- CSS: injete um `<style>` com classes prefixadas pelo id do jogo (ex.: `.bal-…`) para não conflitar. Tokens do site disponíveis: `var(--ink)`, `var(--card)`, `var(--mut)`, `var(--line)`, `var(--sun)`, `var(--coral)`, `var(--mint)`, `var(--grape)`, `var(--sky)`, `var(--lime)`, fonte `var(--display)`.
- Textos em português do Brasil (exceto o jogo de inglês).

## Testar
- Servidor local já roda em http://localhost:5077 (se não, rode em background: `node /tmp/claude-0/-home-claude/47bff76e-4115-5da1-86fb-94ec246cb301/scratchpad/mj/srv.mjs`).
- Abra `http://localhost:5077/testar/<id>?idade=4&sexo=menino`, toque no card do jogo, jogue com Playwright (require('playwright'), chromium já instalado; bloqueie fonts.googleapis/gstatic com page.route para não travar), capture `pageerror`, tire screenshot em viewport 390x780 e 1280x800, e confira que dá para vencer a fase 1 (ui.win é chamado: aparece ".venceu").
- `node --check` em cada arquivo.

## Personalização e aprendizado (obrigatório em TODOS)
- Todo jogo mostra e usa o nome da criança e de pessoas da família (MJ_CRIANCA.familia) de forma natural: ex. "A Mamãe Carla escondeu 3 maçãs, ache!", balões com o nome do Papai, palavras do caça/letras com os nomes, adversário do Jogo da Velha é um parente, personagem da corrida se chama como a criança.
- Cada jogo tem um objetivo pedagógico claro, ensinado em pequenos passos (reforço positivo, repetição espaçada, dificuldade que acompanha a idade e a fase). Fale a palavra/número em voz (speechSynthesis) quando ajudar quem ainda não lê (2–5 anos).
