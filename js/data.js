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

// Onde os resultados são gravados (Google Forms "miniWOD_Resultados").
// sheetId fica vazio até a planilha de respostas ser ligada ao Forms.
const RESULTS = {
  formAction: "https://docs.google.com/forms/d/e/1FAIpQLSf8Pq0nB51Zv1It3bpx1ksMq6__bJOFU1F5uto4Mu7Z8AVYQA/formResponse",
  entries: {
    wod: "entry.1141348763",
    data: "entry.1940688413",
    placar: "entry.1329701149",
    esforco: "entry.434746620",
    incomodos: "entry.1524781039",
    detalhes: "entry.715839449"
  },
  sheetId: "1kgi5b71O_YPNls_0mdJUhNst6YZA4Cj7esV0B_ugkrg"
};

// Seu equipamento (aparece como referência no conversor lb/kg)
const EQUIPMENT = [
  { name: "Meu kettlebell", kg: 16 }
];

const MOVEMENTS = {
  "rotacao-quadril": {
    description: "De pé, mãos na cintura, você desenha círculos grandes com o quadril, como se estivesse girando um bambolê. É aquecimento: solta a articulação do quadril e a lombar antes do treino.",
    works: "Quadril, lombar e abdômen (mobilidade)",
    tips: "Pés na largura dos ombros, joelhos levemente soltos. Faça o círculo devagar e o maior que conseguir, sem mexer muito os ombros.",
    name: "Rotação de quadril",
    gif: "gifs/rotacao-quadril.gif",
    category: "Mobilidade",
    aliases: ["hip circles", "hip rotation", "circulo de quadril", "quadril"]
  },
  "circulo-braco": {
    description: "Braços abertos para os lados, na altura dos ombros, fazendo círculos. Começa pequeno e vai aumentando. É aquecimento para os ombros.",
    works: "Ombros e parte de cima das costas (mobilidade)",
    tips: "Braços esticados, sem subir os ombros em direção às orelhas. Faça metade das voltas para frente e metade para trás.",
    name: "Círculo de braço",
    gif: "gifs/circulo-braco.gif",
    category: "Mobilidade",
    aliases: ["arm circles", "rotacao de braco", "ombro"]
  },
  "agachamento-sem-peso": {
    description: "O agachamento básico, só com o peso do corpo: você desce como se fosse sentar numa cadeira e sobe de novo. Em inglês se chama air squat.",
    works: "Coxas (quadríceps), glúteos e posterior de coxa",
    tips: "Pés na largura dos ombros, peso nos calcanhares, peito aberto. Desça até o quadril ficar abaixo do joelho e suba empurrando o chão. Os joelhos acompanham a direção dos pés.",
    name: "Agachamento sem peso",
    gif: "gifs/agachamento-sem-peso.gif",
    category: "Pernas",
    aliases: ["air squat", "squat", "agachamento livre", "agachamento"]
  },
  "good-morning": {
    description: "Inclinação do tronco para frente com as costas retas, levando o quadril para trás, e depois voltar a ficar de pé. O nome vem do gesto de quem faz uma reverência de “bom dia”. Ensina o movimento de dobrar no quadril, que é a base do swing.",
    works: "Posterior de coxa, glúteos e lombar",
    name: "Good morning",
    gif: "gifs/good-morning.gif",
    tips: "Mãos atrás da cabeça, joelhos levemente flexionados, leve o quadril para trás com as costas retas.",
    category: "Posterior / lombar",
    aliases: ["bom dia", "flexao de quadril", "hip hinge"]
  },
  "swing": {
    description: "Você balança o kettlebell entre as pernas e projeta para frente até a altura do peito, usando a força do quadril, como um pêndulo. É o movimento mais importante do kettlebell.",
    works: "Glúteos, posterior de coxa, lombar e abdômen; também cansa bastante (cardio)",
    name: "Kettlebell swing",
    gif: "gifs/swing.gif",
    tips: "Movimento de quadril, não de agachamento. O kettlebell passa entre e atrás das pernas no fundo e sobe até a altura do peito (nunca acima da cabeça). O braço só guia. Contraia glúteo e abdômen no topo. Se a lombar arredondar, pare.",
    category: "Kettlebell",
    aliases: ["swing", "kb swing", "kettlebell", "balanco"]
  },
  "goblet-squat": {
    description: "Agachamento segurando o kettlebell junto ao peito, com as duas mãos, como quem segura uma taça (goblet, em inglês). O peso na frente ajuda a manter o tronco em pé.",
    works: "Coxas (quadríceps), glúteos e abdômen",
    name: "Goblet squat",
    gif: "gifs/goblet-squat.gif",
    tips: "Kettlebell colado no peito, tronco ereto, calcanhar no chão, quadril abaixo do joelho.",
    category: "Kettlebell",
    aliases: ["agachamento goblet", "agachamento com kettlebell", "squat", "agachamento"]
  },
  "flexao-inclinada": {
    description: "Flexão de braço com as mãos apoiadas num lugar mais alto (beirada da cama, sofá firme, caixote). Fica mais leve que a flexão no chão: quanto mais alto o apoio, mais fácil.",
    works: "Peito, ombros e tríceps (parte de trás do braço), com o abdômen segurando o corpo reto",
    name: "Flexão inclinada",
    gif: "gifs/flexao-inclinada.gif",
    tips: "Corpo reto como tábua, sem o quadril cair. Peito até a borda do apoio (beirada da cama ou móvel firme).",
    category: "Empurrar",
    aliases: ["incline push-up", "incline push up", "push-up", "flexao", "flexao no caixote"]
  },
  "mountain-climber": {
    description: "Em posição de flexão (braços esticados), você traz um joelho de cada vez em direção ao peito, alternando rápido, como se estivesse escalando uma montanha deitado. Em português, escalador.",
    works: "Abdômen, ombros e quadril; também é cardio",
    name: "Mountain climber",
    gif: "gifs/mountain-climber.gif",
    tips: "Quadril na altura dos ombros (não em V invertido), joelho perto do peito.",
    category: "Core / cardio",
    aliases: ["escalador", "alpinista", "mountain climbers"]
  },
  "burpee": {
    description: "Movimento de corpo inteiro: agacha, põe as mãos no chão, joga os pés para trás até ficar em posição de prancha (com flexão opcional), traz os pés de volta e se levanta com um pulinho. Em “dois tempos” você leva e traz um pé de cada vez, sem pular.",
    works: "Corpo inteiro: pernas, peito, ombros e abdômen; é o mais puxado no cardio",
    name: "Burpee",
    gif: "gifs/burpee.gif",
    tips: "Em dois tempos (um pé de cada vez) quando necessário. O quadril não afunda na prancha. Flexão no fundo é opcional.",
    category: "Corpo inteiro / cardio",
    aliases: ["burpees", "sapo"]
  },
  "remada-unilateral": {
    description: "Com uma mão apoiada num móvel e o tronco inclinado, você puxa o kettlebell do chão em direção ao quadril com a outra mão, como quem dá partida num cortador de grama. Unilateral quer dizer um lado de cada vez.",
    works: "Costas (dorsal), parte de trás do ombro e bíceps",
    name: "Remada unilateral",
    gif: "gifs/remada-unilateral.gif",
    tips: "Cotovelo colado ao corpo, puxe em direção ao quadril, costas retas e tronco sem girar. A outra mão fica apoiada num móvel firme.",
    category: "Puxar / kettlebell",
    aliases: ["remada", "one arm row", "kettlebell row", "kb row", "row", "serrote"]
  },
  "prancha": {
    description: "Você fica parado, apoiado nos antebraços e nas pontas dos pés, com o corpo reto como uma tábua, pelo tempo combinado. É um exercício isométrico, ou seja, sem movimento.",
    works: "Abdômen e lombar (core), ombros e glúteos",
    tips: "Cotovelos embaixo dos ombros, corpo em linha reta da cabeça aos calcanhares. Não deixe o quadril cair nem empinar. Respire normalmente.",
    name: "Prancha",
    gif: "gifs/prancha.gif",
    category: "Core",
    aliases: ["plank", "prancha isometrica", "prancha abdominal"]
  },
  "ponte-gluteo": {
    description: "Deitado de barriga para cima, joelhos dobrados e pés no chão, você sobe o quadril até o corpo formar uma linha reta dos joelhos aos ombros, aperta o glúteo em cima e desce devagar.",
    works: "Glúteos e posterior de coxa, sem carga na lombar",
    tips: "Suba até joelho, quadril e ombro ficarem em linha reta e aperte o glúteo em cima. Não arqueie a lombar para subir mais. Os pés ficam firmes no chão, perto do bumbum.",
    name: "Ponte de glúteo",
    gif: "gifs/ponte-gluteo.gif",
    category: "Glúteo",
    aliases: ["glute bridge", "ponte", "elevação de quadril", "elevacao pelvica", "hip bridge"]
  },
  "tuck-up": {
    description: "Sentado no chão, com as mãos apoiadas atrás do quadril e os pés no ar, você encolhe os joelhos em direção ao peito e depois estica as pernas de novo, sem encostar os calcanhares no chão. Tuck quer dizer encolher.",
    works: "Abdômen, principalmente a parte de baixo",
    tips: "Mãos apoiadas atrás do quadril, tronco levemente inclinado para trás. Ao esticar as pernas, os calcanhares não encostam no chão. Se puxar a lombar, encolha menos as pernas.",
    name: "Tuck-up",
    gif: "gifs/tuck-up.gif",
    category: "Abdômen",
    aliases: ["tuck up", "abdominal sentado", "encolhimento", "knee tuck", "abdominal canivete"]
  },
  "prancha-sobe-desce": {
    description: "Começa na prancha apoiada nos antebraços e sobe para a prancha com os braços esticados, uma mão de cada vez; depois desce de novo para os antebraços. Em inglês, plank up-down ou up-down plank.",
    works: "Abdômen e lombar (core), ombros e tríceps",
    tips: "O quadril fica parado: nada de balançar de um lado para o outro. Pés um pouco mais afastados ajudam no equilíbrio. Alterne a mão que começa a cada repetição.",
    name: "Prancha sobe-desce",
    gif: "gifs/prancha-sobe-desce.gif",
    category: "Core",
    aliases: ["plank up down", "up down plank", "prancha alta e baixa", "prancha dinâmica", "prancha sobe e desce"]
  },
  "polichinelo": {
    description: "O clássico da educação física: você pula abrindo as pernas e levando os braços acima da cabeça, e pula de novo fechando as pernas e baixando os braços. Em inglês, jumping jack.",
    works: "Cardio (fôlego), panturrilhas e ombros",
    tips: "Aterrisse na ponta dos pés com o joelho levemente dobrado, sem bater o calcanhar. Escolha um ritmo que dê para manter sem parar. Se a panturrilha cansar, alterne com skipping.",
    name: "Polichinelo",
    gif: "gifs/polichinelo.gif",
    category: "Cardio",
    aliases: ["jumping jack", "jumping jacks", "polichinelos"]
  },
  "skipping": {
    description: "Corrida parada no lugar, subindo um joelho de cada vez até a altura do quadril, num ritmo rápido. Serve de cardio e de troca quando o polichinelo cansa a panturrilha.",
    works: "Cardio (fôlego), quadril e abdômen",
    tips: "Tronco em pé, braços acompanhando como na corrida. Joelho na altura do quadril e pisada leve, na ponta dos pés. Na versão baixa, o joelho sobe menos e o impacto é menor.",
    name: "Skipping",
    gif: "gifs/skipping.gif",
    category: "Cardio",
    aliases: ["high knees", "corrida parada", "corrida no lugar", "elevação de joelhos", "skipping alto"]
  },
  "elevacao-calcanhar": {
    description: "Em pé, com as mãos apoiadas na parede, você sobe na ponta dos pés tirando os calcanhares do chão e desce devagar. É o exercício clássico de panturrilha.",
    works: "Panturrilhas e tornozelos",
    tips: "Suba o mais alto que der, segure um instante em cima e desça devagar, sem deixar o calcanhar bater no chão. Use a parede só para o equilíbrio.",
    name: "Elevação de calcanhar",
    gif: "gifs/elevacao-calcanhar.gif",
    category: "Pernas",
    aliases: ["panturrilha", "calf raise", "calf raises", "elevação de panturrilha", "ponta dos pés"]
  },
  "afundo-reverso": {
    description: "De pé, você dá um passo grande para trás e desce até o joelho de trás quase encostar no chão, depois volta à posição inicial. Alternado quer dizer uma perna de cada vez. Em inglês, reverse lunge.",
    works: "Coxas (quadríceps), glúteos e equilíbrio",
    name: "Afundo reverso alternado",
    gif: "gifs/afundo-reverso.gif",
    category: "Pernas",
    aliases: ["afundo", "afundo alternado", "reverse lunge", "lunge", "passada", "passada pra tras"],
    tips: "O pé vai pra trás, o joelho da frente fica em cima do tornozelo, o joelho de trás desce até quase encostar no chão e o tronco fica ereto."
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
    ],
    log: [
      { id: "voltas",    label: "Voltas completas", type: "stepper", start: 0 },
      { id: "extras",    label: "Reps extras",      type: "stepper", start: 0 },
      { id: "esforco",   label: "Esforço sentido",  type: "rpe" },
      { id: "incomodos", label: "Incômodos",        type: "text", placeholder: "ex: lombar, ombro, nada" }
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
  },
  {
    id: "wod-03",
    number: 3,
    title: "WOD 3",
    date: "2026-12-02",
    format: "For Time (limite 18 min)",
    mode: "Volume",
    effort: 8,
    totalTime: "uns 25 min",
    equipment: ["Kettlebell de 16 kg", "Colchonete"],
    watch: "Treino Funcional de Força, com um segmento no fim do aquecimento e outro ao terminar cada bloco.",
    notes: [
      "O volume é alto: 90 swings, 90 goblet squats e 50 afundos. Quebre as séries desde o início (por exemplo, 21 = 11 + 10) em vez de ir até a falha.",
      "Pode descansar com o kettlebell no chão, mas descanse pouco, porque o relógio está correndo.",
      "No afundo reverso, o pé vai pra trás, o joelho da frente fica em cima do tornozelo, o joelho de trás desce até quase encostar no chão e o tronco fica ereto.",
      "Esforço alvo: 8 de 10. É o mais puxado dos três."
    ],
    avoid: [
      "Na véspera de segunda (agachamento pesado na box).",
      "Na véspera de sábado (metcon longo com corrida)."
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
          { move: "afundo-reverso",       reps: "10", detail: "alternados, sem peso, 5 por perna" },
          { move: "swing",                reps: "2 x 10", detail: "leves" },
          { move: "goblet-squat",         reps: "5", detail: "lentos" }
        ]
      },
      {
        type: "fortime",
        title: "WOD: o mais rápido possível",
        minutes: 18, // limite (time cap)
        instructions: "O cronômetro conta pra cima. Toque em cada série ao terminar. Se o limite de 18 min chegar antes, o app anota até onde você chegou.",
        items: [
          { move: "swing",          reps: "90 no total" },
          { move: "goblet-squat",   reps: "90 no total" },
          { move: "afundo-reverso", reps: "50 no total", detail: "25 por perna, sem peso" }
        ],
        parts: [
          { title: "Bloco 1", sets: [
              { text: "21 swings + 21 goblet squats" },
              { text: "15 swings + 15 goblet squats" },
              { text: "9 swings + 9 goblet squats" }
            ] },
          { title: "Bloco 2", sets: [
              { text: "50 afundos reversos alternados (25 por perna)" }
            ] },
          { title: "Bloco 3", sets: [
              { text: "21 swings + 21 goblet squats" },
              { text: "15 swings + 15 goblet squats" },
              { text: "9 swings + 9 goblet squats" }
            ] }
        ]
      },
      {
        type: "cooldown",
        title: "Volta à calma",
        minutes: 4,
        items: [
          { text: "Caminhar",                          reps: "1 min",          detail: "respirando pelo nariz" },
          { text: "Alongamento de quadríceps em pé",   reps: "30 s cada lado" },
          { text: "Alongamento de posterior de coxa",  reps: "30 s cada lado" },
          { text: "Posição de criança",                reps: "30 s" }
        ]
      }
    ],
    log: [
      { id: "tempo",     label: "Tempo final", type: "text", auto: "fortime", placeholder: "preenche sozinho pelo cronômetro" },
      { id: "esforco",   label: "Esforço sentido", type: "rpe" },
      { id: "incomodos", label: "Incômodos", type: "text", placeholder: "ex: lombar, joelho, nada" }
    ]
  },
  {
    id: "wod-04",
    number: 4,
    title: "WOD 4",
    date: "2026-12-06",
    format: "Intervalado 40/20",
    mode: "Leve",
    effort: 8,
    totalTime: "uns 20 min",
    equipment: ["Kettlebell de 16 kg", "Colchonete"],
    watch: "Treino Funcional de Força, com um segmento no fim do aquecimento e outro a cada passada.",
    notes: [
      "40 s fortes e contínuos, esforço 8 de 10. Os 20 s são para trocar de exercício.",
      "Conte as repetições de cada exercício na 1ª passada e tente igualar na 2ª.",
      "Mais leve de propósito: bom para o dia seguinte a um treino longo (ex.: depois do Hyrox).",
      "Progressão: quando mantiver as repetições nas 2 passadas, suba para 3 passadas (15 min)."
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
        type: "interval",
        title: "Intervalado 40/20",
        work: 40,           // segundos de trabalho
        rest: 20,           // segundos para trocar
        rounds: 2,          // passadas (padrão)
        roundOptions: [2, 3],
        instructions: "Cada exercício com 40 s de trabalho e 20 s para trocar. Uma passada = 5 min. O timer avisa a hora de começar e de trocar.",
        items: [
          { move: "swing",             reps: "40 s", short: "Swing" },
          { move: "burpee",            reps: "40 s", short: "Burpee" },
          { move: "goblet-squat",      reps: "40 s", short: "Goblet squat" },
          { move: "remada-unilateral", reps: "40 s", detail: "lado esquerdo", short: "Remada E" },
          { move: "remada-unilateral", reps: "40 s", detail: "lado direito",  short: "Remada D" }
        ]
      },
      {
        type: "cooldown",
        title: "Volta à calma",
        minutes: 4,
        items: [
          { text: "Caminhar",                          reps: "1 min",          detail: "respirando pelo nariz" },
          { text: "Alongamento de posterior de coxa",  reps: "30 s cada lado", detail: "perna estendida sobre um apoio baixo" },
          { text: "Alongamento de peitoral",           reps: "30 s",           detail: "no batente da porta" },
          { text: "Posição de criança",                reps: "30 s" }
        ]
      }
    ],
    log: [
      { id: "reps",      label: "Repetições por passada", type: "interval-grid" },
      { id: "esforco",   label: "Esforço sentido", type: "rpe" },
      { id: "incomodos", label: "Incômodos", type: "text", placeholder: "ex: lombar, ombro, nada" }
    ]
  },
  {
    id: "wod-05",
    number: 5,
    title: "WOD 5",
    date: "2026-12-13",
    format: "Death by EMOM",
    mode: "Peso do corpo",
    effort: 7,
    totalTime: "uns 25 min",
    equipment: ["Colchonete", "Rolinho"],
    watch: "Treino Funcional de Força, com um segmento no fim do aquecimento e outro ao fim de cada ciclo.",
    notes: [
      "Sem kettlebell: é o WOD para dar descanso à lombar. A cada minuto, no relógio, faça as 10 repetições do minuto e descanse o que sobrar. Quando o relógio virar, começa o próximo exercício. O 5º minuto é descanso inteiro.",
      "O ideal é sobrarem de 15 a 20 s em cada minuto. Se em algum minuto não sobrar descanso, baixe aquele exercício para 8 repetições nos ciclos seguintes.",
      "Flexão inclinada na beirada da cama ou num móvel firme. Burpee em dois tempos (um pé de cada vez), com a flexão no fundo opcional.",
      "Esforço alvo: 7 de 10. Treino à noite e perto da hora de dormir: não passe disso.",
      "Progressão: quando completar os 3 ciclos com descanso sobrando em todos os minutos, passe para 4 ciclos (20 min). Depois disso, suba para 12 repetições por minuto."
    ],
    avoid: ["Sem restrição de dia. É o mais leve para a lombar."],
    blocks: [
      {
        type: "warmup",
        title: "Aquecimento",
        minutes: 5,
        items: [
          { move: "rotacao-quadril",      reps: "10 pra cada lado" },
          { move: "circulo-braco",        reps: "10 + 10", detail: "pra frente e pra trás" },
          { move: "agachamento-sem-peso", reps: "10" },
          { move: "good-morning",         reps: "10", detail: "mãos atrás da cabeça" },
          { move: "burpee",               reps: "5", detail: "lentos, em dois tempos" },
          { move: "afundo-reverso",       reps: "10", detail: "5 por perna" },
          { move: "flexao-inclinada",     reps: "5", detail: "lentas" }
        ]
      },
      {
        type: "emom",
        title: "WOD: EMOM",
        cycles: 3,            // ciclos padrão
        cycleOptions: [3, 4], // 4 = progressão
        tapToFinish: true,    // botão "Terminei o minuto"
        instructions: "O cronômetro conta os minutos. A cada minuto, faça o bloco e toque em \"Terminei o minuto\" ao acabar. Descanse até virar o minuto.",
        items: [
          { move: "burpee",               reps: "10", detail: "dois tempos permitido", short: "burpee" },
          { move: "agachamento-sem-peso", reps: "10", detail: "quadril abaixo do joelho", short: "agachamento" },
          { move: "flexao-inclinada",     reps: "10", detail: "corpo reto como tábua", short: "flexão" },
          { move: "afundo-reverso",       reps: "10", detail: "5 por perna", short: "afundo" },
          { text: "Descanso", reps: "1 min", rest: true }
        ]
      },
      {
        type: "cooldown",
        title: "Volta à calma",
        minutes: 5,
        items: [
          { text: "Caminhar",                     reps: "1 min",          detail: "respirando pelo nariz" },
          { text: "Rolinho na panturrilha",       reps: "30 s cada lado" },
          { text: "Rolinho no posterior de coxa", reps: "30 s cada lado" },
          { text: "Rolinho no glúteo",            reps: "30 s cada lado", detail: "sentado no rolo, tornozelo sobre o joelho oposto" },
          { text: "Alongamento de peitoral",      reps: "30 s cada lado", detail: "no batente da porta" },
          { text: "Posição de criança",           reps: "30 s" }
        ]
      }
    ],
    log: [
      { id: "ciclos",       label: "Ciclos completos", prefix: "ciclos", type: "stepper", start: 3, max: 4, auto: "emom-cycles" },
      { id: "semdescanso",  label: "Minuto sem descanso", prefix: "sem descanso", type: "text", auto: "emom", placeholder: "ex: burpee no ciclo 3" },
      { id: "ajustes",      label: "Ajustes de reps", prefix: "ajustes", type: "text", placeholder: "ex: flexão 8 no ciclo 3" },
      { id: "esforco",      label: "Esforço sentido", type: "rpe" },
      { id: "incomodos",    label: "Incômodos", type: "text", placeholder: "ex: lombar, ombro, nada" }
    ]
  },
  {
    id: "wod-06",
    number: 6,
    title: "WOD 6",
    date: "2026-12-14",
    format: "Circuito de Chão",
    mode: "Peso do corpo",
    effort: 6,
    effortMax: 7,
    totalTime: "uns 25 min",
    equipment: ["Colchonete", "Rolinho"],
    watch: "Treino Funcional de Força, com um segmento no fim do aquecimento e outro ao fim de cada volta.",
    notes: [
      "Sem kettlebell: pernas, glúteo e abdômen, sem carga na lombar. São 3 voltas do circuito inteiro, com 1 min de descanso entre elas. Dentro da volta, siga sem parar entre os exercícios, mas pode quebrar as séries (por exemplo, 30 agachamentos = 15 + 15).",
      "Na ponte de glúteo, suba até joelho, quadril e ombro ficarem em linha reta e aperte o glúteo em cima. Não arqueie a lombar para subir mais.",
      "No tuck-up, as mãos ficam apoiadas atrás do quadril e os calcanhares não encostam no chão ao estender as pernas. Se puxar a lombar, encolha menos as pernas.",
      "Na prancha sobe-desce, o quadril fica parado. Alterne a mão que começa a cada repetição.",
      "Esforço alvo: 6 a 7 de 10.",
      "Progressão: quando terminar as 3 voltas em menos de 15 min com esforço até 7, passe para 4 voltas ou tire o descanso entre elas."
    ],
    avoid: ["De preferência, não na véspera de segunda (agachamento pesado na box): são 90 agachamentos e 60 afundos no total."],
    blocks: [
      {
        type: "warmup",
        title: "Aquecimento",
        minutes: 5,
        items: [
          { move: "rotacao-quadril",      reps: "10 pra cada lado" },
          { move: "circulo-braco",        reps: "10 + 10", detail: "pra frente e pra trás" },
          { move: "agachamento-sem-peso", reps: "10" },
          { move: "good-morning",         reps: "10", detail: "mãos atrás da cabeça" },
          { move: "ponte-gluteo",         reps: "10", detail: "lentas, segurando 1 s em cima" },
          { move: "afundo-reverso",       reps: "10", detail: "5 por perna" },
          { move: "prancha-sobe-desce",   reps: "3", detail: "lentas" }
        ]
      },
      {
        type: "fortime",
        title: "WOD: 3 voltas, for time",
        minutes: 20, // limite
        instructions: "O cronômetro conta para cima. Toque em cada exercício ao terminar. Entre as voltas, 1 min de descanso (o relógio continua correndo).",
        items: [
          { move: "agachamento-sem-peso", reps: "30", detail: "quadril abaixo do joelho" },
          { move: "ponte-gluteo",         reps: "25", detail: "linha reta no topo" },
          { move: "afundo-reverso",       reps: "20", detail: "10 por perna" },
          { move: "tuck-up",              reps: "15", detail: "calcanhar sem tocar o chão" },
          { move: "prancha-sobe-desce",   reps: "10", detail: "quadril parado" }
        ],
        parts: [
          { title: "Volta 1", sets: [
              { text: "30 agachamentos sem peso" },
              { text: "25 pontes de glúteo" },
              { text: "20 afundos reversos (10 por perna)" },
              { text: "15 tuck-ups" },
              { text: "10 pranchas sobe-desce" },
              { text: "Descanso de 1 min (o relógio continua)", rest: true }
            ] },
          { title: "Volta 2", sets: [
              { text: "30 agachamentos sem peso" },
              { text: "25 pontes de glúteo" },
              { text: "20 afundos reversos (10 por perna)" },
              { text: "15 tuck-ups" },
              { text: "10 pranchas sobe-desce" },
              { text: "Descanso de 1 min (o relógio continua)", rest: true }
            ] },
          { title: "Volta 3", sets: [
              { text: "30 agachamentos sem peso" },
              { text: "25 pontes de glúteo" },
              { text: "20 afundos reversos (10 por perna)" },
              { text: "15 tuck-ups" },
              { text: "10 pranchas sobe-desce" }
            ] }
        ]
      },
      {
        type: "cooldown",
        title: "Volta à calma",
        minutes: 5,
        items: [
          { text: "Caminhar",                     reps: "1 min",          detail: "respirando pelo nariz" },
          { text: "Rolinho no glúteo",            reps: "30 s cada lado", detail: "sentado no rolo, tornozelo sobre o joelho oposto" },
          { text: "Rolinho no quadríceps",        reps: "30 s cada lado", detail: "de bruços, apoiado nos antebraços" },
          { text: "Rolinho no posterior de coxa", reps: "30 s cada lado" },
          { text: "Rolinho na torácica",          reps: "30 s",           detail: "meio das costas, nunca na lombar" },
          { text: "Posição de criança",           reps: "30 s" }
        ]
      }
    ],
    log: [
      { id: "tempo",     label: "Tempo total", prefix: "tempo", type: "text", auto: "fortime", placeholder: "preenche sozinho pelo cronômetro" },
      { id: "voltas",    label: "Voltas completas", prefix: "voltas", of: 3, type: "stepper", start: 0, max: 3, auto: "fortime-rounds" },
      { id: "esforco",   label: "Esforço sentido", type: "rpe" },
      { id: "incomodos", label: "Incômodos", type: "text", placeholder: "ex: lombar, joelho, nada" }
    ]
  },
  {
    id: "wod-14",
    number: 14,
    title: "WOD 14",
    date: "2026-12-22",
    format: "Sem Desculpas 1",
    mode: "Cardio",
    effort: 7,
    totalTime: "uns 25 min",
    equipment: ["Colchonete", "Rolinho"],
    watch: "Treino Funcional de Força, com um segmento no fim do aquecimento e outro ao fim de cada volta.",
    notes: [
      "Adaptado do \u201cWOD Sem Desculpas 1\u201d da box (3 voltas de 800 m de corrida + 20 agachamentos). Os 800 m viraram 4 min de polichinelo, porque não dá para correr no quarto.",
      "É o WOD de cardio da série: pernas e fôlego, sem kettlebell, sem burpee e sem flexão. Poupa a lombar e o pulso. Bom para dias depois de treino com burpee ou carga.",
      "No polichinelo, aterrisse na ponta dos pés com o joelho levemente dobrado, sem bater o calcanhar. Pode alternar com skipping (corrida parada, joelho na altura do quadril) quando a panturrilha cansar. Ritmo que dê para manter os 4 min sem parar.",
      "Os 20 agachamentos são feitos logo depois do polichinelo, sem descanso. Quadril abaixo do joelho e calcanhar no chão.",
      "Opção na rua: se der para correr, troque cada 4 min de polichinelo por 800 m em ritmo leve. Aí o tempo total sobe para uns 20 min de WOD.",
      "Progressão: quando terminar com esforço até 6, passe para 4 voltas, ou suba para 30 agachamentos por volta."
    ],
    avoid: ["Sem restrição de dia. Se a panturrilha estiver dolorida, troque o polichinelo por skipping baixo."],
    blocks: [
      {
        type: "warmup",
        title: "Aquecimento",
        minutes: 5,
        items: [
          { move: "rotacao-quadril",      reps: "10 pra cada lado" },
          { move: "circulo-braco",        reps: "10 + 10", detail: "pra frente e pra trás" },
          { move: "agachamento-sem-peso", reps: "10" },
          { move: "good-morning",         reps: "10", detail: "mãos atrás da cabeça" },
          { move: "polichinelo",          reps: "30 s", detail: "leve" },
          { move: "skipping",             reps: "30 s", detail: "leve" },
          { move: "elevacao-calcanhar",   reps: "20 cada lado", detail: "em pé, apoiado na parede" }
        ]
      },
      {
        type: "fortime",
        title: "WOD: 3 voltas, for time",
        minutes: 18, // limite
        instructions: "O cronômetro conta para cima. Toque ao terminar cada bloco. Sem descanso entre as voltas.",
        items: [
          { move: "polichinelo",          reps: "4 min", detail: "ritmo constante, pode alternar com skipping" },
          { move: "agachamento-sem-peso", reps: "20", detail: "logo em seguida, sem pausa" }
        ],
        parts: [
          { title: "Volta 1", sets: [
              { text: "4 min de polichinelo (pode alternar com skipping)" },
              { text: "20 agachamentos sem peso, sem pausa" }
            ] },
          { title: "Volta 2", sets: [
              { text: "4 min de polichinelo (pode alternar com skipping)" },
              { text: "20 agachamentos sem peso, sem pausa" }
            ] },
          { title: "Volta 3", sets: [
              { text: "4 min de polichinelo (pode alternar com skipping)" },
              { text: "20 agachamentos sem peso, sem pausa" }
            ] }
        ]
      },
      {
        type: "cooldown",
        title: "Volta à calma",
        minutes: 5,
        items: [
          { text: "Caminhar",               reps: "1 min",          detail: "respirando pelo nariz" },
          { text: "Rolinho na panturrilha", reps: "45 s cada lado", detail: "o polichinelo cansa muito essa região" },
          { text: "Rolinho no quadríceps",  reps: "30 s cada lado", detail: "de bruços, apoiado nos antebraços" },
          { text: "Rolinho no glúteo",      reps: "30 s cada lado", detail: "sentado no rolo, tornozelo sobre o joelho oposto" },
          { text: "Posição de criança",     reps: "30 s" }
        ]
      }
    ],
    log: [
      { id: "tempo",     label: "Tempo total", prefix: "tempo", type: "text", auto: "fortime", placeholder: "preenche sozinho pelo cronômetro" },
      { id: "voltas",    label: "Voltas completas", prefix: "voltas", of: 3, type: "stepper", start: 0, max: 3, auto: "fortime-rounds" },
      { id: "parou",     label: "Parou no polichinelo?", prefix: "parou no polichinelo", type: "choice", options: ["não", "volta 1", "volta 2", "volta 3"], default: "não" },
      { id: "esforco",   label: "Esforço sentido", type: "rpe" },
      { id: "incomodos", label: "Incômodos", type: "text", placeholder: "ex: panturrilha, joelho, nada" }
    ]
  }
];
