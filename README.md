# mini-WOD

Mini treinos com a representação de cada movimento em GIF.
**No ar:** https://mini-wod.vercel.app

Site estático (HTML + CSS + JS puro, sem build), feito para usar no celular durante o treino.

## O que tem

- **Busca de movimentos**: digite o nome (português, inglês ou apelido, sem se preocupar com acento) e veja o GIF. Cada movimento tem sua própria página, com a lista de treinos em que aparece.
- **Treinos (WODs)**: aquecimento e parte principal, com timer, checklist do aquecimento e placar do AMRAP (voltas completas + reps extras, esforço sentido).
- **Histórico**: os resultados salvos ficam guardados no próprio navegador do aparelho.
- **Conversor lb ⇄ kg**, com o peso do seu kettlebell como referência.

## Estrutura

```
index.html      página única
css/style.css   visual
js/data.js      MOVIMENTOS e TREINOS (é o único arquivo que muda no dia a dia)
js/app.js       lógica (busca, timer, placar, conversor)
gifs/           um GIF por movimento, nome = id do movimento
```

## Como adicionar um movimento novo

1. Salve o GIF em `gifs/` com um nome curto, sem acento e com hífens (ex: `gifs/burpee.gif`).
2. Em `js/data.js`, dentro de `MOVEMENTS`, adicione:

```js
"burpee": {
  name: "Burpee",
  gif: "gifs/burpee.gif",
  category: "Cardio",
  aliases: ["burpees", "sapo"],
  description: "O que é, em linguagem simples.",
  works: "Músculos que trabalha.",
  tips: "Como fazer (técnica)."
},
```

## Como adicionar um treino novo

Em `js/data.js`, dentro de `WORKOUTS`, copie o último treino, troque `id` (ex: `"wod-02"`), `number`, `date` e os blocos.
Cada item só referencia o movimento pelo id (`move: "swing"`), então o GIF é reaproveitado.
No bloco `amrap`, o campo `count` é o número de repetições que conta para o total da volta
(ex: "10 por perna" = `count: 20`).

## Tipos de bloco

- `warmup` e `cooldown`: lista com checklist e timer. Item sem `move` vira um item só de texto (`text`), sem GIF (ex: alongamentos).
- `amrap`: timer + placar de voltas e reps extras (`count` = reps que contam por volta).
- `emom`: timer que mostra minuto e ciclo, destaca o exercício da vez e apita na virada do minuto (com aviso nos 3 últimos segundos). Cada item é um minuto do ciclo, na ordem.
- `emom` com `cycles` e `cycleOptions`: escolha de ciclos na tela (ex: 3 ou 4). Com `tapToFinish: true`, aparece o botão "Terminei o minuto", que anota o descanso de cada minuto; minutos com 5 s ou menos (ou sem toque) vão sozinhos para o campo de log com `auto: "emom"`. Item com `rest: true` é minuto de descanso. Campo de log com `prefix` usa esse nome curto no placar.
- `fortime`: cronômetro que conta pra cima até o limite (`minutes`). `parts` lista os blocos e séries, que viram um checklist com o tempo parcial de cada uma. Ao tocar na última série (ou em "Terminei", ou ao estourar o limite), o tempo final ou até onde chegou vai sozinho para o campo do log com `auto: "fortime"`.
- `interval`: timer de trabalho/descanso (`work` e `rest` em segundos), com `rounds` passadas (padrão) e `roundOptions` para escolher na tela (ex: 2 ou 3). Mostra o exercício da vez, o próximo na troca e apita nas viradas. O campo de log `interval-grid` vira uma tabela de repetições por exercício e por passada (`short` = nome curto na tabela).
- No `fortime`, uma série com `rest: true` é linha de descanso (só marca, não conta nas séries). O campo de log com `auto: "fortime-rounds"` recebe as voltas completas; `of: 3` mostra "voltas: 2/3".
- Movimento com `gif: ""` aparece com o aviso "GIF em breve" até o arquivo chegar.
- Campo de log `choice`: botões com as opções de `options` (ex: "não", "volta 1"...), com `default`.
- `avoid` (opcional, no treino): aviso de "Quando não fazer".
- `tips` (opcional, no movimento): dica de execução na página do movimento.
- `log` (opcional, no treino): vira o formulário "O que anotar". Tipos de campo: `stepper`, `yesno`, `rpe`, `text`.

## Treinos

| # | Data | Formato | Modo |
|---|------|---------|------|
| 1 | 27/11/2026 | AMRAP 15 min | Calibração, esforço 7/10 |
| 2 | 01/12/2026 | EMOM 16 min | Força, esforço 7 a 8/10 |
| 3 | 02/12/2026 | For Time (limite 18 min) | Volume, esforço 8/10 |
| 4 | 06/12/2026 | Intervalado 40/20 | Leve, esforço 8/10 |
| 5 | 13/12/2026 | Death by EMOM (3 ou 4 ciclos) | Peso do corpo, esforço 7/10 |
| 6 | 14/12/2026 | Circuito de Chão (3 voltas for time, limite 20 min) | Peso do corpo, esforço 6 a 7/10 |
| 14 | 22/12/2026 | Sem Desculpas 1 (3 voltas for time, limite 18 min) | Cardio, esforço 7/10 |
