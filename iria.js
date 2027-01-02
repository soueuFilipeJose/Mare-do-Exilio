// Segunda parte da audiência. As marcações abaixo são locais, em segundos.
// As lembranças acompanham o relato de quem estava lá. A câmera volta ao salão nas respostas.
const iria = (() => {
  const start = 78,
    length = 166;
  const memories = {
    ilha: 'Da enseada do sul, o rio sobe entre quedas d’água até o vale escondido de Iriá.',
    porto:
      'No antigo porto, o pai das irmãs remenda uma rede. A seus pés há um barquinho de vela vermelha.',
    sevara: 'De olhos fechados, Sévara canta entre os rochedos iluminados pela lua.',
    travessia: 'Uma menina segura a túnica do pai. Outros elfos caminham para dentro do mar.',
    barco: 'Nas mãos de Lira, o mesmo barquinho, com a vela desbotada e o mastro remendado.',
    brasa: 'Ao lado das brasas da praia, lenha seca, uma pena e pegadas que levam à mata.',
    olhares: 'A princesa se inclina e sustenta o olhar. Lira esconde o riso com a mão.',
    vigilia: 'A guarda aperta a lança. Além das estacas, a trilha está vazia.',
  };
  // Corte, arte, largura mínima, aproximação inicial e final, ponto de interesse.
  // Os valores de x e y estão no plano das ilustrações de 1672 por 941.
  const shots = [
    [0, 'resposta', 938],
    [9.8, 'audiencia', 1170],
    [14.98, 'ilha', 1260, 1, 1.24, 925, 401],
    [19.6, 'porto', 1150, 1.07, 1.01, 780, 437],
    [28.45, 'lira', 1060],
    [35.1, 'resposta', 938],
    [41.6, 'sevara', 1010, 1.02, 1.16, 613, 300],
    [51.1, 'travessia', 1210, 1, 1.16, 1038, 489],
    [59.35, 'travessia', 960, 1.54, 1.7, 934, 456],
    [65.2, 'aviso', 849],
    [71.65, 'barco', 990, 1.114, 1.008, 847, 490],
    [81.65, 'lira', 1060],
    [87.2, 'audiencia', 1170],
    [95.55, 'brasa', 1250, 1.105, 1.015, 620, 720],
    [104.35, 'resposta', 938],
    [109.35, 'audiencia', 1170],
    [115.3, 'lira', 1060],
    [118.55, 'resposta', 938],
    [123.35, 'vigilia', 1180, 1.01, 1.15, 900, 449],
    [128.6, 'audiencia', 1170],
    [140.9, 'lira', 1060],
    [148, 'audiencia', 1170],
    [155.2, 'lira', 1060],
    [160.44, 'olhares', 1090, 1.009, 1.091, 848, 356],
  ].map(([time, stage, width, from, to, x, y]) => ({ time, stage, width, from, to, x, y }));
  const plan = (t) => {
    for (let i = shots.length - 1; i >= 0; i--) if (t >= shots[i].time) return shots[i];
  };

  function lines(s, history) {
    // A carta e o que Mira ouviu mudam a pergunta no fim da primeira parte.
    const reply =
      s.note && !history
        ? 'Apaguei as brasas antes de entrar na mata. Mas já tinha ouvido a voz dela.'
        : 'Meu nome, não. Ela me chamou de “meu menino”.';
    return [
      [0.1, 4.61, 'exile', reply],
      [4.92, 9.51, 'exile', 'Era a voz da minha mãe. Ela ficou no cais quando o navio partiu.'],
      [
        10.24,
        14.92,
        'princess',
        'Eu conheço esse canto. Nossa ilha se chama Iriá.',
        [
          [2.24, 'eu koIEsu Esi katu'],
          [0.43, '--'],
          [2, 'nOsa Iia si xama iriA:'],
        ],
      ],
      [15.19, 19.53, 'princess', 'Do mar, ninguém vê o vale. Até o canal nos recifes some na maré alta.'],
      [
        20,
        24.59,
        'princess',
        'Meu pai guiava os barcos pelo canal. Dizia que conhecia cada pedra pelo nome.',
      ],
      [24.93, 28.36, 'exile', 'Então havia homens aqui? As moças que me acharam…'],
      [
        28.76,
        32.15,
        'sister',
        'Nunca tinham visto um. Eu também não.',
        [
          [1.65, 'nUka tia vIs tu'],
          [0.28, '--'],
          [1.15, 'eu tabE nau:'],
        ],
      ],
      [32.58, 34.87, 'exile', 'O que aconteceu com eles?'],
      [
        35.35,
        41.4,
        'princess',
        'Há vinte e três anos, minha mãe expulsou Sévara de Iriá. Ela tentou tomar o trono.',
        [
          [1.3, 'a vI ti tres Anus'],
          [2.46, 'mia mAe espusOu sEva ra diriA'],
          [0.37, '--'],
          [1.61, 'Ela tetOu tomA u trOnu'],
        ],
      ],
      [41.95, 45.95, 'princess', 'Naquela mesma noite, ela começou a cantar do outro lado dos recifes.'],
      [46.29, 51, 'princess', 'Nós ouvíamos música. Cada homem ouvia alguém que amava pedindo socorro.'],
      [51.55, 55.61, 'princess', 'Meu pai largou a rede e entrou no mar. Fui atrás dele.'],
      [55.98, 59.2, 'princess', 'Ele gritava que a filha estava se afogando.'],
      [60.14, 64.46, 'princess', 'Eu tava ali, segurando a camisa dele. Tinha cinco anos.'],
      [
        65.48,
        71.33,
        'elder',
        'Todos os homens de Iriá entraram no mar. Meu marido foi o último. Nenhum deles voltou.',
        [
          [2.25, 'tOduz omis di iriA etrAru nu mAr'],
          [0.37, '--'],
          [1.49, 'meu marIdu foi u Ultimu'],
          [1.66, 'neiU deli votOu'],
        ],
      ],
      [72, 76.3, 'sister', 'O mar devolveu esse barquinho. Minha irmã guardou pra mim.'],
      [76.79, 81.53, 'sister', 'Nasci sete meses depois. Fui a última criança a nascer em Iriá.'],
      [
        81.94,
        86.92,
        'sister',
        'Às vezes eu pergunto como era a voz dele. Cada uma me responde uma coisa.',
        [
          [1.32, 'as vEzi eu pergUtu'],
          [1.33, 'kOmu era a vOz deli'],
          [0.33, '--'],
          [1.8, 'kAd uma mi respOdi uma kOiza'],
        ],
      ],
      [87.58, 90.32, 'exile', 'Era isso que a Sévara queria?'],
      [
        90.55,
        95.37,
        'princess',
        'Ela queria Iriá. Sem os homens, bastava esperar que a última de nós morresse.',
        [
          [1.38, 'Ela kerIa iriA'],
          [0.3, '--'],
          [0.78, 'sez Omis'],
          [2.28, 'bastAva sperA ki a Ultima di nOs morEse'],
        ],
      ],
      [
        95.92,
        100.21,
        'princess',
        'Por isso a vigia apagava os fogos na praia. É pela chama que Sévara nos encontra.',
      ],
      [100.48, 104.21, 'exile', 'Mas alguém deixou mais lenha junto do meu fogo. E a pena da vigia.'],
      [
        104.64,
        109.07,
        'princess',
        'Quando ouviu a voz da sua mãe, você estava de frente pro mar?',
        [
          [1.96, 'kuAd ouviu a vOz da sua mAe'],
          [0.27, '--'],
          [1.83, 'vose stAva di frEti pru mAr'],
        ],
      ],
      [
        109.65,
        114.99,
        'exile',
        history
          ? 'Estava. Mas a voz veio de trás de mim. Da mata. Eu ouvi de novo lá na gruta.'
          : 'Estava. Mas a voz veio de trás de mim. Lá de dentro da mata.',
      ],
      [
        115.52,
        118.37,
        'sister',
        'A patrulha ainda tá lá fora.',
        [
          [1.37, 'a patrUia aIda'],
          [1, 'ta lA fOra'],
        ],
      ],
      [
        118.83,
        123.18,
        'princess',
        'Guarda. Se alguém pedir pra entrar, exija o sinal da patrulha.',
        [
          [0.68, 'guArda'],
          [0.42, '--'],
          [1.42, 'si aGei pedIr pra etrA'],
          [0.18, '-'],
          [1.54, 'ezIja u sinAu da patrUia'],
        ],
      ],
      [123.81, 126.83, 'princess', 'Mesmo que ouça a minha voz.'],
      [
        128.98,
        133.65,
        'princess',
        'E você… pode ficar. Quando o sino toca, a vila inteira se abriga aqui.',
        [
          [0.67, 'i vosE'],
          [0.3, '--'],
          [0.68, 'pOdi fikA'],
          [0.31, '--'],
          [1.04, 'kuAdu u sinu tOka'],
          [1.6, 'a vIla etEira si abrIga aki'],
        ],
      ],
      [134.04, 137.17, 'exile', 'Então essas ruínas são o refúgio de vocês?'],
      [
        137.51,
        140.65,
        'princess',
        'Nosso. Você também chegou a tempo.',
        [
          [0.72, 'nOsu'],
          [0.42, '--'],
          [1.85, 'vosE tabEi xegOu a tEpu'],
        ],
      ],
      [
        141.08,
        144.94,
        'princess',
        'Minha cama fica atrás do pano, se precisar de mim…',
        [
          [1.82, 'mia kAma fika atrAs du pAnu'],
          [0.36, '--'],
          [1.66, 'si presizA di mim'],
        ],
      ],
      [
        145.39,
        147.73,
        'princess',
        'Só avise antes de abrir.',
        [
          [0.84, 'sO avIzi'],
          [1.25, 'Ates di abrI'],
        ],
      ],
      [
        148.24,
        152.65,
        'princess',
        'Mandei alguém te mostrar o dormitório. Acho que houve um pequeno engano.',
        [
          [2.16, 'madEi agei ti mostrA u dormitOriu'],
          [0.26, '--'],
          [1.86, 'Axu ki Ouvi u pekEnu egAnu'],
        ],
      ],
      [152.88, 154.83, 'exile', 'Que tipo de engano?'],
      [
        155.42,
        157.88,
        'sister',
        'Sete se ofereceram.',
        [
          [0.8, 'sEti'],
          [1.28, 'si oferesEru'],
        ],
      ],
      [158.19, 160.28, 'exile', 'É tão difícil assim de achar?'],
      [160.76, 163.98, 'sister', 'No salão, pega o corredor da direita.'],
    ].map(([a, b, ...line]) => [a + start, b + start, ...line]);
  }

  const { sin, cos, PI, max } = Math;
  function sparkle(g, t, x, y, w, h, n) {
    g.save();
    g.globalCompositeOperation = 'screen';
    g.fillStyle = '#cdf7ff';
    for (let j = 0; j < n; j++) {
      const p = t * (2.1 + (j % 9) * 0.16) + j * 43.16;
      const a = max(0, sin(p)) ** 4;
      if (a < 0.035) continue;
      const r = (j * 0.61803) % 1;
      g.globalAlpha = 0.58 * a;
      g.fillRect(
        x + w * ((j * 0.42339) % 1) + 7 * cos(p * 0.5),
        y + h * r + sin(p) * 4,
        (3 + 14 * r) * a,
        1.2 + r,
      );
    }
    g.restore();
  }
  function spray(g, t, x, y, w, wind) {
    g.save();
    g.fillStyle = '#dceefe';
    for (let n = 0; n < 86; n++) {
      const a = (n * 0.681 + t * (0.48 + 0.14 * (n % 5))) % 1,
        size = 1.3 + (n % 3);
      const d = 1 - (2 * a - 1) ** 2;
      g.globalAlpha = d * 0.5;
      const sx = x + w * ((n * 0.386) % 1) + wind * a,
        sy = y - (n % 7) * 13 - d * (16 + (n % 9) * 10);
      g.beginPath();
      g.ellipse(sx, sy, size * 0.78, size * 0.45, -0.63, 0, 2 * PI);
      g.fill();
    }
    g.restore();
  }
  function mist(g, t, x, y, w, glow) {
    g.save();
    g.translate(x, y);
    g.scale(1, 0.25);
    g.globalCompositeOperation = 'screen';
    for (let i = 0; i < 6; i++) {
      const p = t * 0.34 + i * 0.97;
      glow(g, (i * w) / 6 + sin(p) * 93, cos(p * 2.1) * 115, 190 + 55 * sin(p), '#bee3ff32');
    }
    g.restore();
  }
  function birds(g, t) {
    g.save();
    for (let j = 0; j < 5; j++) {
      const x = 430 + 92 * t - j * 40,
        y = 354 - 19 * t + 43 * sin(0.53 * t) + j * j * 3;
      const r = 1.15 - j * 0.1,
        p = sin(8 * t + j * 2.1),
        beat = sin(0.97 * t + j) < 0.3 ? p : 0;
      g.save();
      g.translate(x, y);
      g.scale(r, r);
      g.rotate(-0.24 + 0.14 * sin(t * 0.73 + j));
      g.beginPath();
      g.moveTo(-12, 0);
      g.quadraticCurveTo(-7, -2, 2, -2);
      g.lineTo(8, 0);
      g.lineTo(-3, 2);
      g.closePath();
      g.fillStyle = '#fff8df';
      g.fill();
      for (const s of [-1, 1]) {
        g.beginPath();
        g.moveTo(2, 0);
        const joint = 5 * beat + s * 5,
          tip = 12 * beat + s * 9;
        g.quadraticCurveTo(-2, joint, -16, tip);
        g.quadraticCurveTo(-8, joint, -5, 1);
        g.fillStyle = s > 0 ? '#d7dcce' : '#fff6cd';
        g.fill();
      }
      g.restore();
    }
    g.restore();
  }
  // Leves mudanças de luz nas mãos e nos objetos acompanham a passagem das nuvens.
  // As ondas, a espuma, a névoa e as aves se movem em velocidades independentes.
  function draw(g, art, shot, t, fx) {
    const { glow, fire, air, light, leaf, step } = fx;
    const { stage, time, from, to, x, y } = shot;
    const age = t - time,
      next = shots[shots.indexOf(shot) + 1];
    const p = step(age, -1, (next?.time ?? length) - time + 1);
    const z = from + (to - from) * p;
    g.save();
    g.translate(836, 470.5);
    g.scale(z, z);
    g.translate(-836 + (836 - x) * (1 - 1 / z), -470.5 + (470.5 - y) * (1 - 1 / z));
    g.drawImage(art[stage], 0, 0, 1672, 941);
    switch (stage) {
      case 'ilha':
        glow(g, 125, 72, 273 + 22 * cos(t * 0.66), '#ffe09d5b');
        sparkle(g, t, 16, 605, 157, 236, 82);
        sparkle(g, t, 680, 705, 290, 138, 67);
        mist(g, t, 525, 299, 520, glow);
        birds(g, age);
        for (const [x, y, h] of [
          [704, 270, 38],
          [805, 322, 41],
          [1040, 391, 68],
          [963, 417, 42],
        ]) {
          g.fillStyle = '#eefcff55';
          for (let i = 0; i < 9; i++)
            g.fillRect(x + (i % 5) - 2 + sin(i * 83) * 4, y + h * ((i * 0.353 + t * 1.42) % 1), 0.98, 6);
          glow(g, x, y + h, 32 + 3 * cos(t * 5), '#dfffff42');
        }
        break;
      case 'porto':
        sparkle(g, t, 6, 340, 280, 78, 106);
        glow(g, 107, 248, 273 + 21 * sin(t * 1.2), '#ffca743d');
        air(g, t, 8, 46);
        break;
      case 'sevara':
        fire(g, t, 82, 361, 0.56);
        mist(g, t, 1150, 267, 650, glow);
        spray(g, t, 40, 656, 303, -153);
        spray(g, t, 1452, 765, 430, 141);
        glow(g, 1251, 91, 269 + 14 * sin(t * 1.73), '#cdefff31');
        break;
      case 'travessia':
        glow(g, 174, 386, 153 + sin(t * 6) * 18, '#ffaf3e5f');
        mist(g, t, 1121, 353, 546, glow);
        sparkle(g, t, 1197, 413, 543, 202, 170);
        sparkle(g, t, 109, 700, 270, 240, 67);
        sparkle(g, t, 667, 845, 767, 84, 90);
        spray(g, t, 361, 849, 273, -57);
        spray(g, t, 1174, 910, 611, 87);
        break;
      case 'barco':
        light(g, t, 1331, 1, 0.87);
        glow(g, 208, 179, 114 + 15 * sin(11 * t), '#fb952347');
        glow(g, 780, 183, 140 + 18 * sin(t * 9.2), '#ffa32842');
        air(g, t, 2, 62);
        break;
      case 'brasa':
        glow(g, 317, 628, 147 + 19 * sin(8 * t), '#ff431865');
        sparkle(g, t, 8, 360, 367, 83, 66);
        for (let n = 0; n < 15; n++) {
          const p = (t * (0.43 + (n % 5) * 0.05) + n * 0.37) % 1;
          g.fillStyle = 'rgba(255,157,40,' + sin(p * PI) + ')';
          g.fillRect(203 + n * 17 + 47 * p + 9 * cos(12 * p + n), 653 - 183 * p, 2.6, 4.1);
        }
        break;
      case 'olhares':
        light(g, t, 1431, 0, 1.14);
        air(g, t, 3, 45);
        fire(g, t, 40, 369, 0.96);
        fire(g, t, 1622, 370, 0.87);
        glow(g, 982, 467, 34 + 6 * sin(t * 3), '#ffefb94a');
        break;
      case 'vigilia':
        g.save();
        const mask = new Path2D();
        for (const [x, w] of [
          [885, 50],
          [988, 87],
          [1114, 76],
          [1231, 86],
          [1377, 79],
        ])
          mask.rect(x, 245, w, 331);
        g.clip(mask);
        light(g, t, 1167, 57, 0.87);
        for (let n = 0; n < 9; n++)
          leaf(g, t + n * 2, 887 + n * 68, (t * 82 + 136 * n) % 610, 0.28 + 0.14 * sin(n));
        g.restore();
        air(g, t, 4, 36);
        break;
    }
    g.restore();
  }
  return { start, length, memories, plan, lines, draw };
})();
