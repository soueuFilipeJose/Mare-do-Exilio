// O refúgio tem duas galerias e quatro alas. Pontos, obstáculos e luzes
// usam a grade de referência de cada cenário, antes de aplicar a escala.
const refugio = (() => {
  const names = {
    trono: 'Salão do Sol',
    atrio: 'Galeria',
    arquivo: 'Arquivo',
    aposentos: 'Aposentos',
    refeitorio: 'Refeitório',
    dormitorio: 'Dormitório',
    vila: 'Vila do Vale',
  };
  const door = (to, x, y, box, back = false) => ({
    id: 'ir-' + to,
    to,
    x,
    y,
    box,
    back,
    action: to === 'vila' ? 'Sair para a vila' : 'Ir para ' + names[to],
  });
  const south = (to) => door(to, 543, 650, [415, 565, 671, 723], true);
  const prop = (id, x, y, box, action, ...words) => ({ id, x, y, box, action, words });
  const talk = (id, x, y, box, person, greeting, topics) => ({
    id,
    x,
    y,
    box,
    person,
    greeting,
    topics,
    action: 'Falar com ' + (['lira', 'sena', 'tali'].includes(id) ? person : 'a ' + person.toLowerCase()),
  });
  const rooms = {
    trono: {
      hint: 'Explore o refúgio',
      note: 'O arquivo fica à esquerda do trono e os aposentos à direita. As escadas junto às cascatas sobem às varandas. A passadeira verde leva à galeria, ao sul.',
      size: [1200, 800],
      scale: 2.18,
      spawn: [600, 238, 4],
      fires: [
        [516, 102, 0.47],
        [684, 102, 0.47],
        [373, 176, 0.61],
        [827, 176, 0.61],
        [290, 346, 0.62],
        [910, 346, 0.62],
        [290, 528, 0.62],
        [910, 528, 0.62],
      ],
      rays: [126, 378, 732, 943],
      // As varandas só se comunicam com o piso inferior pelas escadas.
      paths: [
        [145, 291, 1055, 730],
        [309, 165, 891, 323],
        [380, 137, 460, 178],
        [740, 137, 820, 178],
        [538, 149, 662, 182],
        [557, 710, 643, 777],
        [84, 132, 279, 175],
        [921, 132, 1116, 175],
        [222, 169, 254, 224],
        [212, 214, 248, 259],
        [204, 249, 240, 302],
        [946, 169, 978, 224],
        [952, 214, 988, 259],
        [960, 249, 996, 302],
      ],
      blocks: [
        [331, 291, 416, 331],
        [784, 291, 869, 331],
        [239, 457, 342, 505],
        [858, 457, 961, 505],
        [239, 646, 342, 696],
        [858, 646, 961, 696],
        [431, 298, 505, 318],
        [695, 298, 769, 318],
        [353, 452, 437, 477],
        [763, 452, 847, 477],
        [353, 579, 437, 605],
        [763, 579, 847, 605],
      ],
      places: [
        door('arquivo', 416, 148, [373, 62, 459, 161]),
        door('aposentos', 784, 148, [741, 62, 827, 161]),
        door('atrio', 600, 762, [543, 731, 657, 799], true),
        talk(
          'princesa',
          600,
          160,
          [578, 70, 639, 149],
          'Princesa',
          'Ainda aqui? Por um instante achei que tivesse aceitado as sete ofertas.',
          [
            [
              'Como encontro o dormitório?',
              'Saia pelo sul. Na galeria, procure o tecido verde.',
              'Se disserem que fica no meu quarto, agradeça a gentileza e siga andando.',
            ],
            [
              'O que faço se ouvir o canto?',
              'Olhe para quem está com você e segure a mão dela. Peça que aperte a sua de volta.',
              'Uma voz é fácil de imitar. Um aperto de mão, nem tanto.',
            ],
            [
              'Também posso sair?',
              'A porta da vila fica aberta. Você pode voltar quando quiser.',
              'Quanto ao portão da mata… por enquanto, nem eu passo por ele.',
            ],
          ],
        ),
        talk(
          'lira',
          558,
          163,
          [533, 94, 577, 154],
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
              'Deixei na cômoda, entre as duas camas. Se olhar por baixo, vai ver um peixe entalhado.',
              'Minha irmã fez um igual na porta do arquivo quando era pequena.',
            ],
            [
              'E a vigia da praia?',
              'O nome dela é Ina. A gente aprendeu a dar nós juntas.',
              'Eu ainda separo a primeira manga do verão pra ela. É uma bobagem, eu sei.',
            ],
          ],
        ),
        prop(
          'disco',
          600,
          421,
          [550, 351, 650, 414],
          'Examinar o sol',
          'A ponta que indica o sul perdeu o dourado. A pedra ali é lisa como um seixo de rio.',
          'Daqui, dá pra seguir o rastro de pés descalços até a galeria.',
        ),
        prop(
          'varanda-oeste',
          142,
          157,
          [80, 162, 201, 203],
          'Subir à varanda oeste',
          'Lá embaixo, a água some por uma fenda junto ao último pilar.',
          'Encosto a orelha na pedra. Ouço duas mulheres rindo e, bem perto, o barulho de uma tigela caindo.',
        ),
        prop(
          'varanda-leste',
          1058,
          157,
          [999, 162, 1120, 203],
          'Subir à varanda leste',
          'Entre as folhas, dá pra ver a guarita do portão. Uma das guardas protege os olhos do sol com a mão.',
          'Um clarão na mata. Ela levanta dois dedos e espera. Nada.',
        ),
        prop(
          'banco',
          390,
          493,
          [356, 437, 425, 476],
          'Olhar sob o banco',
          'Tem uma corda frouxa amarrada aos pés do banco.',
          'Puxo um pouco e vejo o que tem embaixo. Uma rede enrolada, pronta pra virar uma maca.',
        ),
        prop(
          'entalhe',
          910,
          711,
          [871, 558, 949, 693],
          'Examinar o pilar',
          'Entre as penas da serpente, alguém riscou os nomes de três pessoas. O último quase sumiu sob o musgo.',
        ),
      ],
    },
    atrio: {
      hint: 'Siga os símbolos das portas',
      note: 'O milho indica o refeitório. O tecido verde marca o dormitório. Pelo sol, volto ao trono. As portas do sul dão na escadaria da vila.',
      spawn: [835, 680, 4],
      fires: [
        [215, 193, 0.78],
        [575, 193, 0.78],
        [1094, 193, 0.78],
        [1457, 193, 0.78],
      ],
      rays: [300, 1190],
      ground: [206, 298, 1468, 819],
      blocks: [],
      places: [
        door('refeitorio', 374, 294, [227, 89, 504, 339]),
        door('trono', 836, 295, [648, 52, 1026, 354]),
        door('dormitorio', 1294, 297, [1154, 84, 1456, 350]),
        door('vila', 836, 866, [691, 752, 986, 940], true),
        prop(
          'sino',
          255,
          406,
          [49, 195, 237, 477],
          'Ler a inscrição',
          '“Ao primeiro toque, recolham a água. Ao segundo, conduzam quem não pode andar.”',
          '“Ao terceiro, fechem as portas. Contem todas de novo.”',
        ),
        prop(
          'nomes',
          1413,
          669,
          [1380, 535, 1665, 798],
          'Examinar o túmulo',
          'Um túmulo de rainha. Entre as oferendas tem um pente de osso e uma tigela de barro cheia de sal.',
        ),
      ],
    },
    refeitorio: {
      hint: 'Conheça Sena e Tali',
      note: 'Aqui se come no chão. Em cada roda, uma folha grande no meio da esteira e um lugar guardado pra quem ainda está de vigia.',
      size: [1536, 1024],
      scale: 0.78,
      spawn: [768, 741, 4],
      fires: [
        [102, 164],
        [1434, 164],
      ],
      rays: [341, 1170],
      paths: [
        [105, 302, 1431, 817],
        [462, 271, 1074, 320],
        [672, 804, 864, 960],
      ],
      blocks: [
        [200, 384, 434, 509],
        [1102, 384, 1336, 509],
        [200, 635, 434, 762],
        [1102, 635, 1336, 762],
        [185, 582, 276, 637],
        [373, 582, 457, 637],
      ],
      places: [
        door('atrio', 768, 918, [650, 842, 886, 1016], true),
        talk(
          'sena',
          151,
          635,
          [183, 510, 275, 634],
          'Sena',
          'Puxa uma esteira, se quiser. Só cuidado com a borda. Acabei de trançar essa.',
          [
            [
              'Foi você que fez todas?',
              'As primeiras, sim. Agora cada uma faz a sua. A gente leva a esteira pra onde for dormir se os sinos tocarem.',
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
          490,
          633,
          [369, 510, 457, 633],
          'Tali',
          'Você veio sozinho? Pelo barulho na galeria, achei que iam vir umas sete com você.',
          [
            [
              'Como você sabe disso?',
              'Todo mundo aqui sabe. A pedra leva o som até as varandas.',
              'Quer descobrir se é verdade? Sobe na da esquerda. Vou derrubar uma tigela.',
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
          473,
          733,
          [206, 647, 439, 772],
          'Olhar as mangas',
          'Uma das mangas tem dois círculos e um risquinho entre eles, desenhados na casca.',
          'Passo o dedo na ponte dos óculos. Até aqui, Lia?',
        ),
        prop(
          'lugares',
          1061,
          549,
          [1090, 396, 1336, 543],
          'Examinar a esteira',
          'Tem uma rodela de palha nova entre duas já gastas. Ainda cheira a capim.',
          'Alguém puxou as outras pro lado pra abrir espaço.',
        ),
        prop(
          'folha',
          1060,
          715,
          [1092, 619, 1350, 776],
          'Levantar a folha',
          'Um pedaço de pão de milho embrulhado numa folha úmida. Cubro de novo.',
        ),
      ],
    },
    dormitorio: {
      hint: 'Dormitório coletivo',
      note: 'Dormem por turnos. Cada família guarda as próprias mantas. A cama perto do tear está livre.',
      spawn: [543, 493, 4],
      fires: [
        [76, 138],
        [237, 136],
        [853, 136],
        [1012, 137],
        [213, 313],
        [869, 310],
        [233, 480],
        [851, 482],
      ],
      rays: [201, 830],
      ground: [273, 259, 814, 561],
      blocks: [[473, 206, 610, 275]],
      places: [
        south('atrio'),
        prop(
          'tear',
          542,
          303,
          [330, 73, 664, 272],
          'Examinar o tear',
          'O fio é do mesmo verde da minha camisa. Um pedaço de linho ainda preso ao tear tem as minhas medidas.',
        ),
        prop(
          'pouso',
          297,
          310,
          [71, 109, 291, 344],
          'Ver a cama livre',
          'Um travesseiro, uma toalha limpa e… outro travesseiro.',
          'Até que são bem macios.',
        ),
        prop(
          'lista',
          780,
          453,
          [793, 257, 1023, 558],
          'Ler a escala de vigia',
          'Sete nomes espremidos na mesma linha. Só um foi escrito a tinta. Os outros, a carvão.',
        ),
      ],
    },
    arquivo: {
      hint: 'Consulte os registros',
      note: 'A conselheira guarda as cartas da costa e os registros das vigias. A feiticeira observa as correntes.',
      spawn: [546, 494, 4],
      fires: [
        [367, 218, 0.84],
        [719, 218, 0.84],
      ],
      rays: [220, 784],
      ground: [346, 306, 849, 590],
      blocks: [[865, 310, 1070, 600]],
      places: [
        south('trono'),
        prop(
          'relevo',
          538,
          317,
          [384, 26, 680, 284],
          'Estudar o relevo',
          'Uma linha acompanha o rio até o sul. Ela some debaixo do morro e reaparece no vale.',
          'Foi esse caminho que eu fiz caindo pela gruta.',
        ),
        prop(
          'ordem',
          359,
          493,
          [45, 312, 333, 555],
          'Abrir o livro das vigias',
          'A última anotação de Ina diz que encontrou cinzas quentes na praia. A data é de três anos atrás.',
          'Quem mais foi deixado naquela enseada?',
        ),
        prop(
          'armas',
          827,
          494,
          [854, 288, 1028, 549],
          'Examinar as lanças',
          'Faltam três lanças no suporte. Uma lasca de madeira tem três riscos com o nome da patrulha do rio.',
        ),
        talk(
          'ancia',
          408,
          405,
          [339, 206, 420, 383],
          'Conselheira',
          'Nunca achei que voltaria a ver um rapaz se debruçar sobre essa mesa.',
          [
            [
              'O seu marido trabalhava aqui?',
              'Ele desenhou aquela costa. Quando uma pedra ficava no caminho, dava a ela o nome de uma das minhas tias.',
              'Era uma família grande.',
            ],
            ['Por que guardam os nomes?', 'Porque dizer “todos” é muito fácil. Tente dizer um por um.'],
          ],
        ),
        talk(
          'maga',
          746,
          409,
          [711, 208, 801, 383],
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
      ],
    },
    aposentos: {
      hint: 'Aposentos das irmãs',
      note: 'A cama com dossel verde é de Lira. Entre as duas camas há um barquinho de madeira.',
      spawn: [544, 508, 4],
      fires: [],
      rays: [271, 819],
      ground: [121, 332, 972, 596],
      blocks: [
        [0, 0, 352, 450],
        [735, 0, 1090, 450],
        [0, 470, 142, 632],
        [942, 470, 1100, 650],
      ],
      places: [
        south('trono'),
        prop(
          'barquinho',
          464,
          354,
          [351, 62, 544, 328],
          'Virar o barquinho',
          'No fundo do casco há um peixe entalhado e duas marcas de unha. A madeira ainda tem cheiro de sal.',
        ),
        prop(
          'espelho',
          620,
          351,
          [549, 49, 737, 327],
          'Olhar no espelho',
          'A haste que a Mira consertou está um pouco torta. Um fio dourado da minha camisa ficou preso na dobradiça.',
        ),
        prop(
          'flores',
          850,
          501,
          [764, 426, 1056, 594],
          'Examinar as flores',
          'Sete hastes recém-cortadas. É melhor eu parar de contar as coisas.',
        ),
        prop(
          'bordado',
          252,
          498,
          [74, 108, 345, 473],
          'Ver o bordado',
          'Uma linha branca desenha duas irmãs e um barquinho. Na outra ponta, o tecido ainda está no bastidor.',
        ),
      ],
    },
  };
  const contains = ([l, t, r, b], x, y) => x >= l && x <= r && y >= t && y <= b;
  const image = (src) =>
    new Promise((ok, fail) => {
      const im = new Image();
      im.onload = () => ok(im);
      im.onerror = fail;
      im.src = 'assets/' + src + '.webp';
    });
  const pending = new Map();
  function prepare(key) {
    if (!pending.has(key)) {
      pending.set(
        key,
        Promise.all([
          image('refugio/' + key),
          key === 'arquivo' ? image('palacio/elenco') : key === 'refeitorio' ? image('refugio/ceia') : null,
        ])
          .then(([scene, cast]) => {
            const room = rooms[key];
            room.scene = scene;
            room.cast = cast;
            return room;
          })
          .catch((e) => {
            pending.delete(key);
            throw e;
          }),
      );
    }
    return pending.get(key);
  }
  function resident(o, index, room) {
    const x = o.x - 12,
      y = o.y - 40;
    return {
      x,
      y,
      paint(g, t) {
        g.save();
        g.translate(x, y);
        g.scale(index === 0 ? 1 : -1, 1);
        g.fillStyle = '#231b1466';
        g.beginPath();
        g.ellipse(0, 0, 21, 5, 0, 0, Math.PI * 2);
        g.fill();
        const top = index ? 501 : 56,
          center = index ? 658 : 239;
        const height = 111 + Math.sin(t * 1.8 + index * 3) * 0.6;
        g.scale(111 / 824, height / 824);
        g.drawImage(room.cast, top, 0, 342, 865, top - center, -854, 342, 865);
        g.restore();
      },
    };
  }
  function diner(room, index, cx) {
    const x = cx * room.scale,
      y = 628 * room.scale;
    return {
      x,
      y,
      paint(g, t) {
        g.save();
        g.translate(x, y);
        g.fillStyle = '#32180470';
        g.beginPath();
        g.ellipse(0, -4, 29, 7, 0, 0, 2 * Math.PI);
        g.fill();
        const h = 83 + 0.7 * Math.sin(t * 1.69 + index * 3);
        g.imageSmoothingEnabled = true;
        g.drawImage(room.cast, index * 192, 0, 192, 256, -31, -h, 62, h);
        g.restore();
      },
    };
  }
  // Leves reflexos em movimento sobre a água que já existe na pintura.
  const falls = [
    [95, 248, 286],
    [86, 367, 407],
    [83, 490, 532],
    [81, 644, 686],
  ];
  function cascades(g, room, cam, t) {
    const s = room.scale;
    g.save();
    g.scale(s, s);
    g.globalCompositeOperation = 'screen';
    for (const [cx, top, end] of falls)
      for (const x of [cx, 1200 - cx]) {
        if (
          x * s < cam.x - 55 ||
          x * s > cam.x + cam.w + 55 ||
          end * s < cam.y - 85 ||
          top * s > cam.y + cam.h
        )
          continue;
        g.strokeStyle = '#c2f9f8';
        for (let j = 0; j < 9; j++) {
          const f = (t * (0.9 + (j % 4) * 0.1) + j * 0.366 + x) % 1;
          g.globalAlpha = 0.45 * Math.sin(f * Math.PI);
          const px = x + j * 1.95 - 8,
            py = top + (end - top - 7) * f;
          g.lineWidth = 0.7;
          g.beginPath();
          g.moveTo(px, py);
          g.lineTo(px, py + 7);
          g.stroke();
        }
        for (let j = 0; j < 3; j++) {
          const f = (t * 0.56 + x * 0.7 + j / 3) % 1;
          g.globalAlpha = 0.36 * (1 - f);
          g.lineWidth = 0.85;
          g.beginPath();
          g.ellipse(x, end + f * 8, 5 + f * 18, 1 + f * 5, 0, 0, Math.PI);
          g.stroke();
        }
      }
    g.restore();
  }
  // A pintura volta à frente do herói só quando ele passa atrás de um pilar
  // ou de um encosto. Mantém uma silhueta discreta para orientar a travessia.
  const columns = [
    [373, 326],
    [827, 326],
    [290, 501],
    [910, 501],
    [290, 691],
    [910, 691],
  ];
  const benches = [
    [467, 314],
    [733, 314],
    [390, 473],
    [810, 473],
    [390, 601],
    [810, 601],
  ];
  function inFront(g, room, hero) {
    const s = room.scale,
      x = hero.x / s,
      y = hero.y / s;
    const cover = (cx, base, points, opacity) => {
      g.save();
      g.scale(s, s);
      g.beginPath();
      for (const [a, b] of points) g.lineTo(cx + a, base + b);
      g.closePath();
      g.clip();
      g.globalAlpha = opacity;
      g.drawImage(room.scene, 0, 0, ...room.size);
      g.restore();
    };
    for (const [cx, base] of columns) {
      if (Math.abs(x - cx) > 60 || y > base || y < base - 146) continue;
      cover(
        cx,
        base,
        [
          [-37, 0],
          [-37, -23],
          [-32, -23],
          [-32, -109],
          [-39, -109],
          [-39, -139],
          [-24, -139],
          [-23, -147],
          [23, -147],
          [24, -139],
          [39, -139],
          [39, -109],
          [32, -109],
          [32, -23],
          [37, -23],
          [37, 0],
        ],
        0.79,
      );
    }
    for (const [cx, base] of benches) {
      if (Math.abs(x - cx) < 49 && y <= base && y > base - 35)
        cover(
          cx,
          base,
          [
            [-26, 0],
            [-26, -30],
            [26, -30],
            [26, 0],
          ],
          1,
        );
    }
  }

  function glow(g, x, y, n) {
    const r = 87 * n,
      f = g.createRadialGradient(x, y, 1, x, y, r);
    f.addColorStop(0, '#ffb43591');
    f.addColorStop(0.45, '#ff911323');
    f.addColorStop(1, '#ff802200');
    g.fillStyle = f;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  function light(g, room, t) {
    g.save();
    g.scale(room.scale, room.scale);
    g.globalCompositeOperation = 'screen';
    for (const [x, y, d = 0.55] of room.fires) {
      const p = t * 9 + x,
        n = d * (0.89 + 0.14 * Math.sin(p) + 0.07 * Math.cos(p * 1.74));
      glow(g, x, y, n);
      g.fillStyle = '#ffc068cc';
      for (let j = 0; j < 4; j++) {
        const f = (t * 0.68 + j * 0.29) % 1;
        g.globalAlpha = 1 - f;
        g.fillRect(x + Math.sin(p * 0.52 + j) * 10 * d, y - 62 * f * d, 2.3 * d, 4 * d);
      }
      g.globalAlpha = 1;
    }
    for (const a of room.rays) {
      for (let j = 0; j < 25; j++) {
        const y = (j * 139 + 800 - ((t * 9) % 540)) % 540;
        g.fillStyle = '#fff9c1';
        g.globalAlpha = (0.32 + 0.31 * Math.sin(j * 3 + t)) * Math.sin((y * Math.PI) / 540);
        g.fillRect(a + y * 0.49 + Math.sin(j * 9 + t * 0.41) * 57, y, 2, 2);
      }
    }
    g.restore();
  }
  function markers(g, room, cam) {
    const zoom = Math.max(0.88, Math.min(1.6, cam.w / innerWidth));
    g.save();
    g.font = '600 16px "Source Sans 3",sans-serif';
    g.textAlign = 'center';
    for (const o of room.places.filter((p) => p.to)) {
      const label = names[o.to],
        x = o.x,
        y = o.y - (o.back ? 19 : 59);
      if (x < cam.x - 60 || x > cam.x + cam.w + 60) continue;
      g.save();
      g.translate(x, y);
      g.scale(zoom, zoom);
      const w = g.measureText(label).width / 2 + 17;
      g.fillStyle = '#1b1712df';
      g.strokeStyle = '#eed18aa3';
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(-w, 0);
      g.lineTo(-w + 8, -14);
      g.lineTo(w - 8, -14);
      g.lineTo(w, 0);
      g.lineTo(w - 8, 14);
      g.lineTo(-w + 8, 14);
      g.closePath();
      g.fill();
      g.stroke();
      g.fillStyle = '#fff1bf';
      g.fillText(label, 0, 5);
      g.restore();
    }
    g.restore();
  }
  for (const [key, room] of Object.entries(rooms)) {
    const large = key === 'atrio';
    const scale = room.scale ?? 0.8;
    room.scale = scale;
    const [w, h] = room.size ?? (large ? [1672, 941] : [1086, 724]);
    room.room = key;
    room.title = names[key];
    room.width = Math.round(scale * w);
    room.height = Math.round(scale * h);
    const [x, y, d] = room.spawn;
    room.spawn = { x: x * scale, y: y * scale, d };
    for (const o of room.places) {
      o.x *= scale;
      o.y *= scale;
      o.radius = o.to ? 74 : 66;
      o.lift = o.to ? 0 : Math.max(25, o.y - scale * o.box[1] - 15);
    }
    const people =
      key === 'refeitorio'
        ? [diner(room, 0, 230), diner(room, 1, 416)]
        : key === 'arquivo'
          ? room.places.filter((p) => p.person).map((o, i) => resident(o, i, room))
          : [];
    room.walkable = (x, y) => {
      if (people.some((p) => ((x - p.x) / 24) ** 2 + ((y - p.y + 6) / 17) ** 2 < 1)) return false;
      x /= scale;
      y /= scale;
      if (room.paths)
        return (
          room.paths.some((box) => contains(box, x, y)) && !room.blocks.some((box) => contains(box, x, y))
        );
      const passage = room.places.some(
        (o) =>
          o.to &&
          Math.abs(x - o.x / scale) < (o.back ? 78 : 47) &&
          Math.abs(y - o.y / scale) < (o.back ? 100 : 52),
      );
      if (y > (large ? 893 : 671)) return false;
      return passage || (contains(room.ground, x, y) && !room.blocks.some((box) => contains(box, x, y)));
    };
    room.hit = (o, x, y) => contains(o.box, x / scale, y / scale) || Math.hypot(x - o.x, y - o.y) < 30;
    room.draw = (g, cam, t) => {
      g.fillStyle = '#0e0e0d';
      g.fillRect(cam.x - 3, cam.y - 3, cam.w + 6, cam.h + 6);
      g.imageSmoothingEnabled = true;
      g.drawImage(room.scene, 0, 0, room.width, room.height);
      if (key === 'trono') cascades(g, room, cam, t);
      light(g, room, t);
      markers(g, room, cam);
      return people;
    };
    room.weather = key === 'trono' ? (g, cam, t, hero) => inFront(g, room, hero) : () => {};
  }
  // Spawn no lado interno da porta pela qual o jogador acabou de entrar.
  function arrival(room, origin) {
    const portal = room.places.find((o) => o.to === origin);
    if (!portal) return room.spawn;
    return { x: portal.x, y: portal.y + (portal.back ? -96 : 91), d: portal.back ? 4 : 0 };
  }
  function examine(o, state, say, save) {
    const remember = (id) => {
      if (!state.examined.includes(id)) state.examined.push(id);
      save();
    };
    if (!o.person) {
      const lines = o.words.map((text) => ['Exilado', text]);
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
    const choices = () => [
      ...o.topics.map(([label, ...lines], i) => {
        const id = o.id + '.' + i;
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
    say([[o.person, o.greeting]], null, choices);
  }
  return { rooms, prepare, arrival, examine, has: (key) => Object.hasOwn(rooms, key) };
})();
