// Coordenadas em pixels da arte (1536 × 1024), antes da escala do cenário.
// A posição de chegada é independente do alvo de interação, inclusive nas portas laterais.
const refugio = (() => {
  const names = {
    trono: 'Sala do trono',
    comum: 'Salão comunitário',
    dormitorio: 'Dormitórios',
    banho: 'Salão de banho',
    ala: 'Ala médica',
    vila: 'Vila do Vale',
  };
  const destinations = {
    trono: 'Subir à sala do trono',
    comum: 'Voltar ao salão comunitário',
    dormitorio: 'Ir aos dormitórios',
    banho: 'Descer ao salão de banho',
    ala: 'Ir à ala médica',
    vila: 'Sair para a vila',
  };
  const door = (to, x, y, box, landing, label) => ({
    id: 'ir-' + to,
    to,
    x,
    y,
    box,
    landing,
    label,
    action: destinations[to],
  });
  const prop = (id, x, y, box, action, ...words) => ({ id, x, y, box, action, words });
  const talk = (id, x, y, box, person, greeting, topics) => ({
    id,
    x,
    y,
    box,
    person,
    greeting,
    topics,
    action:
      'Falar com ' + (['princesa', 'ancia', 'maga'].includes(id) ? 'a ' + person.toLowerCase() : person),
  });
  const rooms = {
    trono: {
      image: 'degraus',
      scale: 1.55,
      extras: { sisters: 'refugio/irmas', cast: 'palacio/elenco' },
      hint: 'Desça ao salão comunitário',
      note: 'A sala do trono ocupa a parte alta das ruínas. À esquerda, uns degraus levam à varanda. A escadaria no fim do tapete desce ao salão onde a vila se reúne.',
      spawn: [771, 407, 4],
      fires: [
        [498, 271, 1.22],
        [1050, 271, 1.16],
      ],
      beams: [
        [1009, 5, -393, 539, 142, 1.23],
        [993, 84, -165, 324, 41, 0.92],
        [1460, -12, -487, 700, 152, 0.6],
        [1123, -20, -405, 1021, 98, 0.48],
      ],
      spots: [
        [968, 160, 350, 76, -1.23, 1009],
        [836, 303, 363, 88, -0.41, 1009],
        [628, 461, 282, 109, -0.38, 1009],
        [434, 601, 298, 117, -0.52, 1009],
        [1026, 585, 307, 114, -0.46, 1460],
        [795, 892, 511, 192, -0.29, 1123],
      ],
      // A varanda só se liga ao piso inferior pela escada à esquerda.
      paths: [
        [88, 542, 1511, 824],
        [284, 481, 1487, 594],
        [343, 411, 1356, 511],
        [394, 391, 1176, 450],
        [544, 312, 998, 399],
        [569, 277, 978, 327],
        [271, 757, 954, 864],
        [563, 849, 959, 993],
        [1073, 719, 1355, 894],
        [221, 459, 351, 537],
        [164, 497, 229, 566],
        [193, 328, 223, 307, 323, 443, 311, 487, 267, 486, 227, 405],
        [35, 276, 216, 166, 289, 166, 204, 229, 165, 272, 224, 317, 201, 346, 145, 298, 28, 347],
      ],
      blocks: [
        [699, 250, 837, 315],
        [284, 508, 491, 548],
        [286, 652, 511, 697],
        [1050, 452, 1232, 489],
        [1160, 532, 1346, 571],
        [95, 606, 293, 760],
        [1340, 566, 1502, 684],
        [1012, 712, 1099, 669, 1163, 663, 1283, 711, 1387, 773, 1410, 839, 1292, 827, 1100, 772],
        [914, 788, 1068, 850],
      ],
      // Contornos que podem encobrir o protagonista.
      front: [
        [23, 351, 115, 282, 115, 253, 129, 247, 151, 246, 166, 254, 164, 290, 23, 385],
        [140, 751, 128, 698, 144, 688, 144, 458, 153, 429, 206, 422, 251, 443, 253, 648, 269, 671, 263, 747],
        [1352, 656, 1343, 601, 1361, 574, 1360, 346, 1395, 329, 1463, 336, 1469, 582, 1488, 607, 1495, 663],
        [305, 484, 478, 486, 480, 506, 458, 510, 458, 532, 435, 537, 331, 543, 308, 544],
        [295, 634, 503, 631, 503, 651, 472, 656, 468, 690, 311, 694],
        [1057, 436, 1225, 434, 1228, 453, 1210, 455, 1216, 486, 1062, 483],
        [1168, 512, 1337, 513, 1336, 531, 1327, 532, 1329, 564, 1173, 563],
        [
          1087, 724, 1111, 655, 1152, 642, 1271, 696, 1295, 725, 1284, 743, 1328, 737, 1368, 750, 1389, 821,
          1257, 815, 1214, 790,
        ],
      ],
      places: [
        door('comum', 761, 959, [532, 887, 1001, 1024], [761, 849, 4], [767, 953, 'S']),
        talk(
          'princesa',
          782,
          333,
          [751, 200, 832, 310],
          'Princesa',
          'Ainda aqui? Por um instante achei que tivesse aceitado as sete ofertas.',
          [
            [
              'Como encontro o dormitório?',
              'Desça ao salão. A passagem à direita leva às redes.',
              'Se alguém oferecer a própria cama no caminho, a escolha é sua.',
            ],
            [
              'O que faço se ouvir o canto?',
              'Olhe para quem está com você e segure a mão dela. Peça que aperte a sua de volta.',
              'Uma voz é fácil de imitar. Um aperto de mão, nem tanto.',
            ],
            [
              'Também posso sair?',
              'A saída pra vila fica aberta. Pode voltar quando quiser.',
              'Quanto ao portão da mata… por enquanto, nem eu passo por ele.',
            ],
            [
              'Quem construiu tudo isso?',
              'Já estava aqui quando as primeiras famílias subiram o vale. Achamos esse assento debaixo das pedras.',
              ['Exilado', 'E decidiram que era um trono?'],
              'Minha mãe se sentou nele pra tirar uma farpa do pé. Todas se calaram. Ela achou conveniente.',
            ],
          ],
        ),
        talk(
          'lira',
          734,
          334,
          [695, 227, 752, 310],
          'Lira',
          'Se veio perguntar os nomes das sete, já adianto que prometi guardar segredo.',
          [
            [
              'Você é uma delas?',
              'Se eu disser que sim, você vai querer que eu te mostre o caminho?',
              ['Exilado', 'Já sei onde fica.'],
              'Que pena.',
            ],
            [
              'Posso ver o barquinho?',
              'Pus junto da minha esteira, lá no fundo do dormitório. Se olhar por baixo, vai ver um peixe entalhado.',
              'Minha irmã fez um igual na madeira da primeira cama que montamos aqui.',
            ],
            [
              'E a vigia da praia?',
              'O nome dela é Ina. A gente aprendeu a dar nós juntas.',
              'Eu ainda separo a primeira manga do verão pra ela. É uma bobagem, eu sei.',
            ],
          ],
        ),
        talk(
          'ancia',
          568,
          486,
          [472, 366, 560, 474],
          'Conselheira',
          'Sente-se um instante, se quiser. Só confira se o banco ainda tem quatro pernas.',
          [
            [
              'O seu marido conhecia a costa?',
              'Foi ele que desenhou a primeira carta. Quando uma pedra ficava no caminho, dava a ela o nome de uma das minhas tias.',
              'Era uma família grande.',
            ],
            ['Por que guardam os nomes?', 'Porque dizer “todos” é muito fácil. Tente dizer um por um.'],
            [
              'Como vocês vivem aqui?',
              'Quando a encosta cede, a gente muda as camas de lugar. Quando o vento arranca o teto de uma tenda, cabe mais uma.',
              'Se uma parede começa a rachar, duas de nós desatam a rede e levam até quem está doente sem acordar.',
            ],
          ],
        ),
        talk(
          'maga',
          960,
          508,
          [978, 371, 1057, 485],
          'Feiticeira',
          'Está ouvindo? Fique quieto um momento. A água corre por baixo do salão.',
          [
            ['O som pode atravessar o morro?', 'A água atravessa. E o que ela carrega chega até aqui.'],
            [
              'Quem escreveu o aviso sobre o fogo?',
              'Se alguém no continente conhece a nossa regra, pode ter saído daqui. Guarde qualquer pista que encontrar.',
            ],
          ],
        ),
        prop(
          'varanda-oeste',
          123,
          236,
          [20, 228, 160, 346],
          'Escutar na varanda',
          'O ar que sobe pela fresta cheira a pão quente.',
          'Encosto a orelha na pedra. Duas mulheres riem lá embaixo. Ouço uma tigela bater no chão.',
        ),
        prop(
          'banco',
          400,
          718,
          [289, 621, 514, 705],
          'Olhar sob o banco',
          'Tem uma corda frouxa amarrada aos pés do banco.',
          'Puxo um pouco e vejo o que tem embaixo. Uma rede enrolada, pronta pra virar uma maca.',
        ),
        prop(
          'sol-partido',
          931,
          324,
          [663, 18, 890, 187],
          'Observar o relevo',
          'A rachadura cortou o sol ao meio. Uma raiz fina desce pela fenda e desaparece debaixo dos degraus.',
        ),
        prop(
          'tombado',
          1140,
          795,
          [1082, 654, 1300, 781],
          'Examinar a coluna caída',
          'A face virada pro chão ainda guarda um pouco de tinta. Debaixo do musgo, vejo um barco com a vela aberta.',
        ),
      ],
    },
    comum: {
      image: 'comum',
      scale: 1.45,
      extras: { ceia: 'refugio/ceia', artesa: 'refugio/artesas' },
      hint: 'À direita ficam os dormitórios',
      note: 'Na escada de cima fica a sala do trono. A bandeira da folha branca ao lado da escada indica a ala médica. O corredor à direita leva aos dormitórios. O da esquerda desabou. A escada ao sul dá na vila.',
      spawn: [769, 423, 4],
      fires: [
        [594, 292, 0.78],
        [925, 292, 0.8],
        [1369, 323, 0.73],
      ],
      beams: [
        [422, 0, -238, 498, 85, 0.73],
        [518, 0, -182, 561, 103, 0.8],
        [1014, 0, -408, 520, 135, 1.15],
        [1110, 4, -354, 433, 63, 0.69],
        [1246, 0, -362, 708, 114, 0.72],
        [1396, -10, -638, 995, 95, 0.61],
      ],
      spots: [
        [348, 97, 246, 61, -1.14, 422],
        [467, 133, 245, 53, -1.04, 518],
        [754, 294, 279, 122, -0.92, 1014],
        [571, 462, 446, 125, -0.26, 1014],
        [1005, 570, 363, 121, -0.37, 1246],
        [762, 832, 348, 235, -1, 1396],
        [753, 955, 363, 115, -0.27, 1396],
        [1469, 465, 170, 90, 0.18, 1110],
      ],
      paths: [
        [720, 188, 800, 249],
        [658, 226, 867, 403],
        [268, 404, 1307, 544],
        [1142, 368, 1218, 433],
        [390, 391, 537, 435],
        [630, 383, 904, 429],
        [104, 512, 1450, 726],
        [151, 471, 1384, 559],
        [1258, 459, 1496, 531],
        [1452, 417, 1493, 481],
        [236, 710, 1380, 778],
        [300, 751, 1104, 798],
        [531, 782, 952, 892],
        [555, 883, 931, 992],
      ],
      blocks: [
        [
          965, 668, 1002, 636, 1058, 624, 1070, 593, 1156, 587, 1164, 603, 1225, 596, 1268, 620, 1222, 657,
          1172, 686, 1175, 719, 1040, 720,
        ],
        [265, 516, 322, 518, 373, 536, 436, 549, 431, 585, 315, 585, 272, 549],
        [139, 556, 168, 692],
      ],
      front: [
        [
          1040, 703, 1044, 648, 1056, 632, 1059, 617, 1064, 451, 1072, 425, 1108, 421, 1153, 431, 1161, 446,
          1161, 607, 1173, 634, 1172, 708,
        ],
        [1174, 606, 1207, 574, 1241, 569, 1263, 590, 1253, 639, 1214, 648, 1181, 639],
        [399, 854, 396, 724, 419, 699, 484, 694, 501, 713, 503, 843, 526, 851, 511, 903, 391, 917],
        [244, 866, 296, 829, 378, 814, 403, 854, 405, 926, 266, 927],
        [1106, 839, 1121, 786, 1168, 780, 1215, 788, 1276, 777, 1292, 846, 1221, 885, 1127, 882],
      ],
      places: [
        door('trono', 760, 207, [680, 55, 842, 248], [760, 298, 0], [760, 150, 'N']),
        door('ala', 1182, 394, [1091, 228, 1314, 420], [1193, 482, 0], [1182, 349, 'N']),
        door('dormitorio', 1469, 457, [1416, 300, 1535, 524], [1333, 508, 6], [1463, 385, 'E']),
        door('vila', 756, 951, [524, 898, 967, 1023], [751, 829, 4], [754, 957, 'S']),
        talk(
          'ione',
          372,
          486,
          [279, 354, 348, 464],
          'Ione',
          'Um passo pra cá, por favor. Se essa viga cair de novo, não quero ter que tirar você debaixo dela.',
          [
            [
              'Você cuida dessas ruínas?',
              'Sou a Ione. Minha mãe me ensinou a cortar pedra. Passei a vida aprendendo a fazer o contrário.',
              ['Exilado', 'O contrário?'],
              'Impedir que ela se parta. Encosta dois dedos nessa escora. Tá sentindo a pedra trabalhar?',
            ],
            [
              'O que tem do outro lado?',
              'Havia uma escada. A última vez que desci, a água já me batia na cintura.',
              'Agora a madeira apodrece de dentro pra fora. Enquanto eu não trocar as vigas, ninguém passa.',
            ],
            [
              'O que são esses riscos no pilar?',
              'Minha mãe media a gente ali, na ponta de uma faca. Eu ficava na ponta dos pés.',
              'Tá vendo dois riscos bem juntinhos? No de baixo ela já tinha descoberto.',
            ],
          ],
        ),
        talk(
          'brina',
          937,
          487,
          [961, 353, 1020, 472],
          'Brina',
          'Fica aí, só um instante. Quero ver se acertei a largura dos seus ombros.',
          [
            [
              'Você fez a minha roupa?',
              'Fiz só os remendos. A Mira queria cortar a camisa toda pra cuidar das suas costelas.',
              'Meu nome é Brina. Se a costura pinicar, traz de volta. A camisa, no caso.',
            ],
            [
              'Por que esse tapete tem tanta emenda?',
              'Cada família que chega costura um pedaço. Aquele ali era a saia de festa da Sena.',
              ['Exilado', 'E esse retalho aqui?'],
              'Veio do que sobrou da sua manga. Agora você tem um pedacinho do salão também.',
            ],
            [
              'O que está tecendo?',
              'Uma corda de três fios. Se um arrebentar, os outros dois aguentam.',
              'Vai segurar as cortinas do dormitório. Adivinha quem perdeu a vez de tomar banho enquanto eu termino?',
            ],
          ],
        ),
        prop(
          'escombros',
          215,
          493,
          [13, 214, 245, 470],
          'Inspecionar o desabamento',
          'Uma escora estala quando encosto nela. Tem poeira fresca no nó da corda.',
          'Por aqui não dá pra passar.',
        ),
        talk(
          'sena',
          251,
          480,
          [167, 459, 239, 550],
          'Sena',
          'Puxa uma esteira, se quiser. Só cuidado com a borda. Acabei de trançar essa.',
          [
            [
              'Foi você que fez todas?',
              'As primeiras, sim. Agora cada uma faz a sua. A gente enrola a esteira com tudo dentro quando toca o sino.',
            ],
            [
              'Posso provar?',
              'Parte o pão com a mão. Isso. Agora molha no caldo.',
              ['Exilado', 'Ardeu até a orelha!'],
              'Tali, traz água. E para de rir.',
            ],
          ],
        ),
        talk(
          'tali',
          424,
          636,
          [305, 583, 393, 669],
          'Tali',
          'Você veio sozinho? Pelo barulho na escada, achei que iam vir umas sete com você.',
          [
            [
              'Como você sabe disso?',
              'Todo mundo aqui sabe. O som sobe pela pedra até a varanda da sala do trono.',
              'Quer descobrir se é verdade? Sobe lá. Vou derrubar uma tigela.',
            ],
            [
              'Esse lugar está livre?',
              'O do meu lado, sim. Aquele ali é da minha irmã. Ela está na patrulha.',
              'O pão dela fica debaixo da folha. Assim demora mais pra secar.',
            ],
          ],
        ),
        prop(
          'manga',
          463,
          556,
          [383, 520, 447, 592],
          'Olhar as mangas',
          'Uma das mangas tem dois círculos e um risquinho entre eles, desenhados na casca.',
          'Passo o dedo na ponte dos óculos. Até aqui, Lia?',
        ),
        prop(
          'folha',
          294,
          597,
          [287, 515, 382, 585],
          'Levantar a folha',
          'Um pedaço de pão embrulhado numa folha úmida. Cubro de novo.',
        ),
        prop(
          'ordem',
          1122,
          431,
          [1054, 329, 1214, 404],
          'Abrir o livro das vigias',
          'Encontro um caderno entre as tábuas do banco. A última anotação de Ina diz que encontrou cinzas quentes na praia. A data é de três anos atrás.',
          'Quem mais foi deixado naquela enseada?',
        ),
        prop(
          'ervas',
          493,
          430,
          [463, 230, 551, 376],
          'Examinar as ervas',
          'Um feixe seco e outro ainda úmido. A gota que escorre do teto cai sempre no mesmo saco. Alguém pôs uma folha por cima.',
        ),
        prop(
          'entalhe',
          1093,
          741,
          [1056, 407, 1158, 703],
          'Examinar o pilar',
          'Alguém marcou a altura de três pessoas na pedra. As marcas mais baixas têm mais de vinte anos.',
        ),
      ],
    },
    ala: ala.create(door, prop, talk),
    banho: {
      image: 'banho',
      actorScale: 1.4,
      scale: 1.25,
      extras: { gestures: 'refugio/gestos' },
      hint: 'Banho à direita · Lavagem à esquerda',
      note: 'À direita, a água limpa cai pela parede. À esquerda, perto dos cestos, a corrente leva a espuma embora. Os três degraus dão acesso à água pelos quatro lados. A porta no alto à esquerda volta aos dormitórios.',
      spawn: [201, 554, 2],
      fires: [[486, 134, 0.74], [980, 134, 0.74]],
      beams: [
        [218, -35, -183, 573, 106, 0.6],
        [737, -28, -348, 754, 146, 0.96],
        [777, -23, -310, 518, 65, 0.52],
        [1255, 41, -249, 553, 93, 0.8],
        [1554, 20, -555, 886, 173, 0.75],
      ],
      spots: [
        [184, 542, 249, 130, -1.04, 218],
        [504, 294, 283, 89, -0.46, 737],
        [438, 562, 362, 140, -0.96, 737],
        [1041, 366, 200, 76, -0.78, 1255],
        [1184, 706, 434, 113, -0.96, 1554],
      ],
      paths: [
        [299, 208, 383, 306],
        [249, 262, 1297, 317],
        [226, 293, 1312, 464],
        [195, 354, 1340, 542],
        [166, 432, 1307, 560],
        [126, 514, 1339, 598],
        [42, 536, 1410, 844],
        [1304, 495, 1396, 594],
        [1267, 580, 1494, 949],
        [30, 812, 1502, 971],
      ],
      blocks: [
        [629, 541, 653, 493, 868, 492, 902, 547, 909, 590, 875, 614, 811, 620, 688, 617, 623, 598],
        [1032, 254, 1199, 254, 1151, 359, 1116, 391, 1019, 374, 1050, 320],
        [177, 422, 210, 439, 188, 505, 165, 519, 151, 464],
        [1313, 368, 1406, 368, 1406, 488, 1367, 486, 1311, 418],
      ],
      front: [
        [626, 586, 629, 533, 640, 510, 640, 485, 660, 464, 660, 281, 684, 266, 693, 242, 731, 239,
          742, 219, 779, 180, 809, 170, 865, 167, 871, 186, 868, 460, 885, 472, 885, 516, 900, 549,
          902, 592, 878, 606, 843, 616, 671, 613, 631, 597],
      ],
      places: [
        door('dormitorio', 344, 234, [272, 63, 418, 257], [343, 286, 0], [346, 153, 'N']),
        prop('bica', 1044, 472, [989, 142, 1229, 417], 'Tomar banho'),
        prop('lavar', 374, 553, [33, 327, 210, 520], 'Lavar um pano'),
        prop('varal', 244, 330, [18, 133, 218, 326], 'Examinar o varal'),
        prop('pilar-banho', 767, 675, [654, 200, 873, 615], 'Examinar o pilar quebrado',
          'Essa faixa escura na pedra fica acima da minha cabeça. A água já cobriu a sala inteira.',
          'Tem um peixe entalhado aqui, bem na altura da água.'),
        prop('toalhas', 1283, 499, [1319, 314, 1519, 558], 'Examinar as toalhas',
          'Cada toalha tem uma marca na bainha. Uma folha, um pássaro, uma lua…',
          'Na última, dois círculos ligados por um risco. Até nas toalhas, Lia?'),
      ],
    },
    dormitorio: {
      image: 'redes',
      actorScale: 1.05,
      scale: 0.97,
      extras: { artesa: 'refugio/artesas', stair: 'refugio/comum' },
      hint: 'Procure uma cama livre',
      note: 'Esticaram cordas entre as colunas pra pendurar redes e separar as famílias. O vão à esquerda leva ao salão comunitário. Entre as duas esteiras ao sul, uma escada desce ao salão de banho.',
      spawn: [351, 521, 2],
      fires: [
        [160, 323, 0.75],
        [823, 175, 0.66],
        [1512, 389, 0.8],
      ],
      beams: [
        [256, 26, -224, 542, 105, 0.88],
        [959, -20, -582, 606, 129, 0.74],
        [743, 0, -495, 758, 113, 0.83],
        [1002, 9, -443, 904, 105, 0.47],
      ],
      spots: [
        [204, 175, 310, 73, -1.3, 256],
        [85, 497, 239, 104, 0.29, 256],
        [581, 440, 501, 134, -0.26, 959],
        [381, 638, 382, 125, -0.36, 743],
        [589, 819, 279, 141, -0.42, 1002],
      ],
      paths: [
        [25, 475, 1197, 555],
        [29, 435, 73, 503],
        [224, 434, 1190, 604],
        [281, 421, 1104, 480],
        [519, 390, 820, 459],
        [960, 394, 1125, 442],
        [175, 563, 290, 622],
        [261, 577, 1110, 682],
        [477, 659, 792, 846],
        [761, 679, 955, 728],
        [312, 819, 698, 855],
        [509, 829, 667, 971],
        [1081, 591, 1381, 627],
      ],
      blocks: [
        [399, 391, 457, 429],
        [178, 595, 236, 636],
        [768, 710, 961, 765],
        [304, 801, 404, 849],
      ],
      front: [
        [90, 582, 103, 571, 122, 601, 183, 639, 228, 639, 244, 744, 258, 852, 96, 871],
        [1120, 871, 1147, 646, 1163, 640, 1192, 663, 1325, 638, 1381, 596, 1394, 707, 1296, 763],
        [363, 888, 394, 854, 454, 849, 486, 889, 475, 1014, 352, 1017],
      ],
      places: [
        door('banho', 588, 944, [487, 862, 681, 1024], [602, 786, 4], [586, 916, 'S']),
        door('comum', 48, 484, [0, 296, 119, 539], [253, 519, 2], [61, 389, 'O']),
        talk(
          'zelia',
          502,
          521,
          [391, 336, 476, 478],
          'Zélia',
          'Pode entrar. Dessa vez a cortina está no lugar.',
          [
            [
              'O que você faz aqui?',
              'Lavo os tecidos no salão de banho, descendo a escada ao sul, e distribuo a roupa de cama. De vez em quando, tento trocar a minha.',
              ['Exilado', 'Eu mereci essa.'],
              'Mereceu. Mas eu tava mesmo querendo conhecer você. Só tinha planejado usar o vestido.',
            ],
            [
              'Ainda tem uma cama livre?',
              'A do outro lado, perto das raízes. Se ela ranger, dá uma olhada no pé da cama.',
              'E se ouvir meu nome no escuro, pergunta quem chamou. As meninas daqui falam dormindo.',
            ],
            [
              'Como eu aviso antes de entrar?',
              'Dá duas batidinhas no poste. Se eu responder com duas, pode entrar.',
              ['Exilado', 'E se forem três?'],
              'Aí é porque eu quero que você entre e feche a cortina.',
            ],
          ],
        ),
        prop('poste', 367, 449, [355, 255, 445, 342], 'Examinar o poste'),
        prop(
          'pouso',
          1163,
          537,
          [1193, 436, 1489, 577],
          'Ver a cama livre',
          'O estrado se apoia em três pedras e num pedaço de coluna. Balança quando sento.',
          'Encontro um calço feito com um pedaço da minha camisa velha. Agora ficou firme.',
        ),
        prop(
          'rede',
          666,
          424,
          [531, 155, 844, 359],
          'Ver a rede',
          'Cada ponta da rede tem um nó diferente. A corda é nova, mas a manta já foi cerzida uma porção de vezes.',
        ),
        prop(
          'barquinho',
          1076,
          669,
          [1210, 697, 1500, 879],
          'Virar o barquinho',
          'Por trás do pano, junto à esteira de Lira, encontro o barquinho. No fundo do casco há um peixe entalhado e duas marcas de unha. A madeira ainda tem cheiro de sal.',
        ),
        prop(
          'sandalias',
          490,
          803,
          [267, 774, 423, 860],
          'Olhar as sandálias',
          'Duas sandálias de tamanhos diferentes, amarradas com o mesmo fio. Uma sola tem a marca de um anzol.',
        ),
        prop(
          'roupa',
          998,
          431,
          [937, 102, 1250, 279],
          'Ver as roupas no varal',
          'O vão no teto deixa passar um pouco de vento. As roupas secam só de um lado.',
        ),
        prop(
          'pedra',
          1134,
          459,
          [1254, 169, 1489, 418],
          'Examinar a pedra rachada',
          'Uma raiz levantou um bloco maior que a minha cama. Tem marcas de cinzel até na face que ficava escondida.',
        ),
      ],
    },
  };

  const width = 1536,
    height = 1024;
  const has = (key) => Object.hasOwn(rooms, key);
  const polygon = (points) => {
    const path = new Path2D();
    if (points.length === 4) {
      const [l, t, r, b] = points;
      path.rect(l, t, r - l, b - t);
    } else {
      path.moveTo(points[0], points[1]);
      for (let i = 2; i < points.length; i += 2) path.lineTo(points[i], points[i + 1]);
      path.closePath();
    }
    return path;
  };

  // Rasterização única. A busca de caminhos e os controles usam os mesmos limites.
  function floorMask(room) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const g = canvas.getContext('2d', { willReadFrequently: true });
    for (const zone of room.paths) g.fill(polygon(zone));
    g.globalCompositeOperation = 'destination-out';
    for (const solid of room.blocks) g.fill(polygon(solid));
    for (const person of room.people) {
      g.beginPath();
      g.ellipse(
        person.x / room.scale,
        person.y / room.scale - 3,
        person.radius,
        person.radius * 0.6,
        0,
        0,
        Math.PI * 2,
      );
      g.fill();
    }
    const pixels = g.getImageData(0, 0, width, height).data;
    const open = new Uint8Array(width * height);
    for (let i = 0; i < open.length; i++) open[i] = pixels[i * 4 + 3] > 164;
    return open;
  }

  // Os personagens têm posições próprias. A posição de conversa fica ao lado deles.
  function figure(room, x, y, radius, draw) {
    const X = x * room.scale,
      Y = y * room.scale;
    return {
      x: X,
      y: Y,
      radius,
      paint(g, t) {
        g.save();
        g.translate(Math.round(X), Math.round(Y));
        if (room.actorScale) g.scale(room.actorScale, room.actorScale);
        g.fillStyle = '#180f086b';
        g.beginPath();
        g.ellipse(0, -2, radius * room.scale, Math.max(6, radius * 0.32), 0, 0, 2 * Math.PI);
        g.fill();
        g.imageSmoothingEnabled = true;
        draw(g, t);
        g.restore();
      },
    };
  }
  function inhabitants(room) {
    if (room.room === 'banho') return [];
    if (room.room === 'ala')
      return [figure(room, 1056, 464, 21, (g, t) => {
        const height = 118 + 0.76 * Math.sin(t * 1.85);
        g.drawImage(room.doctor, -39.33, -height, 78.66, height);
      })];
    const diner = (index, x, y) =>
      figure(room, x, y, 21, (g, t) => {
        const h = 80 + 0.65 * Math.sin(t * 1.69 + index * 3);
        g.drawImage(room.ceia, index * 192, 0, 192, 256, -30, -h, 60, h);
      });
    const attendant = (index, x, y) =>
      figure(room, x, y, 15, (g, t) => {
        const top = index ? 501 : 56,
          center = index ? 658 : 239;
        // Os dois retratos da folha já estão voltados um para o outro.
        g.scale(111 / 824, (111 + Math.sin(t * 1.8 + index * 3) * 0.65) / 824);
        g.drawImage(room.cast, top, 0, 342, 865, top - center, -854, 342, 865);
      });
    // Os pés permanecem no ponto da colisão nas duas poses de Zélia.
    const worker = (index, x, y, size) =>
      figure(room, x, y, 15, (g, t) => {
        const cell = index === 3 && room.changing ? 2 : index;
        const h = size + 0.75 * Math.sin(1.91 * t + index * 2.37);
        if (index === 3) g.scale(-1, 1);
        g.drawImage(room.artesa, cell * 192, 19, 192, 463, (-size * 96) / 463, -h, (size * 192) / 463, h);
      });
    if (room.room === 'comum')
      return [diner(0, 201, 546), diner(1, 345, 642), worker(0, 314, 457, 115), worker(1, 990, 463, 110)];
    if (room.room === 'dormitorio') return [worker(3, 433, 472, 121)];
    return [
      figure(room, 757, 305, 43, (g) => {
        const w = 157;
        g.drawImage(room.sisters, -w / 2, -w * 0.87, w, (w * room.sisters.height) / room.sisters.width);
      }),
      attendant(0, 521, 464),
      attendant(1, 1017, 468),
    ];
  }

  const image = (src) =>
    new Promise((resolve, reject) => {
      const picture = new Image();
      picture.onload = () => resolve(picture);
      picture.onerror = reject;
      picture.src = 'assets/' + src + '.webp';
    });
  const pending = new Map();
  function prepare(key) {
    if (!has(key)) return Promise.reject(new Error('Passagem desconhecida.'));
    if (!pending.has(key)) {
      const room = rooms[key];
      const files = Object.entries({ scene: 'refugio/' + room.image, ...room.extras });
      const pictures = Promise.all(files.map(async ([id, path]) => [id, await image(path)]));
      const request = Promise.all([pictures, retratos.prepare(key)])
        .then(([pairs]) => {
          Object.assign(room, Object.fromEntries(pairs));
          frestas.prepare();
          room.people = inhabitants(room);
          room.open = floorMask(room);
          return room;
        })
        .catch((err) => {
          pending.delete(key);
          throw err;
        });
      pending.set(key, request);
    }
    return pending.get(key);
  }

  function markers(g, room, cam, hero) {
    const zoom = Math.max(0.82, Math.min(1.85, cam.w / innerWidth));
    g.save();
    g.font = '600 16px Fonte, sans-serif';
    g.textAlign = 'center';
    for (const door of room.doors) {
      let [cx, cy, dir] = door.label;
      const label = names[door.to];
      const half = g.measureText(label).width / 2 + 17;
      const pad = zoom * (half + 8);
      let x = Math.max(pad, Math.min(room.width - pad, cx * room.scale));
      let y = cy * room.scale;
      door.tag = null;
      if (x < cam.x - pad || x > cam.x + cam.w + pad || y < cam.y - 25 || y > cam.y + cam.h + 35) continue;
      // Quando só aparece uma parte da saída, mantém a legenda inteira na área de toque.
      x = Math.max(cam.x + pad, Math.min(cam.x + cam.w - pad, x));
      y = Math.max(cam.y + 30 * zoom, Math.min(cam.y + cam.h - 30 * zoom, y));
      if (dir === 'N') {
        const left = ((x - half * zoom - cam.x) * innerWidth) / cam.w;
        const right = ((cam.x + cam.w - x - half * zoom) * innerWidth) / cam.w;
        const top = left < (innerWidth < 900 ? 272 : 370) ? 174 : right < 212 ? 121 : 0;
        y = Math.max(y, cam.y + (Math.min(top, innerHeight * 0.36) * cam.h) / innerHeight);
      }
      if (room.room === 'ala' && dir === 'S' && innerWidth < innerHeight) {
        // Em pé, a saída pode ficar sob o controle de movimento.
        const gap = (155 * cam.h) / innerHeight;
        if (x - pad < cam.x + (135 * cam.w) / innerWidth && y > cam.y + cam.h - gap)
          y = cam.y + cam.h - gap;
      }
      // Ao sair da escada, deixe o personagem visível sob a indicação de retorno.
      if (room.room === 'banho' && y > hero.y - 118 * room.actorScale && y < hero.y + 23 &&
          Math.abs(hero.x - x) < pad + 23) {
        const shift = pad + 34;
        if (hero.x + shift + pad < cam.x + cam.w) {
          dir = 'O';
          x = hero.x + shift;
        } else if (hero.x - shift - pad > cam.x) {
          dir = 'E';
          x = hero.x - shift;
        } else {
          y = hero.y + 36 * zoom;
        }
      }
      door.tag = [x - half * zoom, y - 22 * zoom, x + half * zoom, y + 22 * zoom];
      g.save();
      g.translate(x, y);
      g.scale(zoom, zoom);
      const fill = g.createLinearGradient(-half, 0, half, 0);
      fill.addColorStop(0, '#17151300');
      fill.addColorStop(0.14, '#171513e3');
      fill.addColorStop(0.86, '#171513e3');
      fill.addColorStop(1, '#17151300');
      g.fillStyle = fill;
      g.fillRect(-half, -14, half * 2, 29);
      g.fillStyle = '#f7eedb';
      g.shadowColor = '#0f0e0c';
      g.shadowBlur = 3;
      g.fillText(label, 0, 5);
      // Pequeno entalhe voltado para a saída, inclusive nas duas portas de lado.
      g.translate(
        dir === 'O' ? -half + 4 : dir === 'E' ? half - 4 : 0,
        dir === 'N' ? -17 : dir === 'S' ? 17 : 0,
      );
      g.rotate(({ N: 0, S: 2, E: 1, O: -1 }[dir] * Math.PI) / 2);
      g.beginPath();
      g.moveTo(0, -5);
      g.lineTo(6, 2);
      g.lineTo(0, 0);
      g.lineTo(-6, 2);
      g.closePath();
      g.fill();
      g.restore();
    }
    g.restore();
  }

  function cover(g, room, hero) {
    const s = room.scale,
      x = hero.x / s,
      y = hero.y / s;
    for (const mask of room.front) {
      if (x < mask.left - 27 || x > mask.right + 27 || y < mask.top || y > mask.bottom) continue;
      g.save();
      g.scale(s, s);
      g.clip(mask.path);
      // Uma silhueta suave permite acompanhar o jogador atrás das pedras altas.
      g.globalAlpha = room.room === 'banho' ? 0.55 : mask.bottom - mask.top > 135 ? 0.84 : 1;
      g.drawImage(room.scene, 0, 0, width, height);
      g.restore();
    }
  }
  const position = ([x, y, d], s) => ({ x: x * s, y: y * s, d });
  for (const [key, room] of Object.entries(rooms)) {
    const s = room.scale;
    room.room = key;
    room.title = names[key];
    room.width = Math.round(s * width);
    room.height = Math.round(s * height);
    room.spawn = position(room.spawn, s);
    room.front = room.front.map((points) => {
      const xs = points.filter((_, i) => i % 2 === 0),
        ys = points.filter((_, i) => i % 2);
      return {
        path: polygon(points),
        left: Math.min(...xs),
        right: Math.max(...xs),
        top: Math.min(...ys),
        bottom: Math.max(...ys),
      };
    });
    room.doors = room.places.filter((o) => o.to);
    for (const o of room.places) {
      o.x *= s;
      o.y *= s;
      o.radius = o.to ? 78 : 62;
      o.lift = o.to ? 0 : Math.max(26, Math.min(150, o.y - s * o.box[1] - 13));
      if (room.room === 'banho' && !o.to) {
        o.hintX = ((o.box[0] + o.box[2]) * s) / 2;
        o.hintY = ({ bica: 318, lavar: 360, varal: 185, 'pilar-banho': 488, toalhas: 362 })[o.id] * s;
        if (o.id === 'bica' || o.id === 'lavar') o.rinse = true;
      }
      if (o.person || o.id === 'sol-partido' || o.id === 'poste') {
        o.hintX = ((o.box[0] + o.box[2]) * s) / 2;
        o.hintY = o.id === 'sol-partido' ? 99 * s : o.box[1] * s - 6;
      }
    }
    room.walkable = (x, y) => {
      const a = Math.floor(x / s),
        b = Math.floor(y / s);
      return a >= 0 && b >= 0 && a < width && b < height && room.open[b * width + a] === 1;
    };
    room.hit = (o, x, y) => {
      if (o.tag && x >= o.tag[0] && y >= o.tag[1] && x <= o.tag[2] && y <= o.tag[3]) return true;
      const [l, t, r, b] = o.box;
      return (x >= l * s && x <= r * s && y >= t * s && y <= b * s) || Math.hypot(x - o.x, y - o.y) < 26;
    };
    room.draw = (g, cam, t, knockTime) => {
      g.fillStyle = '#11100e';
      g.fillRect(cam.x - 3, cam.y - 3, cam.w + 6, cam.h + 6);
      g.imageSmoothingEnabled = true;
      g.drawImage(room.scene, 0, 0, room.width, room.height);
      if (room.room === 'comum') ala.entrance(g, room, t);
      if (room.room === 'ala') ala.details(g, room, t);
      if (room.room === 'banho') banho.water(g, room, t, cam);
      if (room.room === 'dormitorio') banho.stairs(g, room);
      if (room.room === 'dormitorio' && room.repaired && !room.changing)
        batidas.draw(g, room.scale, knockTime);
      frestas.stone(g, room, t, cam);
      return room.people;
    };
    room.weather = (g, cam, t, hero, showDoors) => {
      cover(g, room, hero);
      frestas.air(g, room, t, cam);
      if (showDoors) markers(g, room, cam, hero);
    };
  }
  function arrival(room, origin) {
    const door = room.doors.find((o) => o.to === origin);
    return door ? position(door.landing, room.scale) : room.spawn;
  }

  // Uma partida do mapa antigo pode estar numa sala removida ou sobre uma coluna.
  // A ficha, a audiência e o que o exilado já descobriu permanecem intactos.
  function relocate(state) {
    const from = state.area;
    const key =
      { atrio: 'comum', refeitorio: 'comum', arquivo: 'trono', aposentos: 'dormitorio' }[from] ?? from;
    if (has(key)) Object.assign(state, { area: key, ...rooms[key].spawn });
  }
  function examine(o, state, say, save, showArt) {
    const remember = (id) => {
      if (!state.examined.includes(id)) state.examined.push(id);
      save();
    };
    if (['dalia', 'maca', 'leitos'].includes(o.id))
      return ala.examine(o, state, say, remember, showArt);
    if (o.id === 'varal') return banho.line(state, say, remember);
    if (o.id === 'poste') return batidas.post(state, say, remember);
    if (!o.person) {
      const lines = o.words.map((text) => ['Exilado', text]);
      if (o.id === 'pilar-banho' && state.examined.includes('barquinho'))
        lines.push(['Exilado', 'A mesma cauda torta do peixe no barquinho da Lira.']);
      if (o.id === 'varanda-oeste' && state.examined.includes('tali.0'))
        lines.push(
          ['Exilado', 'Uma segunda tigela. Depois, bem baixinho… “Tá me ouvindo?”'],
          ['Exilado', 'Tô, Tali. Pode parar de quebrar a louça.'],
        );
      if (o.id === 'ordem' && state.note)
        lines.push([
          'Exilado',
          'A letra desse livro… preciso comparar com a anotação na margem da minha carta.',
        ]);
      return say(lines, () => remember(o.id));
    }
    function task() {
      const option = batidas.request(o.id, state);
      if (!option) return [];
      const { id, label, lines } = option;
      return [{ id, label, run: () => say([['Exilado', label], ...lines], () => remember(id)) }];
    }
    const choices = () => [
      ...task(),
      ...o.topics.map(([label, ...lines], i) => {
        const id = o.id + '.' + i;
        if (id === 'brina.2' && state.examined.includes('poste.corda')) {
          lines = [
            'Outra corda, agora pras redes. Fiz com três fios, igual à que te dei.',
            'Essa vai ter que aguentar a Sena, a Tali e o prato de sopa das duas.',
          ];
        }
        return {
          id,
          label,
          read: state.examined.includes(id),
          run: () =>
            say(
              [['Exilado', label], ...lines.map((l) => (typeof l === 'string' ? [o.person, l] : l))],
              null,
              choices,
              () => remember(id),
            ),
        };
      }),
      {
        id: 'leave',
        label: 'Até mais.',
        run: () => say([[o.person, o.id === 'princesa' ? 'Queira voltar.' : 'Até mais.']]),
      },
    ];
    const knows = (topic) => state.examined.includes(topic);
    let greeting = o.greeting;
    if (o.id === 'ione' && knows('entalhe'))
      greeting = 'Vi você contando os riscos no pilar. Encontrou o mais baixo?';
    if (o.id === 'brina' && metZelia(state))
      greeting =
        'Pelo grito, já conheceu a Zélia. Se ela perguntar, falta só um nó pra acabar a corda. Entre nós dois… faltam uns trinta.';
    if (o.id === 'zelia' && knows('zelia.oculos'))
      greeting = 'Você de novo! Pode ficar de óculos, eu já me vesti.';
    if (o.id === 'zelia' && knows('zelia.cortina'))
      greeting = 'Olha só. A cortina continua de pé. Você leva jeito.';
    say([[o.person, batidas.greeting(o.id, state) || greeting]], null, choices);
  }

  const metZelia = (state) =>
    state.examined.includes('zelia.cortina') || state.examined.includes('zelia.oculos');

  // Até o último diálogo a cena pode ser retomada se o navegador for fechado.
  // Rever o encontro pelo diário preserva tanto a escolha original quanto a posição.
  function meetZelia(state, hero, say, save, replay = false) {
    if (!replay && metZelia(state)) return;
    const room = rooms.dormitorio;
    const before = hero.d;
    const startled = 'zelia-susto',
      towel = 'zelia-toalha',
      shy = 'exilado-oculos';
    room.changing = true;
    const toward = hero.x < 433 * room.scale ? 2 : 6;
    const turnAway = () => {
      hero.d = (toward + 4) % 8;
    };
    const turnBack = () => {
      hero.d = toward;
    };
    turnBack();
    const finish = (choice) => {
      room.changing = false;
      const answer =
        choice === 'oculos'
          ? 'Pode pôr os óculos de volta. E eu aqui achando que você ficava mais bonito sem eles…'
          : 'Pronto. A cortina ficou até mais reta que antes. Obrigada.';
      say(
        [
          ['Zélia', answer],
          ['Exilado', 'Já posso olhar?'],
          [
            'Zélia',
            'Pode. Eu levei a manhã inteira escolhendo esse vestido. Seria uma pena se você nem reparasse.',
            null,
            turnBack,
          ],
          ['Zélia', 'Sou Zélia. Ah, e a cama livre fica lá no fundo, perto das raízes.'],
        ],
        () => {
          if (replay) hero.d = before;
          else state.examined.push('zelia.' + choice);
          save();
        },
      );
    };
    function help(choice, lines) {
      say(lines, () => finish(choice));
    }
    say(
      [
        ['Zélia', 'Ei! Vira de costas! Eu tô me trocando!', startled],
        ['Exilado', 'Desculpa! Disseram que tinha uma cama livre…', shy, turnAway],
        ['Zélia', 'Tem. E tinha uma cortina também. Você tá pisando nela.', startled],
        ['Exilado', 'Eu achei que fosse um tapete.', shy],
        [
          'Zélia',
          'Me ajuda a levantar? Eu tô com o vestido numa mão. A outra não pode largar a toalha.',
          towel,
        ],
      ],
      null,
      [
        {
          id: 'cortina',
          label: 'Seguro a cortina pra você.',
          run: () =>
            help('cortina', [
              ['Exilado', 'Pronto. Pode se trocar.', shy],
              [
                'Zélia',
                'Um pouquinho mais alto… Isso. Agora eu só vejo a pontinha vermelha da sua orelha.',
                towel,
              ],
              ['Exilado', 'As duas estão assim.', shy],
            ]),
        },
        {
          id: 'oculos',
          label: 'Quer que eu tire os óculos também?',
          run: () =>
            help('oculos', [
              ['Exilado', 'Quer que eu tire os óculos também?', shy],
              ['Zélia', 'Quero. Por curiosidade minha. O pano já cobre tudo.', towel],
              ['Exilado', 'Ainda bem que um de nós tá se divertindo.', shy],
            ]),
        },
      ],
    );
  }
  return { rooms, prepare, arrival, examine, has, relocate, meetZelia, metZelia };
})();
