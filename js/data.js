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
  }
];
