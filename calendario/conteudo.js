/* ==========================================================================
   ✏️  AQUI É ONDE PERSONALIZAS TUDO
   Só precisas de mexer neste ficheiro (e de pôr as fotos/vídeos na pasta "media").
   ========================================================================== */

window.CONFIG = {
  dedicatoria: "Para ti, com amor",          // pequeno texto por cima do título
  titulo: "Calendário do Advento",
  subtitulo: "Um presente por dia, até ao Natal",
  rodape: "Feito com ❤️ só para ti",

  ano: 2026,
  totalDias: 25,                 // 24 ou 25 (o dia 25 é o dia de Natal)
  fusoHorario: "Europe/Lisbon",
  ordemAleatoria: false,         // true = os números aparecem misturados em vez de 1,2,3…

  // 🧪 MODO TESTE — para veres como fica antes de enviares.
  //    Com true, o site finge que estamos no "diaTeste" e aparecem botões ◀ ▶ para mudar de dia.
  //    ⚠️ METE SEMPRE false ANTES DE PÔR ONLINE!
  modoTeste: false,
  diaTeste: 10,

  // 🗝️ CAÇA AO TESOURO (opcional)
  //    Cada dia da lista "dias" revela uma letra da "palavra" (1.º dia = 1.ª letra, etc.).
  //    Quando ela abrir todos, aparece a mensagem final. Mete ativo: false para desligar.
  cacaAoTesouro: {
    ativo: true,
    palavra: "AMOR",
    dias: [4, 11, 17, 23],
    dica: "Há letras escondidas em alguns presentes…",
    mensagemFinal:
      "Descobriste a palavra: AMOR ❤️\n\nAgora vai espreitar debaixo da árvore — há lá mais uma surpresa à tua espera."
  }
};

/* --------------------------------------------------------------------------
   OS PRESENTES — um por dia. Campos (todos opcionais, menos "dia"):

     dia:        número do dia
     etiqueta:   palavrinha pequena em cima (ex.: "Vale", "Memória", "Desafio")
     titulo:     título do presente
     texto:      mensagem (quebras de linha funcionam com \n)
     foto:       "media/dia-04.jpg"   ou várias:  ["media/a.jpg", "media/b.jpg"]
     legenda:    legenda por baixo da foto
     video:      "media/dia-09.mp4"   (ficheiro na pasta media)
     youtube:    "dQw4w9WgXcQ"        (só o código do vídeo; pode ser "não listado")
     spotify:    "https://open.spotify.com/track/XXXXXXXX"  (link da música)
     audio:      "media/dia-12.mp3"   (mensagem de voz, por exemplo)
     assinatura: "Do teu …"           (aparece em letra manuscrita no fim)
   -------------------------------------------------------------------------- */

window.DIAS = [
  { dia: 1, etiqueta: "Começou!", titulo: "A contagem começou",
    texto: "Durante 25 dias vai haver algo que nos simbolize.\nAposto que algumas vais achar cringe, bem é o que temos.\nTudo isto porque te amo imenso e é a forma mais linda de um presento de beto ahahah.\n Hoje obviamente foi a minha primeira foto tua e o melhor sítio para pedir alguem em namoro.\nAmo-te verdadeiramente imensamente imenso.", 
    spotify: "https://open.spotify.com/intl-pt/track/72glDkqlzShsI2JL4SYUbn?si=5ad31a8919ea48de",
    foto: ["media/primeira", "media/primeira2"],},

  { dia: 2, etiqueta: "Bilhetinho virtual", titulo: "Sorte a minha",
    texto: "Daria te a minha vida se ela já não fosse tua.",
    spotify: "https://open.spotify.com/intl-pt/track/7dwaLGctHzppPAs6qfYZGP?si=3120025384e9419c", },

  { dia: 3, etiqueta: "Audio com bilhetinhoooo",
    texto: "Chegaste tarde a minha vida,\nmas a tempo para o resto dela.",
    spotify: "https://open.spotify.com/intl-pt/track/2dX746TbjFX5GEsSHOab9H?si=6aa64988b8e249a7",
    audio: "media/dia3.mp4" },

  { dia: 4, etiqueta: "Memória", titulo: "O nosso momento",
    foto: "media/dia-04.jpg", legenda: "Escreve aqui uma legenda",
    texto: "Uma das minhas fotos preferidas de nós os dois." },

  { dia: 5, etiqueta: "Frase do dia", titulo: "Casa",
    texto: "Casa não é um sítio. É onde tu estás." },

  { dia: 6, etiqueta: "Desafio", titulo: "Mensagem secreta",
    texto: "Desafio do dia: manda-me uma mensagem com a primeira coisa de que te lembraste quando leste isto.\n\nTenho curiosidade." },

  { dia: 7, etiqueta: "Música", titulo: "A nossa música",
    spotify: "https://open.spotify.com/track/COLA-AQUI-O-LINK",
    texto: "Há uma música que me faz lembrar de ti sempre que toca.\n\nOuve-a de olhos fechados. (Cola o link do Spotify na linha acima.)" },

  { dia: 8, etiqueta: "Vale", titulo: "Vale um jantar a dois",
    texto: "No sítio que escolheres. Eu levo a vontade de te ouvir contar tudo." },

  { dia: 9, etiqueta: "Vídeo", titulo: "Uma surpresa em movimento",
    video: "media/dia-09.mp4",
    texto: "Carrega no play." },

  { dia: 10, etiqueta: "Frase do dia", titulo: "O meu desejo",
    texto: "Dizem que no Natal se pedem desejos. O meu já se realizou: és tu." },

  { dia: 11, etiqueta: "Memória", titulo: "Lembras-te?",
    foto: "media/dia-11.jpg",
    texto: "Escreve aqui uma memória vossa. Aquela que ainda te faz sorrir." },

  { dia: 12, etiqueta: "Motivos", titulo: "3 motivos para gostar de ti",
    texto: "1. O teu sorriso.\n2. A forma como te ris dos meus piores jogos de palavras.\n3. Tudo o resto. (Escreve os teus!)" },

  { dia: 13, etiqueta: "Vale", titulo: "Vale uma massagem",
    texto: "Dez minutos, sem pressa e sem perguntas." },

  { dia: 14, etiqueta: "Frase do dia", titulo: "Contigo",
    texto: "O melhor presente de Natal é poder passá-lo contigo." },

  { dia: 15, etiqueta: "Desafio", titulo: "Chocolate quente",
    texto: "Hoje faz um chocolate quente com marshmallows, tira uma foto e manda-me.\n\nEu faço o mesmo, onde quer que esteja." },

  { dia: 16, etiqueta: "Memória", titulo: "Desde o início",
    foto: "media/dia-16.jpg", legenda: "Onde tudo começou",
    texto: "Escreve aqui o que sentiste nesse dia." },

  { dia: 17, etiqueta: "Frase do dia", titulo: "O meu lugar favorito",
    texto: "O meu lugar favorito no mundo é ao pé de ti." },

  { dia: 18, etiqueta: "Vale", titulo: "Vale um dia sem decisões",
    texto: "Eu escolho tudo: o que comemos, o que vemos e para onde vamos.\n\nTu só apareces." },

  { dia: 19, etiqueta: "Carta", titulo: "Uma carta pequenina",
    texto: "Se tivesse de resumir este ano numa frase…\n\nEscreve aqui o que quiseres dizer-lhe, sem pressas e de coração." },

  { dia: 20, etiqueta: "Vídeo", titulo: "Um vídeo para ti",
    video: "media/dia-20.mp4",
    texto: "Este é para ver com um sorriso." },

  { dia: 21, etiqueta: "Frase do dia", titulo: "Para o ano que vem",
    texto: "Se me perguntarem o que desejo para o próximo ano, respondo sempre o mesmo: mais tempo contigo." },

  { dia: 22, etiqueta: "Vale", titulo: "Vale uma escapadinha",
    texto: "Dois dias, uma mala e nenhum plano." },

  { dia: 23, etiqueta: "Memória", titulo: "Quase lá",
    foto: "media/dia-23.jpg",
    texto: "Falta pouco. O Natal está quase aí, e eu estou cada vez mais feliz por o passar contigo." },

  { dia: 24, etiqueta: "Véspera", titulo: "Véspera de Natal",
    texto: "Amanhã é Natal, mas hoje quero só dizer-te que és a melhor parte do meu ano." },

  { dia: 25, etiqueta: "Feliz Natal", titulo: "Feliz Natal, meu amor",
    texto: "Chegámos ao fim da contagem, mas não ao fim do que sinto por ti.\n\nObrigado por cada dia, por cada riso e por cada abraço. Que este seja só o primeiro de muitos Natais juntos.\n\nFeliz Natal. ❤️",
    assinatura: "Teu para sempre" }
];
