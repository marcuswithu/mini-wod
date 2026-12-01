// =====================================================================
// mini-WOD: dados
//
// MOVEMENTS = biblioteca de movimentos (um GIF por movimento).
//   Movimento novo: salve o GIF em gifs/<id>.gif e adicione um item
//   abaixo. "aliases" são outros nomes pelos quais você pode buscar
//   (português, inglês, abreviações). Acentos e maiúsculas não importam.
//
// WORKOUTS = treinos. Cada treino só referencia movimentos pelo id,
//   então o mesmo GIF serve para todos os WODs que usam aquele movimento.
//   Treino novo: copie o último bloco, troque o id (ex: "wod-02") e ajuste.
// =====================================================================

// Seu equipamento (aparece como referência no conversor lb/kg)
const EQUIPMENT = [
  { name: "Meu kettlebell", kg: 16 }
];

const MOVEMENTS = {
  "rotacao-quadril": {
    name: "Rotação de quadril",
    gif: "gifs/rotacao-quadril.gif",
    category: "Mobilidade",
    aliases: ["hip circles", "hip rotation", "circulo de quadril", "quadril"]
  },
  "circulo-braco": {
    name: "Círculo de braço",
    gif: "gifs/circulo-braco.gif",
    category: "Mobilidade",
    aliases: ["arm circles", "rotacao de braco", "ombro"]
  },
  "agachamento-sem-peso": {
    name: "Agachamento sem peso",
    gif: "gifs/agachamento-sem-peso.gif",
    category: "Pernas",
    aliases: ["air squat", "squat", "agachamento livre", "agachamento"]
  },
  "good-morning": {
    name: "Good morning",
    gif: "gifs/good-morning.gif",
    category: "Posterior / lombar",
    aliases: ["bom dia", "flexao de quadril", "hip hinge"]
  },
  "swing": {
    name: "Kettlebell swing",
    gif: "gifs/swing.gif",
    category: "Kettlebell",
    aliases: ["swing", "kb swing", "kettlebell", "balanco"]
  },
  "goblet-squat": {
    name: "Goblet squat",
    gif: "gifs/goblet-squat.gif",
    category: "Kettlebell",
    aliases: ["agachamento goblet", "agachamento com kettlebell", "squat", "agachamento"]
  },
  "flexao-inclinada": {
    name: "Flexão inclinada",
    gif: "gifs/flexao-inclinada.gif",
    category: "Empurrar",
    aliases: ["incline push-up", "incline push up", "push-up", "flexao", "flexao no caixote"]
  },
  "mountain-climber": {
    name: "Mountain climber",
    gif: "gifs/mountain-climber.gif",
    category: "Core / cardio",
    aliases: ["escalador", "alpinista", "mountain climbers"]
  },
  "burpee": {
    name: "Burpee",
    gif: "gifs/burpee.gif",
    category: "Corpo inteiro / cardio",
    aliases: ["burpees", "sapo"]
  },
  "remada-unilateral": {
    name: "Remada unilateral",
    gif: "gifs/remada-unilateral.gif",
    category: "Puxar / kettlebell",
    aliases: ["remada", "one arm row", "kettlebell row", "kb row", "row", "serrote"]
  },
  "prancha": {
    name: "Prancha",
    gif: "gifs/prancha.gif",
    category: "Core",
    aliases: ["plank", "prancha isometrica", "prancha abdominal"]
  }
};

const WORKOUTS = [
  {
    id: "wod-01",
    number: 1,
    title: "WOD 1",
    date: "2026-11-27",
    format: "AMRAP 15 min",
    mode: "Calibração",
    effort: 7, // alvo de esforço, de 0 a 10
    notes: [
      "Segure mesmo nos 7 de 10. Treino muito intenso perto da hora de dormir atrapalha o sono, e isso aparece na recuperação de amanhã.",
      "Se sair do treino muito acelerado, um banho morno ajuda a desacelerar."
    ],
    blocks: [
      {
        type: "warmup",
        title: "Aquecimento",
        minutes: 5,
        items: [
          { move: "rotacao-quadril",      reps: "10 pra cada lado" },
          { move: "circulo-braco",        reps: "10" },
          { move: "agachamento-sem-peso", reps: "10" },
          { move: "good-morning",         reps: "10" },
          { move: "swing",                reps: "2 x 10", detail: "leves" }
        ]
      },
      {
        type: "amrap",
        title: "AMRAP",
        minutes: 15,
        instructions: "O máximo de voltas possível em 15 min. Anote as voltas completas e as repetições extras.",
        items: [
          { move: "swing",            reps: "10",           count: 10 },
          { move: "goblet-squat",     reps: "8",            count: 8 },
          { move: "flexao-inclinada", reps: "6",            count: 6 },
          { move: "mountain-climber", reps: "10 por perna", count: 20 }
        ]
      }
    ]
  },
  {
    id: "wod-02",
    number: 2,
    title: "WOD 2",
    date: "2026-12-01",
    format: "EMOM 16 min",
    mode: "Força",
    effort: 7,
    effortMax: 8,
    totalTime: "uns 25 min",
    equipment: ["Kettlebell de 16 kg", "Colchonete"],
    watch: "Treino Funcional de Força, com um segmento no fim do aquecimento e outro a cada ciclo de 4 min.",
    notes: [
      "O ideal é sobrar de 15 a 20 s de descanso em cada minuto.",
      "Burpee: escolha um número na primeira rodada (6, 7 ou 8) e mantenha até o fim. Se no 3º ciclo não estiver sobrando descanso, desça 1.",
      "Remada: se não couber 8 de cada lado no minuto, faça 6.",
      "Esforço alvo de 7 a 8 de 10, com a FC na maior parte do tempo entre 140 e 150."
    ],
    blocks: [
      {
        type: "warmup",
        title: "Aquecimento",
        minutes: 5,
        items: [
          { move: "rotacao-quadril",      reps: "10 pra cada lado" },
          { move: "circulo-braco",        reps: "10 + 10", detail: "pra frente e pra trás" },
          { move: "agachamento-sem-peso", reps: "10" },
          { move: "good-morning",         reps: "10" },
          { move: "burpee",               reps: "5", detail: "lentos, em dois tempos" },
          { move: "swing",                reps: "2 x 10", detail: "leves" },
          { move: "remada-unilateral",    reps: "5 de cada lado", detail: "leves" }
        ]
      },
      {
        type: "emom",
        title: "EMOM",
        minutes: 16,
        instructions: "Quando o cronômetro virar o minuto, comece o bloco daquele minuto. O tempo que sobrar é descanso. Ciclo de 4 min, repetido 4 vezes.",
        items: [
          { move: "swing",             reps: "15" },
          { move: "burpee",            reps: "6 a 8" },
          { move: "remada-unilateral", reps: "8 de cada lado" },
          { move: "prancha",           reps: "30 s" }
        ]
      },
      {
        type: "cooldown",
        title: "Volta à calma",
        minutes: 4,
        items: [
          { text: "Caminhar pela casa",              reps: "1 min",           detail: "respirando pelo nariz" },
          { text: "Alongamento de posterior de coxa", reps: "30 s cada lado", detail: "perna estendida sobre um apoio baixo" },
          { text: "Alongamento de peitoral",          reps: "30 s",           detail: "no batente da porta" },
          { text: "Posição de criança",               reps: "30 s",           detail: "sentado nos calcanhares, braços estendidos à frente" }
        ]
      }
    ],
    // O que anotar no fim (vira o formulário do placar)
    log: [
      { id: "burpees",  label: "Burpees por rodada", type: "stepper", start: 7, suffix: "burpees" },
      { id: "remadas",  label: "Remadas por lado",   type: "stepper", start: 8, suffix: "remadas/lado" },
      { id: "completo", label: "Completou os 16 min?", type: "yesno" },
      { id: "esforco",  label: "Esforço sentido",    type: "rpe" },
      { id: "incomodos", label: "Incômodos",         type: "text", placeholder: "ex: lombar, ombro, nada" }
    ]
  }
];
