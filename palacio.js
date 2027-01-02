// Audiência em primeira pessoa. A duração inclui os silêncios da entrada e a última nota.
// Os planos têm 1672 × 941. O elenco usa suas próprias coordenadas, inclusive as pálpebras.
const palacio = (() => {
  const { sin, cos, PI, min, max, abs, floor } = Math;
  const W = 1672,
    H = 941,
    C = W / 2,
    duration = iria.start + iria.length;
  const clamp = (x) => min(1, max(0, x));
  const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
  const step = (t, a, b) => smooth((t - a) / (b - a));
  const between = (t, a, b, c, d) => step(t, a, b) * (1 - step(t, c, d));
  const $ = (id) => document.getElementById(id);
  const directory = 'assets/palacio/';
  const files = [
    'entrada',
    'convite',
    'portas',
    'sala',
    'elenco',
    'audiencia',
    'resposta',
    'lira',
    'pena',
    'conselheira',
    'expressoes',
    ...Object.keys(iria.memories),
  ];
  const turns = {
    arq: 'Arqueira',
    spear: 'Guarda',
    elder: 'Conselheira',
    mage: 'Feiticeira',
    sister: 'Elfa de verde',
    princess: 'Princesa',
    exile: 'Exilado',
  };
  function script(lead, s) {
    const proper = s.player?.name;
    const known = conversas.identity(
      s,
      vila.places.find((n) => n.id === lead),
    );
    const watch = lead === 'arqueira' ? 'arq' : 'spear';
    const seats = { ...turns, [watch]: known, exile: proper || turns.exile };
    const first =
      watch === 'arq'
        ? 'A princesa pediu que eu te levasse até ela. Cuidado com o último degrau.'
        : 'O homem da gruta. A princesa quer te ouvir. Venha comigo.';
    const history = conversas.saw(s, 'cura', 'special');
    // Cada grupo tem um peso de duração e uma sequência de poses para a fala.
    // A guia só marca os gestos visíveis, com espaços entre as palavras.
    // A maiúscula marca a tônica, ":" sustenta o som e "-" faz a pausa.
    const escort =
      watch === 'arq'
        ? [
            [1.25, 'a priEza pediu'],
            [1.23, 'ie levA seEla'],
            [0.26, '--'],
            [1.48, 'kuIda doUti mdegrAu'],
          ]
        : [
            [1.2, 'uOme da grUta'],
            [0.3, '--'],
            [1.55, 'a priEza kE tiovI'],
            [0.25, '--'],
            [0.94, 'vEia komIgu'],
          ];
    const name = proper
      ? [
          [0.12, '-'],
          [0.64, namePoses(proper)],
        ]
      : [];
    const greeting = [
      [1.58, 'pOdi baixA ras mAu:s'],
      ...name,
      [0.4, '--'],
      [1.74, 'a lIa me kotOu da kEda'],
      [0.34, '--'],
      [1.04, 'aida dOi:'],
    ];
    const question =
      s.note && !history
        ? [
            [1.66, 'si ovIse aGei katAr'],
            [0.32, '--'],
            [2.62, 'kei madOu vosE pra kA sabIa dEla'],
            [0.32, '--'],
            [1.36, 'vosE apagOu fOgu'],
          ]
        : [
            [1.1, 'tEti si lebrAr'],
            [0.36, '--'],
            [1.99, 'kuaO ela parOu di katAr'],
            [0.61, '---'],
            [2.16, 'xegOu a xamAr vosE pelu nOmi'],
          ];
    // A pausa curta entre as duas palavras e o olhar depois de "anos" são intencionais.
    const elderReply = [
      [0.62, 'tre:is'],
      [0.22, 'sA'],
      [0.32, 'Aa'],
      [0.34, 'nou'],
      [0.32, 's-'],
    ];
    const lines = [
      [0.55, 4.97, watch, first, escort],
      [6.13, 8.54, 'exile', 'Essas pedras… são túmulos?'],
      [
        8.81,
        13.52,
        watch,
        'Aqui repousam as antigas rainhas. Daqui em diante, fale baixo.',
        [
          [2.19, 'akI repOuza as atIga raIas'],
          [0.39, '--'],
          [1.1, 'dakI e diAte'],
          [0.91, 'fAle bAixu'],
        ],
      ],
      [
        21.55,
        25.76,
        'elder',
        'Pare sobre o sol de pedra, forasteiro. Mãos à vista.',
        [
          [1.47, 'pAre sobre o sOl'],
          [1.22, 'di pEdra foraTeiru'],
          [0.4, '--'],
          [0.99, 'mAuza vIta'],
        ],
      ],
      [
        26.07,
        28.72,
        'mage',
        'Alteza… o fio vermelho.',
        [
          [0.85, 'atE:za'],
          [0.47, '--'],
          [1.24, 'u fIu vermElu'],
        ],
      ],
      [
        29.47,
        34.84,
        'princess',
        (proper ? 'Pode baixar as mãos, ' + proper + '. ' : 'Pode baixar as mãos. ') +
          'A Lia me contou da queda. Ainda dói?',
        greeting,
      ],
      [35.06, 38.05, 'exile', 'Só quando eu rio. Por enquanto, tudo bem.'],
      [
        38.35,
        42.03,
        'princess',
        'Vou tentar manter a seriedade. Posso ver a pena?',
        [
          [2.01, 'vOu tetAr mate a seri dAde'],
          [0.27, '--'],
          [1.22, 'pOsu ve a pEna'],
        ],
      ],
      [42.91, 47.09, 'exile', 'Achei na praia. Havia pegadas ao lado dela, indo pra mata.'],
      [
        47.45,
        51.99,
        'sister',
        'Três voltas e a ponta por dentro… Irmã, fui eu que dei esse nó.',
        [
          [1.91, 'trez vOta ea pOta por detru'],
          [0.46, '--'],
          [0.51, 'irmA:'],
          [1.4, 'fuI eu ki dei Ese nO'],
        ],
      ],
      [
        52.27,
        54.49,
        'princess',
        'Pra quem, Lira?',
        [
          [0.85, 'pra kei:'],
          [0.24, '--'],
          [0.81, 'lI:ra'],
        ],
      ],
      [
        54.89,
        58.76,
        'sister',
        'Pra vigia da praia do sul. No dia em que ela sumiu.',
        [
          [1.79, 'pra vigIa da prAia du sU:'],
          [0.36, '--'],
          [1.65, 'no dIa ki ela sumIu'],
        ],
      ],
      [59.02, 60.98, 'exile', 'Há quanto tempo?'],
      [61.56, 63.57, 'elder', 'Três anos.', elderReply],
      [
        64.05,
        68.57,
        'exile',
        history
          ? 'O canto da praia… A Mira disse que eu repetia a melodia, mesmo apagado.'
          : s.note
            ? 'Ouvi uma mulher cantar. Minha ordem de exílio dizia pra apagar o fogo se…'
            : 'Mas as pegadas eram frescas. Eu até ouvi uma mulher cantando.',
      ],
      [
        69.16,
        75.62,
        'princess',
        s.note && !history
          ? 'Se ouvisse alguém cantar? Quem mandou você pra cá sabia dela. Você apagou o fogo?'
          : 'Tente se lembrar. Quando ela parou de cantar… chegou a chamar você pelo nome?',
        question,
      ],
      ...iria.lines(s, history),
    ];
    return lines.map(([start, end, id, text, groups]) => ({
      id,
      start,
      end,
      text,
      name: id === 'sister' && start > 52 ? 'Lira' : seats[id],
      keys: speechKeys(groups, end - start),
    }));
  }

  function buffer(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c.getContext('2d');
  }
  function soft(img, blur = 5) {
    const p = buffer(384, 216);
    p.filter = 'blur(' + blur + 'px)';
    p.drawImage(img, -10, -6, 404, 228);
    return p.canvas;
  }
  // A vista exterior é montada com a mesma pedra e madeira da vila.
  function behindGuard(images, archer) {
    const p = buffer(850, 478);
    p.fillStyle = '#273a25';
    p.fillRect(0, 0, 850, 478);
    if (archer) p.drawImage(images.morro, -550, -640, 1950, 1297);
    else {
      p.drawImage(images.gameleira, -110, -212, 1030, 842);
      p.drawImage(images.estacas, -188, 68, 602, 529);
      p.drawImage(images.estacas, 472, 54, 625, 555);
      p.drawImage(images.portao, 61, -13, 734, 556);
    }
    return soft(p.canvas, 2.1);
  }
  const actorParts = [
    {
      left: 56,
      width: 342,
      x: 239,
      foot: 854,
      eyes: [
        [249, 112, 16, 0.04],
        [277, 115, 12, 0.2],
      ],
      cel: 6,
      skin: '#e89a6f',
    },
    {
      left: 501,
      width: 344,
      x: 658,
      foot: 854,
      eyes: [
        [617, 117, 16, -0.2],
        [648, 107, 20, -0.32],
      ],
      cel: 7,
      skin: '#f5b381',
    },
    {
      left: 937,
      width: 301,
      x: 1088,
      foot: 850,
      eyes: [[1110, 125, 15, 0]],
      cel: 8,
      skin: '#e7985b',
    },
    {
      left: 1380,
      width: 320,
      x: 1535,
      foot: 850,
      eyes: [[1568, 126, 16, 0]],
      cel: 9,
      skin: '#e5955d',
    },
  ];
  const invite = [{ cel: 0 }, { cel: 1 }];
  const women = [
    { cel: 2 },
    {
      eyes: [
        [357, 395, 25, 0.44],
        [396, 406, 17, 0.32],
      ],
      skin: '#f1a574',
    },
    { cel: 5 },
    {
      eyes: [
        [105, 651, 46, 0.38],
        [170, 678, 38, 0.26],
      ],
      skin: '#ed976c',
    },
    { cel: 3 },
    { cel: 4 },
  ];
  const councillor = { cel: 10 };
  const pulse = (t, marks) => {
    for (const at of marks)
      if (t >= at && t < at + 0.245) return between(t, at, at + 0.072, at + 0.111, at + 0.245);
    return 0;
  };
  // O primeiro valor seleciona a abertura da mandíbula (0–8), o segundo
  // o arredondamento (0–3). A forma dos lábios é própria de cada plano.
  const poses = {
    '-': [0, 0],
    m: [0, 0],
    p: [0, 0],
    b: [0, 0],
    f: [1.1, 0],
    v: [1.4, 0],
    s: [1.6, 0],
    z: [1.7, 0],
    x: [2, 1],
    a: [5.2, 0],
    A: [7.1, 0],
    e: [3.3, 0],
    E: [4.9, 0],
    i: [2.5, 0],
    I: [3.8, 0],
    o: [4.1, 2],
    O: [5.85, 2],
    u: [2.8, 2.6],
    U: [3.5, 3],
    r: [2.4, 0],
  };
  function namePoses(name) {
    return (
      name
        .normalize('NFD')
        .toLowerCase()
        .replace(/[^aeioumbpfv]/g, '')
        .slice(0, 7) || 'eia'
    );
  }
  function speechKeys(groups, duration) {
    if (!groups) return [];
    const keys = [[0, 0, 0]];
    const unit = (duration - 0.26) / groups.reduce((n, [weight]) => n + weight, 0);
    let offset = 0.085;
    // As vogais tônicas duram mais que o contato breve das consoantes.
    const length = (c) => (/[AEIOU]/.test(c) ? 1.4 : /[aeiou:-]/.test(c) ? 1.1 : 0.83);
    for (const [weight, notes] of groups) {
      const letters = notes.replace(/ /g, '');
      const unitTime = (unit * weight) / [...letters].reduce((n, c) => n + length(c), 0);
      for (const letter of letters) {
        const hold = unitTime * length(letter);
        const pose = letter === ':' ? keys[keys.length - 1].slice(1) : poses[letter] || [2, 0];
        keys.push([offset + hold * 0.5, ...pose]);
        offset += hold;
      }
    }
    keys.push([duration - 0.045, 0, 0]);
    // A mandíbula acompanha as vogais vizinhas. Os lábios começam a arredondar
    // antes do som e mantêm o fechamento completo para M, P e B.
    return keys.map(([at, h, r], n) => {
      if (!h) return [at, 0, 0];
      const prev = keys[n - 1],
        next = keys[n + 1];
      const k = Math.min(0.18, 0.03 / (next[0] - prev[0]));
      return [at, h + k * (prev[1] + next[1] - 2 * h), 0.66 * r + 0.22 * next[2] + 0.12 * prev[2]];
    });
  }
  function articulation(line, id, t) {
    if (line?.id !== id) return [0, 0];
    const age = t - line.start;
    const keys = line.keys;
    for (let n = 1; n < keys.length; n++) {
      const [end, h, r] = keys[n];
      if (age > end) continue;
      const [start, h0, r0] = keys[n - 1];
      const progress = (age - start) / (end - start);
      const u = 0.52 * smooth(progress) + 0.48 * progress;
      return [h0 + (h - h0) * u, r0 + (r - r0) * u];
    }
    return [0, 0];
  }
  function shape(g, d, color) {
    g.fillStyle = color;
    g.fill(new Path2D(d));
  }
  function oval(g, x, y, w, h, color) {
    g.fillStyle = color;
    g.beginPath();
    g.ellipse(x, y, w, h, 0, 0, PI * 2);
    g.fill();
  }
  // O cílio desce sobre a íris e dobra junto ao canto externo. Os olhos têm
  // tempos ligeiramente diferentes. A boca volta ao repouso nas pausas.
  function blink(g, eye, amount, base, right) {
    if (amount <= 0.015) return;
    const [x, y, w, a] = eye;
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.scale(((right ? -1 : 1) * w) / 42, w / 42);
    const low = -14 + 25 * amount;
    const tone = g.createLinearGradient(0, -12, 0, 9);
    tone.addColorStop(0, '#a24c31');
    tone.addColorStop(0.4, base);
    tone.addColorStop(1, base);
    shape(g, 'M-27 -11 Q-7 -16 14 -9 L22 -1 L21 5 Q-1 ' + (low + 2) + ' -27 -2Z', tone);
    shape(
      g,
      'M-29 -7 Q-24 -5 -19 ' +
        0.26 * low +
        ' Q0 ' +
        (low * 1.28 - 6) +
        ' 21 3 Q1 ' +
        (low * 1.25 + 1) +
        ' -18 ' +
        (0.34 * low + 2) +
        ' Q-24 0 -29 -7',
      '#35151a',
    );
    g.restore();
  }
  // O atlas contém os lábios pintados, a sombra do queixo e as transições
  // de cada desenho. As coordenadas acompanham a cabeça no plano original.
  const patches = [
    [467, 294],
    [1291, 294],
    [799, 187],
    [480, 517],
    [1010, 290],
    [807, 257],
    [241, 132],
    [617, 127],
    [1100, 141],
    [1561, 141],
    [666, 411],
  ];
  function speak(g, atlas, i, aperture, roundness) {
    const [x, y] = patches[i];
    const [w, h, row, col] =
      i === 10 ? [192, 156, 904, 0] : i >= 6 ? [40, 34, 768, i - 6] : [86, 64, floor(i / 2) * 256, i % 2];
    const stepX = floor(aperture);
    const stepY = Math.round(roundness);
    const sx = (col * 9 + stepX) * w;
    const sy = row + stepY * h;
    g.drawImage(atlas, sx + 1, sy + 1, w - 2, h - 2, x + 1, y + 1, w - 2, h - 2);
    // Intercalar apenas quadros contíguos preserva o contorno e a sombra do lábio.
    const partial = aperture - stepX;
    if (partial > 0.01) {
      g.save();
      g.globalAlpha *= partial;
      g.drawImage(atlas, sx + w + 1, sy + 1, w - 2, h - 2, x + 1, y + 1, w - 2, h - 2);
      g.restore();
    }
  }
  function face(g, atlas, person, t, marks, line, id) {
    const closure = pulse(t, marks);
    const i = person.cel;
    if (closure) {
      if (i < 6 || i === 10) eyelids(g, atlas, i, closure);
      else
        person.eyes.forEach((eye, n) =>
          blink(g, eye, n ? pulse(t - 0.007, marks) : closure, person.skin, n),
        );
    }
    if (i === undefined) return;
    let [height, round] = articulation(line, id, t);
    // Lira prende o fôlego ao reconhecer o nó.
    if (i === 3) height = max(height * 0.86, 5.5 * (1 - step(t, 47.24, 47.55)));
    if (i === 5) height = max(height, 2 * (1 - step(t, 64.12, 64.82)));
    if (height > 0.06 || i === 3 || i === 5) speak(g, atlas, i, height, round);
  }
  // Sob a pálpebra, a íris permanece parada. A última pose é a piscada fechada.
  function eyelids(g, atlas, i, closure) {
    const frame = Math.round(5 * closure) - 1;
    if (frame < 0) return;
    if (i === 10) {
      g.drawImage(atlas, 332 * frame + 1, 1833, 330, 126, 617, 257, 330, 126);
      return;
    }
    const [x, y] = [
      [510, 255],
      [1332, 256],
      [840, 172],
      [530, 457],
      [1035, 241],
      [843, 212],
    ][i];
    const n = 5 * i + frame;
    g.drawImage(atlas, (n % 8) * 200 + 1, 1529 + floor(n / 8) * 76, 198, 74, x - 99, y - 37, 198, 74);
  }
  function glow(g, x, y, r, color) {
    const m = g.createRadialGradient(x, y, 0, x, y, r);
    m.addColorStop(0, color);
    m.addColorStop(1, color.slice(0, 7) + '00');
    g.fillStyle = m;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  function fire(g, t, x, y, size) {
    g.save();
    g.translate(x, y);
    g.scale(size, size);
    g.globalCompositeOperation = 'screen';
    const b = t * 11 + x,
      light = 0.52 + 0.17 * sin(b) + 0.11 * sin(1.47 * b);
    g.globalAlpha = light;
    glow(g, 0, -26, 157 + 20 * sin(b * 0.43), '#ff8f2f99');
    for (let n = 0; n < 5; n++) {
      g.save();
      g.translate(9 * (n - 2), 0);
      const h = (1 - 0.21 * abs(n - 2)) * (0.85 + 0.28 * sin(b + 2.2 * n) + 0.13 * sin(2.6 * b + n));
      g.scale(0.9, h);
      g.rotate(0.18 * sin(b * 0.8 + n));
      shape(
        g,
        'M-11 0Q-16 -21 1 -40Q9 -48 2 -77C34 -44 2 -37 12 -23Q19 -11 9 0Z',
        n % 2 ? '#ff9224af' : '#ffd660cb',
      );
      g.restore();
    }
    for (let i = 0; i < 9; i++) {
      const age = (t * (0.53 + (i % 6) * 0.08) + i * 0.347) % 1;
      g.globalAlpha = (1 - age) ** 0.65;
      g.fillStyle = '#ffd478';
      g.fillRect(sin(i + age * 9) * (13 + age * 22), -22 - age * 156, 2.5, 2 + 3 * abs(cos(i)));
    }
    g.restore();
  }
  function air(g, t, seed = 0, count = 68) {
    g.save();
    g.globalCompositeOperation = 'screen';
    for (let n = 0; n < count; n++) {
      const phase = n * 7.86 + seed + t * 0.57;
      const x = (1987 * n + seed * 73 + 50 + 18 * sin(phase) + t * (2 + (n % 7))) % W;
      const y = (n * 163 + 8912 - t * (4 + (n % 7))) % H;
      const s = 0.84 + (n % 5) * 0.48;
      g.globalAlpha = (0.4 + 0.36 * sin(phase + n)) * (0.38 + (0.55 * (n % 3)) / 2);
      g.fillStyle = '#ffdda0';
      g.fillRect(x, y, s, s);
    }
    g.restore();
  }
  function leaf(g, t, x, y, r) {
    g.save();
    g.translate(x + 52 * sin(t * 1.42), y + 8 * sin(t * 2.98));
    g.rotate(0.7 * sin(t * 2.15) + 0.42);
    g.scale(r, r * cos(2.4 * t));
    shape(g, 'M-15 2Q-4 -12 16 -1Q8 12 -15 2', '#909342');
    shape(g, 'M-15 2Q-4 -12 16 -1Q0 -2 -15 2', '#c8bb55');
    g.restore();
  }
  function light(g, t, x, y, scale) {
    g.save();
    g.translate(x, y);
    g.scale(scale, scale);
    g.transform(1, 0, -0.54, 1, 0, 0);
    g.globalCompositeOperation = 'screen';
    for (let k = 0; k < 4; k++) {
      const s = k * 68 + 8 * sin(t * 0.51 + k),
        w = 34 + 29 * cos(k * 1.65);
      const grad = g.createLinearGradient(s - w, 0, s + w, 0);
      grad.addColorStop(0, '#ffecb500');
      grad.addColorStop(0.55, '#ffecb525');
      grad.addColorStop(1, '#ffecb500');
      g.globalAlpha = 0.66 + 0.32 * sin(k + t * 1.4);
      g.fillStyle = grad;
      g.fillRect(s - w, 0, w * 2, 1060);
    }
    g.restore();
  }
  function foreground(g, images, i, x, y, height, t, current, voice) {
    const img = images.elenco;
    const a = actorParts[i],
      s = height / 824;
    g.save();
    if (i < 2) {
      oval(g, x - 8, y - 6, height * 0.238, height * 0.027, '#25160e44');
      oval(g, x, y - 4, height * 0.157, height * 0.016, '#28120863');
      g.save();
      g.translate(x, y);
      g.transform(s, 0, -0.05 * s, -0.28 * s, -a.x * s, -a.foot * (-0.28 * s));
      g.globalAlpha = 0.105;
      g.drawImage(img, a.left, 0, a.width, 865, a.left, 0, a.width, 865);
      g.restore();
    }
    g.translate(x, y);
    g.scale(s, s);
    const talking = current?.id === voice;
    const rise = talking
      ? between(t, current.start, current.start + 0.5, current.end - 0.4, current.end)
      : 0;
    g.translate(-a.x, -a.foot);
    // Os pés e a ponteira do bastão não saem do chão.
    g.drawImage(img, a.left, 348, a.width, 516, a.left, 348, a.width, 516);
    g.translate(a.x, 353);
    g.rotate(0.006 * sin(1.7 * t + i) + 0.016 * rise);
    g.translate(-a.x, -353 - 0.95 * sin(2 * t + i) - 1.25 * rise);
    g.drawImage(img, a.left, 0, a.width, 357, a.left, 0, a.width, 357);
    face(
      g,
      images.expressoes,
      a,
      t,
      i === 0
        ? [18.4, 22.75, 26.72, 60.8, 62.5]
        : i === 1
          ? [17.45, 21, 25.25, 27.99, 60, 63]
          : [6.9, 9.4, 12.03],
      current,
      voice,
    );
    g.restore();
  }
  function invitation(g, images, t, current, archer) {
    const img = images.convite;
    const n = archer ? 1 : 0,
      a = invite[n],
      z = 1.092 + 0.096 * step(t, 0, 5);
    g.save();
    g.translate(C + sin(t * 1.4) * 3, 23 + 3 * sin(t * 2.5));
    g.scale(z, z);
    g.rotate(0.009 * sin(t * 1.63));
    g.translate(-(archer ? 1323 : 492), 0);
    g.drawImage(img, 887 * n, 0, 887, 887, 887 * n, 0, 887, 887);
    face(g, images.expressoes, a, t, [1.51, 4.24], current, archer ? 'arq' : 'spear');
    g.restore();
    light(g, t, 1230, 0, 0.96);
    air(g, t, 8, 43);
  }
  function gallery(g, img, t, current, archer, half) {
    const u = t - 5.08,
      k = step(u, 0, 8.78),
      walking = sin((u * PI) / 0.62);
    g.save();
    g.translate(C + 3 * walking, 484 + 2.1 * cos((2 * u * PI) / 0.62));
    const z = 1.018 + 0.68 * k + 0.74 * k * k * k;
    g.scale(z, z);
    g.translate(-C, -488);
    g.drawImage(img.entrada, 0, 0);
    fire(g, t, 427, 504, 1);
    fire(g, t, 1241, 504, 1);
    fire(g, t, 669, 564, 0.43);
    fire(g, t, 1004, 564, 0.43);
    g.save();
    g.scale(-1, 1);
    light(g, t, -430, 0, 0.87);
    g.restore();
    air(g, t, 2);
    g.restore();
    // A guarda tem um passo de vantagem e sai do campo de visão junto à porta.
    const side = step(t, 10.62, 13.75);
    const x = C - half * (0.56 + 0.95 * side) + 8 * sin((u * PI) / 0.62 + 0.9);
    const size = 1265 + 61 * step(t, 8, 11) + 80 * side;
    foreground(
      g,
      img,
      archer ? 3 : 2,
      x,
      145 + size + 7 * sin((u * 2 * PI) / 0.62 + 0.9),
      size,
      t,
      current,
      archer ? 'arq' : 'spear',
    );
    air(g, t, 6, 28);
  }
  function gate(g, img, t) {
    const motion = step(t, 14.47, 18.58),
      gap = motion * 906;
    const shake = between(t, 14.08, 14.72, 18.09, 18.9);
    g.save();
    g.translate(C, 470);
    const scale = 1 + 0.12 * step(t, 13.55, 18.8);
    g.scale(scale, scale);
    g.translate(-C, -470 + shake * (1.16 * sin(55 * t) + 0.81 * sin(23 * t)));
    for (const v of [-1, 1]) {
      const x = v < 0 ? 0 : C;
      g.drawImage(img.portas, x, 0, C, H, x + gap * v, 0, C, H);
      const edge = C + gap * v;
      // A face interna das duas folhas ganha luz à medida que elas entram nos vãos.
      if (gap > 1) {
        const w = min(31, gap * 0.25);
        const m = g.createLinearGradient(edge - v * w, 0, edge + v * 30, 0);
        m.addColorStop(0, '#fff2bc');
        m.addColorStop(0.03, '#926231');
        m.addColorStop(0.36, '#251818');
        m.addColorStop(0.59, '#150c0b');
        m.addColorStop(1, '#1e120a00');
        g.fillStyle = m;
        g.fillRect(edge - v * w, -7, v * (w + 30), H + 14);
      }
    }
    g.globalCompositeOperation = 'screen';
    g.globalAlpha = between(t, 14.41, 14.95, 15.82, 17.75);
    glow(g, C, 418, 413, '#ffdd96ce');
    const gleam = g.createLinearGradient(C - 26 - gap, 0, C + 26 + gap, 0);
    gleam.addColorStop(0, '#ffe4a300');
    gleam.addColorStop(0.5, '#ffecb6');
    gleam.addColorStop(1, '#ffe4a300');
    g.fillStyle = gleam;
    g.fillRect(C - 26 - gap, 0, 52 + gap * 2, H);
    g.restore();
  }
  function hall(g, img, t, current, half) {
    const move = step(t, 17.5, 25.23),
      advance = step(t, 25.4, 30.5);
    const scale = 1 + 0.129 * move + 0.89 * advance;
    const walk = between(t, 18.7, 19.3, 27.7, 29.15);
    const bounce = walk * 2 * sin((2 * PI * (t - 19.16)) / 0.63);
    const center = C;
    g.save();
    g.translate(C, 479 + bounce);
    g.scale(scale, scale);
    g.translate(-center, -(479 + 22 * move + 11 * advance));
    g.drawImage(img.sala, 0, 0);
    const fires = [
      [211, 530, 0.63],
      [288, 540, 0.32],
      [337, 539, 0.21],
      [634, 475, 0.35],
      [1038, 475, 0.35],
      [1334, 539, 0.21],
      [1384, 540, 0.33],
      [1458, 530, 0.65],
    ];
    for (const f of fires) fire(g, t, ...f);
    light(g, t, 945, 0, 0.78);
    air(g, t, 3, 110);
    for (let i = 0; i < 5; i++) {
      const u = (t * 84 + 147 * i) % 748;
      leaf(g, t + i, 556 + 133 * i, u - 55, 0.28 + 0.18 * sin(i + 0.6));
    }
    g.save();
    g.globalCompositeOperation = 'screen';
    g.globalAlpha = 0.44 + 0.15 * sin(t * 1.73);
    glow(g, 923, 199, 346, '#fff0ad69');
    g.restore();
    g.restore();
    // Primeiro plano independente. Quando o observador se aproxima do trono,
    // ele passa por entre a conselheira e a feiticeira.
    const z = 1 + 0.21 * move + 1.86 * advance;
    const flank = min(396, half * 0.613) * z;
    const h = 507 * z;
    const foot = 792 + 73 * move + 370 * advance + bounce * 1.4;
    foreground(g, img, 0, C - flank, foot, h, t, current, 'elder');
    foreground(g, img, 1, C + flank, foot, h * 1.02, t, current, 'mage');
    air(g, t, 7, 26);
    if (t < 18.75) gate(g, img, t);
  }

  // Cels recortados nas articulações. A outra mão segura o calcanhar imóvel.
  const fingers = new Path2D(
    'M231 629 Q232 655 252 665 Q324 698 407 698 Q419 699 433 683 L446 673 L477 668 L489 665 L486 661 L494 660 L488 652 L479 646 L485 643 L461 629 Q455 625 446 630 L428 636 L400 672 Q320 653 274 636 L269 626Z',
  );
  const openHand = new Path2D(
    'M583 497L556 505Q539 490 511 489L471 476L420 452Q387 441 400 468L425 507L404 522L385 534Q346 519 353 544L390 559Q437 591 489 584Q524 579 541 565L585 578Z',
  );
  function moveHand(g, img, mask, x, y, r) {
    g.save();
    g.translate(x, y);
    g.rotate(r);
    g.translate(-x, -y);
    g.clip(mask);
    g.drawImage(img, 0, 0);
    g.restore();
  }
  function nearThrone(g, img, t, current, half) {
    const t0 = t - 29.12,
      speaking = current?.id === 'princess';
    const z = 1.004 + 0.055 * step(t0, 0, 12.5) + 0.042 * step(t0, 23, 30);
    g.save();
    g.translate(C, 440);
    g.scale(z, z);
    g.translate(-C + max(0, 735 - half) * 0.22, -441);
    g.drawImage(img.audiencia, 0, 0);
    fire(g, t, 147, 280, 1.22);
    fire(g, t, 1529, 280, 1.22);
    // Lira para de mover a mão ao reconhecer a amarração.
    const gesture = (1 - step(t, 41.98, 44)) * sin((t - 29) * 2.73) ** 2;
    if (gesture > 0.001) moveHand(g, img.audiencia, fingers, 247, 643, -0.024 * gesture);
    // Respiração da princesa, com as mãos apoiadas no mesmo ponto do trono.
    g.save();
    const breathing = 1.76 * sin(t * 1.94) - 0.53 * cos(t * 3.9);
    const nod = speaking
      ? between(t, current.start, current.start + 0.4, current.end - 0.46, current.end)
      : 0;
    g.translate(842, 418);
    g.rotate(0.005 * sin(t * 1.6) + 0.003 * nod);
    g.translate(-842, -418 + breathing + nod * 0.92);
    g.clip(
      new Path2D(
        'M572 357Q606 333 660 305L711 226L718 107L765 56L938 56L960 186L990 239L1079 340L1068 393L1018 428L958 410L937 463L775 442L729 410L649 429Z',
      ),
    );
    g.drawImage(img.audiencia, 558, 43, 529, 432, 558, 43, 529, 432);
    face(
      g,
      img.expressoes,
      women[0],
      t,
      [
        30.22, 33.76, 37.76, 40.05, 43.83, 48.24, 52.04, 55.02, 59.01, 89.77, 92.37, 165.58, 168.31, 172.42,
        188.36, 191.43, 207.68, 211.02, 215.43, 218.36, 227.21, 230.97,
      ],
      current,
      'princess',
    );
    g.restore();
    face(
      g,
      img.expressoes,
      women[1],
      t,
      [
        31.22, 36.69, 40.23, 46.44, 49.96, 54.45, 58.47, 88.73, 91.35, 167.54, 171.62, 188.84, 192.71,
        208.94, 213.97, 217.42, 228.77, 232.01,
      ],
      current,
      'sister',
    );
    light(g, t, 1218, 0, 0.76);
    glow(g, 852 + 22 * sin(t), 233, 124, '#ffbc7110');
    air(g, t, 5, 62);
    g.restore();
  }
  function testimony(g, img, t, current) {
    // A mão cobre a linha de visão por um instante. O foco volta aos olhos
    // da princesa depois que o exilado baixa a pena.
    const seen = step(t, 41.72, 42.98);
    if (!seen) return;
    g.save();
    g.globalAlpha = 0.985 * step(t, 42, 43.2);
    g.drawImage(img.desfoque, 0, 0, W, H);
    g.fillStyle = '#170d095c';
    g.fillRect(0, 0, W, H);
    g.globalAlpha = 1;
    const rot = 0.14 * (1 - seen) + 0.027 * sin(2.2 * t) - 0.06 * step(t, 47, 48.2);
    const z = 0.966 + 0.14 * step(t, 42.8, 48.3);
    g.translate(953 + 7 * sin(t * 1.42), 570 + 7 * cos(t * 1.79) + 895 * (1 - seen));
    g.rotate(rot);
    g.scale(z, z);
    g.translate(-897, -539);
    g.drawImage(img.pena, 0, 0);

    g.restore();
  }
  function recognition(g, img, t, line, half) {
    const k = step(t, 47.2, 61);
    g.save();
    g.translate(C, 427);
    g.scale(1.012 + 0.058 * k, 1.012 + 0.058 * k);
    g.translate(-C + min(67, (C - half) * 0.35) + 9 * sin(k * PI), -427);
    g.drawImage(img.lira, 0, 0);
    g.save();
    // A atenção passa do fio ao visitante. A mão no ombro serve de articulação.
    const reaction = between(t, 47.08, 47.8, 50.1, 52.3);
    g.translate(525, 624);
    g.rotate(-0.009 * reaction + 0.006 * sin(t * 1.7));
    g.translate(-525, -624 - 3 * reaction + 1.5 * cos(2.4 * t));
    g.clip(
      new Path2D(
        'M242 540L271 404L336 380L354 223L550 218L662 370L685 494L585 582L542 623L500 636L345 630Z',
      ),
    );
    g.drawImage(img.lira, 230, 200, 490, 450, 230, 200, 490, 450);
    face(
      g,
      img.expressoes,
      women[4],
      t,
      [
        48.69, 51.98, 54.55, 54.87, 58.63, 107.12, 110.35, 159.99, 163.42, 193.64, 196.01, 220.48, 224.15,
        233.41, 237.43,
      ],
      line,
      'sister',
    );
    g.restore();
    g.save();
    g.translate(1087, 393);
    g.rotate(-0.006 * sin(1.57 * t) + 0.014 * between(t, 52.12, 52.6, 53.8, 54.74));
    g.translate(-1087, -393 + sin(t * 2.27) * 2);
    g.clip(new Path2D('M873 247L895 123L1011 4H1156L1249 103L1281 188L1228 370L1080 415L973 350Z'));
    g.drawImage(img.lira, 849, 0, 470, 455, 849, 0, 470, 455);
    face(
      g,
      img.expressoes,
      women[5],
      t,
      [49.98, 53.79, 57.75, 59.99, 108.72, 112.6, 161.42, 164.24, 194.61, 219.13, 222.87, 225.16, 235.68],
      line,
      'princess',
    );
    g.restore();
    fire(g, t, 106, 368, 1.47);
    light(g, t, 1555, 0, 1.15);
    air(g, t, 5, 41);
    g.restore();
  }
  function warning(g, img, t, current, half) {
    const since = t - (t >= 182.35 ? 182.35 : t >= 143.2 ? 143.2 : t >= 113.1 ? 113.1 : 60.93);
    const k = step(since, 0, t < iria.start ? 2.92 : 5.95);
    const nod =
      t < iria.start ? between(t, 61.52, 62.38, 62.54, 63.68) : between(since, 1.73, 2.58, 3.14, 4.8);
    const zoom = 1.008 + 0.043 * k;
    g.save();
    g.translate(764 + Math.min(76, (C - half) * 0.28) - k * 5, 313 + 2.1 * k);
    g.scale(zoom, zoom);
    g.translate(-764, -313);
    g.drawImage(img.conselheira, 0, 0);
    // O apoio da mão fica parado quando ela baixa a cabeça em "anos".
    g.save();
    g.translate(772, 617);
    g.rotate(0.006 * nod - 0.002 * sin(t * 1.62));
    g.translate(-772, -617 + 2.25 * nod - 0.9 * sin(t * 2.02));
    g.clip(
      new Path2D(
        'M295 -20H962L972 179L999 362L1027 395L895 458L885 553L874 650L831 699L657 657L442 548L288 543L398 408L332 278Z',
      ),
    );
    g.drawImage(img.conselheira, 280, 0, 754, 708, 280, 0, 754, 708);
    face(
      g,
      img.expressoes,
      councillor,
      t,
      [61.12, 113.5, 116.93, 144.53, 148.05, 183.39, 186.82],
      current,
      'elder',
    );
    g.restore();
    glow(g, 1608, 567, 126 + 14 * sin(t * 9), '#ff8f2845');
    light(g, t, 1510, 0, 0.87);
    air(g, t, 3, 42);
    g.restore();
  }
  function lastShot(g, img, t, current) {
    const k =
      t >= 196.55 ? step(t, 196.55, 201.35) : t >= 187.35 ? 1 - step(t, 187.35, 193.3) : step(t, 63.4, 75);
    g.save();
    g.translate(C, 401);
    const z = 1.002 + 0.061 * k;
    g.scale(z, z);
    g.translate(-C, -401);
    g.drawImage(img.resposta, 0, 0);
    fire(g, t, 34, 364, 1.3);
    fire(g, t, 1640, 364, 1.3);
    moveHand(g, img.resposta, openHand, 580, 550, 0.018 * (sin(2.2 * t) + 0.6 * step(t, 69, 70)));
    g.save();
    g.translate(843, 473);
    g.rotate(0.0035 * sin(1.22 * t));
    g.translate(-843, -473 + 1.9 * cos(1.72 * t) + 1.46 * between(t, 69.1, 69.68, 70.16, 70.7));
    g.clip(
      new Path2D(
        'M586 410L646 292L655 168L695 16H988L1038 198L1072 311L1135 488L1111 570L1054 520L1015 594L865 635L744 599L678 534L642 568Z',
      ),
    );
    g.drawImage(img.resposta, 550, 0, 610, 652, 550, 0, 610, 652);
    face(
      g,
      img.expressoes,
      women[2],
      t,
      [
        64.94, 68.27, 70.91, 75.54, 79.48, 83.03, 86.87, 114.18, 117.64, 183.28, 186.43, 188.3, 191.65,
        197.22, 200.39,
      ],
      current,
      'princess',
    );
    g.restore();
    face(
      g,
      img.expressoes,
      women[3],
      t,
      [66.48, 71.52, 74.08, 80.7, 84.7, 114.73, 118.56, 184.22, 187.58, 190.66, 198.43],
      current,
      'sister',
    );
    light(g, t, 1445, 0, 0.79);
    air(g, t, 7, 55);
    g.restore();
  }
  function firstPlan(t) {
    return t < 5.08
      ? 'exterior'
      : t < 13.57
        ? 'entrada'
        : t < 18.64
          ? 'portas'
          : t < 29.12
            ? 'sala'
            : t < 41.95
              ? 'audiencia'
              : t < 47.2
                ? 'pena'
                : t < 60.93
                  ? 'lira'
                  : t < 63.81
                    ? 'aviso'
                    : 'resposta';
  }
  const effects = { glow, fire, light, air, leaf, step };
  function render(g, img, lead, t, current) {
    const w = g.canvas.width,
      h = g.canvas.height,
      ratio = w / h;
    const shot = iria.plan(t - iria.start);
    const key = shot?.stage ?? firstPlan(t);
    const stage = key === 'portas' ? 'sala' : key === 'pena' ? 'audiencia' : key;
    const shotWidth =
      shot?.width ??
      {
        exterior: 842,
        entrada: 996,
        sala: 1184,
        audiencia: 1170,
        lira: 1060,
        aviso: 849,
        resposta: 938,
      }[stage];
    const sw = max(shotWidth, min(W, H * ratio)),
      scale = min(w / sw, h / H);
    const dh = scale * H,
      dw = scale * sw,
      top = (h - dh) * (ratio < 1 ? 0.443 : 0.5);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.imageSmoothingEnabled = true;
    g.fillStyle = '#0c0b09';
    g.fillRect(0, 0, w, h);
    // A arte conserva a proporção nas telas verticais e ultralargas.
    if (h - dh > 2 || w - dw > 2) {
      const bg = img.fundos[stage === 'sala' && t < 17.09 ? 'entrada' : stage];
      g.globalAlpha = ratio > 1 ? 0.17 : 0.36;
      const k = max(w / bg.width, h / bg.height);
      g.drawImage(bg, (w - bg.width * k) / 2, (h - bg.height * k) / 2, bg.width * k, bg.height * k);
      g.globalAlpha = 1;
    }
    g.save();
    g.beginPath();
    g.rect((w - dw) / 2, top, dw, dh);
    g.clip();
    g.translate(w / 2, top);
    g.scale(scale, scale);
    g.translate(-C, 0);
    const archer = lead === 'arqueira';
    if (iria.memories[stage]) iria.draw(g, img, shot, t - iria.start, effects);
    else if (stage === 'exterior') {
      g.drawImage(img.exterior, 0, 0, W, H);
      g.fillStyle = '#0f18076b';
      g.fillRect(0, 0, W, H);
      invitation(g, img, t, current, archer);
    } else if (stage === 'entrada') gallery(g, img, t, current, archer, sw / 2);
    else if (stage === 'sala') hall(g, img, t, current, sw / 2);
    else if (stage === 'lira') recognition(g, img, t, current, sw / 2);
    else if (stage === 'aviso') warning(g, img, t, current, sw / 2);
    else if (stage === 'audiencia') {
      nearThrone(g, img, t, current, sw / 2);
      if (t < iria.start) testimony(g, img, t, current);
    } else lastShot(g, img, t, current);
    g.restore();
    if (h - dh > 10) {
      const inset = Math.min(0.12 * dh, 0.086 * h);
      const edge = g.createLinearGradient(0, top - inset, 0, top + dh + inset);
      const f = inset / (dh + 2 * inset);
      edge.addColorStop(0, '#120e0900');
      edge.addColorStop(f, '#100d0955');
      edge.addColorStop(2 * f, '#0a0c0900');
      edge.addColorStop(1 - 2 * f, '#0a0c0900');
      edge.addColorStop(1 - f, '#090b0b66');
      edge.addColorStop(1, '#090b0b00');
      g.fillStyle = edge;
      g.fillRect(0, 0, w, h);
    }
    const age = t - iria.start;
    const dark = max(
      // A lembrança do mar começa em luz e acaba no último relato da anciã.
      between(age, 9.25, 9.79, 9.81, 10.32) * 0.67,
      between(age, 41.19, 41.59, 41.61, 42.14) * 0.83,
      between(age, 64.55, 65.18, 65.2, 65.6) * 0.82,
      step(t, duration - 1.18, duration) * 0.68,
      1 - step(t, 0, 0.45),
      between(t, 4.8, 5.08, 5.09, 5.64),
      between(t, 13.33, 13.57, 13.59, 13.84),
    );
    if (dark) {
      g.fillStyle = 'rgba(10,9,7,' + dark + ')';
      g.fillRect(0, 0, w, h);
    }
  }

  const descriptions = {
    ...iria.memories,
    exterior: 'A primeira guarda se aproxima para conduzi-lo ao palácio.',
    entrada: 'A guarda olha para trás entre os túmulos, raízes e tochas da galeria.',
    portas: 'Duas portas de pedra separam as metades de um sol esculpido.',
    sala: 'A conselheira e a feiticeira ladeiam o caminho. Três degraus levam ao trono.',
    audiencia: 'A princesa o encara. A elfa ao seu lado massageia o pé da perna que ela cruzou.',
    pena: 'Entre seus dedos, uma pena branca com três voltas de fio vermelho.',
    lira: 'A elfa de verde ergue os olhos. A princesa apoia a mão no ombro dela.',
    aviso: 'A anciã se volta para o exilado.',
    resposta: 'A princesa estende a mão e olha nos seus olhos.',
  };
  function load(continuation) {
    return Promise.all(
      files
        .filter(
          (key) =>
            !continuation || !['entrada', 'convite', 'portas', 'sala', 'elenco', 'pena'].includes(key),
        )
        .map(
          (key) =>
            new Promise((ok, fail) => {
              const image = new Image();
              image.onload = () => ok([key, image]);
              image.onerror = fail;
              image.src = directory + key + '.webp';
            }),
        ),
    ).then((pairs) => Object.fromEntries(pairs));
  }
  function create(
    lead,
    state,
    world,
    finish,
    leave,
    replay,
    switchSound,
    continuation = false,
    checkpoint = () => {},
  ) {
    // A prévia da segunda parte inclui a pergunta para que a resposta faça sentido.
    const cue = continuation ? 68.9 : 0;
    const container = $('audience'),
      cc = $('subtitle'),
      play = $('stopCinema'),
      track = new Audio(),
      label = $('role'),
      text = $('words');
    track.preload = 'auto';
    track.volume = 0.79;
    const lines = script(lead, state);
    let images;
    let t = cue,
      paused = false,
      current = null,
      finished = false,
      sounding = false,
      stale = false;
    let until = cue + 2,
      description = '',
      previous = -1;
    let audioURL;
    async function soundtrack() {
      const src = directory + 'sol.mp3?v=iria1';
      if (location.protocol !== 'file:') {
        try {
          // Mesmo sem HTTP Range, o capítulo pode começar no meio da faixa.
          const response = await fetch(src);
          if (response.ok) {
            const data = await response.blob();
            if (stale) return;
            audioURL = URL.createObjectURL(data);
          }
        } catch {
          // O elemento de áudio ainda pode abrir o arquivo diretamente.
        }
      }
      if (!stale) track.src = audioURL || src;
    }
    async function prepare() {
      const [img] = await Promise.all([load(continuation), soundtrack()]);
      if (!continuation) img.exterior = behindGuard(world, lead === 'arqueira');
      img.fundos = {};
      for (const k of [
        'exterior',
        'entrada',
        'sala',
        'audiencia',
        'resposta',
        'lira',
        ...Object.keys(iria.memories),
      ])
        if (img[k]) img.fundos[k] = soft(img[k], 9);
      img.fundos.aviso = soft(img.conselheira, 9);
      if (!continuation) img.desfoque = soft(img.audiencia, 3.6);
      return img;
    }
    function previewControls() {
      until = t + 2.55;
      container.classList.remove('quiet');
    }
    function refresh() {
      const next = lines.find((a) => t >= a.start && t < a.end);
      if (next !== current) {
        current = next;
        cc.hidden = !current;
        if (current) {
          label.textContent = current.name;
          text.textContent = current.text;
          cc.dataset.id = current.id;
        }
      }
      const plan = iria.plan(t - iria.start)?.stage ?? firstPlan(t);
      if (description !== plan) {
        description = plan;
        $('world').setAttribute('aria-label', descriptions[plan]);
        container.dataset.shot = plan;
      }
      if (current) cc.style.opacity = min(1, (t - current.start) * 9, (current.end - t) * 9);
      container.classList.toggle('quiet', t > until && !paused && !finished);
    }
    function sound(on) {
      sounding = on;
      const icon = $('cinemaAudio');
      icon.setAttribute('aria-label', on ? 'Silenciar' : 'Ativar som');
      icon.querySelector('use').setAttribute('href', on ? '#speaker' : '#mute');
      if (!on || document.hidden || paused || finished || stale) {
        track.pause();
        return;
      }
      if (abs(track.currentTime - t) > 0.24) track.currentTime = t;
      track.play().catch(() => {});
    }
    function toggle() {
      if (finished) return;
      paused = !paused;
      previewControls();
      play.setAttribute('aria-label', paused ? 'Continuar cena' : 'Pausar cena');
      play.querySelector('use').setAttribute('href', paused ? '#play' : '#pause');
      sound(sounding);
    }
    function end() {
      if (finished) return;
      t = duration;
      finished = true;
      paused = true;
      track.pause();
      refresh();
      $('cinemaControls').hidden = true;
      $('cinemaEnd').hidden = false;
      finish();
    }
    function restart() {
      if (!finished) return;
      paused = finished = false;
      t = cue;
      previous = -1;
      $('cinemaControls').hidden = false;
      $('cinemaEnd').hidden = true;
      play.setAttribute('aria-label', 'Pausar cena');
      play.querySelector('use').setAttribute('href', '#pause');
      previewControls();
      refresh();
      sound(sounding);
    }
    function start(on) {
      container.hidden = false;
      $('cinemaEnd').hidden = true;
      $('cinemaControls').hidden = false;
      $('role').textContent = $('words').textContent = '';
      $('returnVillage').textContent = replay ? 'Voltar à partida' : 'Voltar à vila';
      play.setAttribute('aria-label', 'Pausar cena');
      play.querySelector('use').setAttribute('href', '#pause');
      $('returnVillage').onclick = leave;
      $('againCinema').onclick = restart;
      $('cinemaAudio').onclick = () => {
        previewControls();
        switchSound();
      };
      play.onclick = toggle;
      $('skipCinema').onclick = end;
      container.onpointermove = (e) => {
        if (e.pointerType === 'mouse') previewControls();
      };
      container.onclick = (e) => {
        if (!e.target.closest('button')) {
          if (t > until && !paused) previewControls();
          else toggle();
        }
      };
      container.onfocusin = previewControls;
      refresh();
      sound(on);
    }
    function key(e) {
      if (e.code === 'KeyM') {
        e.preventDefault();
        previewControls();
        switchSound();
        return;
      }
      if (e.code === 'Escape') {
        e.preventDefault();
        if (finished) leave();
        else toggle();
        return;
      }
      if (!['Space', 'Enter', 'KeyE'].includes(e.code)) return;
      if (e.code !== 'KeyE' && e.target instanceof HTMLButtonElement && e.target.matches(':focus-visible'))
        return;
      e.preventDefault();
      if (finished) leave();
      else toggle();
    }
    function tick(dt) {
      if (paused || document.hidden) return;
      const prior = floor(t);
      t = min(duration, t + dt);
      if (prior < iria.start && t >= iria.start && !replay) checkpoint();
      if (
        sounding &&
        prior !== floor(t) &&
        track.readyState >= 2 &&
        !track.paused &&
        abs(track.currentTime - t) > 0.24
      )
        track.currentTime = t;
      refresh();
      if (t >= duration) end();
    }
    function draw(g, force = false) {
      if (!force && (t === previous || (!finished && t - previous < 0.029))) return;
      previous = t;
      render(g, images, lead, t, current);
    }
    function dispose() {
      stale = true;
      track.pause();
      track.removeAttribute('src');
      track.load();
      if (audioURL) URL.revokeObjectURL(audioURL);
      container.hidden = true;
      container.onpointermove = container.onclick = container.onfocusin = null;
      for (const id of ['skipCinema', 'cinemaAudio', 'againCinema', 'returnVillage', 'stopCinema'])
        $(id).onclick = null;
      images = null;
    }
    return {
      start,
      tick,
      draw,
      dispose,
      sound,
      key,
      prepare: async () => {
        images = await prepare();
      },
    };
  }
  return { create };
})();
