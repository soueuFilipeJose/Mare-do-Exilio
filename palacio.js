// Dia 4. Cada quadro de diálogo segura o plano até a ação do jogador.
const palacio = (() => {
  const { sin, cos, min, max, PI, abs, floor } = Math;
  const limit = (x) => min(1, max(0, x));
  const ease = (x) => limit(x) ** 2 * (3 - 2 * limit(x));
  const princess = 'Princesa Ayla';
  const scenes = {
    tenda: {
      caption: 'Ala de cura',
      overline: 'Dia 4   ·   Ao amanhecer',
      duration: 4.6,
      lines: [
        ['Exilado', 'Você parou de cantar.'],
        ['Nara', 'Era a sua vez. Tô esperando desde ontem.'],
        [
          'Nara',
          'Toma. Um gole de cada vez. A curandeira disse que você pode levantar quando a tontura passar.',
        ],
        ['Exilado', 'Espera… essa camisa não é minha. A minha tinha bem mais buracos.'],
        ['Nara', 'A sua tá ali no banco. O que sobrou dela, pelo menos.'],
        [
          'Nara',
          'Lia tirou suas medidas com o cordão do cesto. As tecelãs fizeram a túnica e a calça enquanto você dormia.',
        ],
        ['Exilado', 'Ficou certinha. Você agradece a elas por mim?'],
        ['Nara', 'Agradece você. As duas estão do outro lado do pano fingindo que não estão ouvindo.'],
        ['Exilado', 'Essas paredes… a gente tá numa tenda dentro de um palácio?'],
        [
          'Nara',
          'Na ala de cura. Aqui a pedra fica fresca até no verão. A tenda é pra dar um pouco de privacidade.',
        ],
        ['Exilado', 'Tá funcionando muito bem.'],
        ['Nara', 'Vem, pode se apoiar em mim. A princesa pediu pra falar com você assim que acordasse.'],
      ],
      next: 'galeria',
      action: 'Acompanhar Nara',
    },
    galeria: { duration: 7.18, next: 'audiencia' },
    audiencia: {
      caption: 'A sala dos mapas',
      overline: 'Palácio do vale',
      duration: 3.1,
      lines: [
        [
          princess,
          'Por favor, fique sentado. Se você se curvar e cair de novo, quem vai levar a bronca sou eu.',
        ],
        ['Exilado', 'Sim, alteza. Desculpe, eu nunca conversei com uma princesa.'],
        [princess, 'E eu nunca conversei com um homem. Podemos começar pelos nomes. Sou Ayla.'],
        ['Exilado', 'No barco, só me chamavam de exilado.'],
        [
          princess,
          'Então me diga seu nome quando quiser que eu o use. Por enquanto, quero lhe devolver uma coisa.',
        ],
        [princess, 'Nara encontrou esta pena no seu bolso. Onde você a pegou?', 'pena'],
        ['Exilado', 'Na praia, perto da minha fogueira. Tinha pegadas na areia.'],
        [princess, 'Antes de achar a pena, você ouviu alguma coisa?'],
      ],
      action: 'Responder',
    },
    mapa: {
      duration: 1.7,
      lines: [
        [princess, 'Esta é a enseada do sul. Consegue me mostrar onde o barco parou?'],
        [
          'Exilado',
          'Mais pra esquerda, junto à pedra que parece um dente. O capitão fez a volta por trás dela.',
          'rota',
        ],
        ['Exilado', 'Ele ficou contando as ondas. Na sétima, mandou que me jogassem na água.', 'rota'],
        [princess, 'Na sétima… Tem certeza?', 'rota'],
        ['Exilado', 'Eu também contei. Achei que, se soubesse a hora, ia ter menos medo.', 'rota'],
      ],
      next: 'segredo',
      action: 'Olhar para Ayla',
    },
    segredo: {
      duration: 1.05,
      lines: [
        [princess, 'A cada sete ondas, a água cobre a ponta do recife. Por um instante, dá pra passar.'],
        ['Exilado', 'Então o capitão conhecia a entrada.'],
        [
          princess,
          'Quando eu era pequena, meu pai me ensinou a contar as ondas naquela praia. Foi ele quem desenhou este mapa.',
        ],
        [princess, 'Há vinte e três anos, ele saiu por essa passagem. E nunca mais voltou.'],
        ['Exilado', 'Princesa… e se o capitão souber o que aconteceu com ele?'],
        [princess, 'É o que eu quero descobrir. Amanhã, na maré baixa, você me leva até aquela pedra?'],
        ['Exilado', 'Levo. Mas, dessa vez, a gente vai pela trilha.'],
      ],
    },
  };
  // O bilhete da garrafa é opcional na praia. O atalho não presume que foi lido.
  function questions(note) {
    return [
      {
        text: 'Falar do canto de Nara',
        lines: [
          ['Exilado', 'Era a voz da Nara. Reconheci quando ela cantou pra mim lá no vale.'],
          [
            princess,
            'O canto avisa às colhedoras que há alguém perdido. A pena marca o começo da trilha de volta.',
          ],
          ['Exilado', 'Então era pra eu seguir a trilha?'],
          [princess, 'Era. Vou pedir à Nara que, da próxima vez, marque também onde o chão acaba.'],
        ],
      },
      note
        ? {
            text: 'Contar o aviso na carta',
            lines: [
              [
                'Exilado',
                'Uma voz cantando. Na margem da ordem de exílio, escreveram “Se ouvir alguém cantando, apague o fogo”.',
              ],
              [
                princess,
                'A nossa canção de resgate… Queriam que você apagasse a única coisa que podíamos ver do alto.',
              ],
              ['Exilado', 'Mas a ordem dizia que a ilha era desabitada.'],
              [princess, 'Quem escreveu na margem sabia que estávamos aqui.'],
            ],
          }
        : {
            text: 'Contar o que o capitão fez',
            lines: [
              [
                'Exilado',
                'Uma mulher cantando. Antes disso, ouvi o capitão mandar os remadores enrolarem os remos em pano.',
              ],
              [
                princess,
                'Pra passar sem fazer barulho. E mesmo assim ele escolheu desembarcar logo abaixo das nossas vigias?',
              ],
              ['Exilado', 'Desembarcar é um jeito gentil de dizer o que fizeram comigo.'],
              [princess, 'Perdoe a minha escolha de palavras. Você está a salvo aqui.'],
            ],
          },
    ];
  }

  function oval(g, x, y, rx, ry, paint) {
    g.fillStyle = paint;
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, PI * 2);
    g.fill();
  }
  function glow(g, x, y, r, c) {
    const a = g.createRadialGradient(x, y, 0, x, y, r);
    a.addColorStop(0, c);
    a.addColorStop(1, c.slice(0, 7) + '00');
    oval(g, x, y, r, r, a);
  }
  function paint(g, d, c) {
    g.fillStyle = c;
    g.fill(new Path2D(d));
  }
  function pulse(t, period, delay) {
    const p = (t + delay) % period;
    return ease(p / 0.089) * (1 - ease((p - 0.125) / 0.121));
  }
  // Registros de cada rosto na pintura, em pixels. O sinal da escala horizontal
  // distingue o canto externo de cada olho, inclusive sob os óculos.
  const faces = [
    {
      name: 'Exilado',
      cx: 538,
      cy: 304,
      contour: 'M355 -16 Q604 -58 677 86 L667 211 L628 319 Q526 356 421 290 L352 229Z',
      skin: '#e49c67',
      shadow: '#ab5e39',
      lip: '#a44e31',
      eyes: [
        [565, 217, -0.4, 22, 10, 1],
        [630, 195, -0.72, 15, 8, -1],
      ],
      mouth: [610, 280, -0.38, 21, 5],
    },
    {
      name: 'Nara',
      cx: 1080,
      cy: 353,
      contour: 'M932 -14 H1192 Q1330 64 1292 296 L1194 381 L1103 422 Q975 394 949 304 L883 217Z',
      skin: '#ca744b',
      shadow: '#934025',
      lip: '#aa513a',
      eyes: [
        [1005, 216, 0.58, 19, 11, 1],
        [1086, 245, 0.28, 26, 12, -1],
      ],
      mouth: [1029, 301, 0.36, 28, 7],
    },
    {
      name: princess,
      cx: 866,
      cy: 415,
      contour: 'M692 -23 H1056 L1139 185 L1073 354 Q903 561 757 431 L670 345 L557 238Z',
      skin: '#d38452',
      shadow: '#9b4b2d',
      lip: '#aa4b34',
      eyes: [
        [781, 228, 0.03, 36, 13, 1],
        [909, 204, -0.39, 36, 13, -1],
      ],
      mouth: [871, 340, -0.19, 47, 12],
    },
  ];
  faces.forEach((f) => (f.mask = new Path2D(f.contour)));
  function eyelid(g, face, eye, close) {
    if (close < 0.012) return;
    const [x, y, angle, w, h, side] = eye;
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.scale(w * side, h);
    const level = -1.4 + close * 2.34;
    const d = `M-1.14 .18Q-.44 ${level * 1.91} 1.04 .28`;
    const lid = g.createLinearGradient(0, -2, 0, 0.91);
    lid.addColorStop(0, face.shadow + '00');
    lid.addColorStop(0.31, face.shadow);
    lid.addColorStop(0.91, face.skin);
    lid.addColorStop(1, face.shadow);
    g.globalAlpha = ease(close * 3.4);
    paint(g, d + 'L1 -1.45Q0 -2.35 -1.12 -1.75Z', lid);
    paint(g, d + `Q-.4 ${level * 1.91 - 0.46} -1.17 -.21 L-1.31 -.32Z`, '#221311');
    if (face !== faces[0]) paint(g, 'M-.94 .04 Q-1.2 .15 -1.39 -.31 L-1.13 -.1Z', '#191117');
    g.restore();
  }
  function lips(g, face, pose) {
    const [x, y, a, w, h] = face.mouth;
    const m = pose.opening;
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.scale(w, h);
    // Linha de repouso, abertura da mandíbula, dentes superiores e língua.
    const wash = g.createRadialGradient(0, 0, 0.34, 0, 0, 1.25);
    wash.addColorStop(0, face.lip);
    wash.addColorStop(0.63, face.lip + 'b9');
    wash.addColorStop(1, face.lip + '00');
    oval(g, 0, 0, 1.27, 1.28, wash);
    const side = 1 - 0.21 * pose.round;
    g.scale(side, 1);
    const y0 = -0.08 - 0.7 * m,
      y1 = 0.11 + 1.16 * m;
    const corners = face === faces[2] ? 0.03 : -0.28;
    const gap = new Path2D(
      `M-1 ${corners} C-.54 .12 -.33 ${y0} 0 ${y0} C.44 ${y0} .66 .1 1 ${corners} Q.57 ${y1} 0 ${y1} Q-.58 ${y1} -1 ${corners}Z`,
    );
    g.fillStyle = '#351414';
    g.fill(gap);
    g.save();
    g.clip(gap);
    oval(g, 0, y1 + 0.19, 0.62, 0.59, '#a54b3c');
    if (m > 0.15) oval(g, 0.02, y0 - 0.02, 0.76, 0.5 * m, '#f6e0c7');
    g.restore();
    g.strokeStyle = '#511910';
    g.lineWidth = 0.071;
    g.stroke(gap);
    oval(g, -0.2, y1 + 0.32, 0.1, 0.065, '#ffcea3be');
    g.restore();
  }
  function character(g, img, f, t, speech, phase) {
    const p = despertar.speechPose(speech, f.name, t);
    const awake = f === faces[0] ? 1 - ease((t - 1.32) / 0.45) : 0;
    const close = max(
      awake,
      pulse(t, 4.35 + phase * 0.23, 0.9 + phase * 1.48),
      pulse(t, 7.83 - phase * 0.22, 5.9 - phase * 0.79),
    );
    const lift = sin(t * 1.92 + phase * 2) * 1.46 + p.lean * 3.8;
    const tilt = 0.008 * sin(t * 1.23 + phase) + p.lean * 0.014 * sin(t * 3.85) + 0.029 * awake;
    g.save();
    g.clip(f.mask);
    g.translate(f.cx, f.cy + lift);
    g.rotate(tilt);
    const scale = 1.005 + p.lean * 0.009;
    g.scale(scale, scale);
    g.translate(-f.cx, -f.cy);
    g.drawImage(img, 0, 0);
    for (const eye of f.eyes) eyelid(g, f, eye, close);
    lips(g, f, p);
    // O reflexo corre pela lente quando ele ergue a cabeça.
    if (f === faces[0]) {
      const light = (t + 0.4) % 8.5;
      if (light < 1) {
        g.save();
        g.translate(572, 226);
        g.rotate(-0.49);
        g.beginPath();
        g.ellipse(0, 0, 26, 28, 0, 0, PI * 2);
        g.clip();
        g.translate(88 * light - 44, 0);
        paint(g, 'M-22 35L7 -34H20L-9 35Z M-3 34L26 -35H30L1 34Z', '#fffad95c');
        g.restore();
      }
    }
    g.restore();
  }
  function torch(g, x, y, size, t) {
    g.save();
    g.translate(x, y);
    g.scale(size, size);
    const wind = sin(3 * t) + 0.73 * cos(8 * t) + 0.21 * sin(21 * t);
    glow(g, 0, -37, 143 + 17 * wind, '#ffad3e54');
    g.globalCompositeOperation = 'lighter';
    for (let j = 0; j < 4; j++) {
      const h = 49 + 17 * cos(t * 8 + j * 1.7) + 29 * sin(j);
      const d = 17 * wind + cos(j + t * 4) * 14;
      g.save();
      g.translate(-26 + 17 * j, 0);
      paint(g, `M-14 0Q-30 -25 ${d} ${-h}Q5 -28 16 -20Q23 -13 10 0Z`, '#ff782e56');
      g.restore();
    }
    for (let i = 0; i < 9; i++) {
      const p = (i / 9 + t * (0.63 + i * 0.018)) % 1;
      oval(
        g,
        18 * cos(i * 4) + p * 18 * sin(t + i),
        -29 - p * 127,
        1.6 - p,
        2.3 - p,
        `rgba(255,161,52,${1 - p})`,
      );
    }
    g.restore();
  }
  function birds(g, t, windows) {
    g.save();
    g.clip(new Path2D(windows));
    for (let i = 0; i < 6; i++) {
      const x = (t * 71 + 1960 - i * 39) % 2130;
      const y = 308 + sin(t * 0.64 + i * 0.5) * 13 + 16 * i;
      const wing = sin(t * 7 - i * 4) * 5;
      g.lineWidth = 2;
      g.strokeStyle = '#fffbe3e8';
      g.beginPath();
      g.moveTo(x - 10, y - wing);
      g.quadraticCurveTo(x - 4, y - 3, x, y + 1);
      g.quadraticCurveTo(x + 5, y - 3, x + 10, y - wing);
      g.stroke();
    }
    g.restore();
  }
  const track = (t) => -107 + 204 * t;
  function hallway(g, images, t) {
    torch(g, 477, 609, 0.89, t);
    torch(g, 1013, 609, 0.89, t + 0.92);
    birds(g, t, 'M145 250H361V450H145Z M620 254H882V452H620Z M1119 250H1321V452H1119Z');
    for (const row of [1, 0]) {
      const x = track(t) + row * 172,
        y = row ? 774 : 817;
      const stride = row ? 168 : 181;
      const index = floor(((x + 432) * 24) / stride) % 24;
      const size = stride / 126;
      oval(g, x, y, 94, 12, '#512e2466');
      oval(g, x, y, 61, 7, '#4027286e');
      g.drawImage(
        images.passos,
        index * 192,
        row * 256,
        192,
        256,
        x - 94 * size,
        y - 241 * size,
        192 * size,
        256 * size,
      );
    }
  }

  // A pena e o mapa explicam o caminho. O traço segue as falas sobre o recife.
  function ink(g, t, speech) {
    if (speech?.glance !== 'rota') return;
    const p = speech.newRoute ? ease((t - speech.start) / 2.5) : 1;
    const route = new Path2D('M689 836 C849 807 818 693 915 711 Q1002 708 1034 680');
    g.save();
    g.setLineDash([9, 7]);
    g.lineWidth = 4;
    g.lineCap = 'round';
    g.strokeStyle = '#913321e8';
    g.beginPath();
    g.rect(675, 631, 390 * p, 243);
    g.clip();
    g.stroke(route);
    g.restore();
    g.save();
    g.globalAlpha = ease((p - 0.72) / 0.28);
    g.translate(1034, 680);
    g.rotate(-0.22);
    g.strokeStyle = '#913321';
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(0, 0, 22, 12, 0, 0, 2 * PI);
    g.stroke();
    g.restore();
  }
  function motes(g, t) {
    g.save();
    for (let i = 0; i < 40; i++) {
      const life = (t * 0.12 + i * 0.437) % 1;
      const x = (i * 517 + 21 * t + 12 * cos(i + t * 0.59)) % 1680;
      oval(g, x, 1040 * life, 1 + (i % 3) * 0.55, 1.6, `rgba(255,250,204,${sin(PI * life) * 0.52})`);
    }
    g.restore();
  }

  // Fundo em baixa resolução só para a área fora do enquadramento em telas altas.
  let backdrop;
  function background(g, img, w, h) {
    if (backdrop?.source !== img) {
      backdrop = document.createElement('canvas');
      backdrop.width = 56;
      backdrop.height = 45;
      const b = backdrop.getContext('2d');
      b.drawImage(img, 0, 0, 56, 45);
      if ('filter' in b) {
        b.filter = 'blur(3px)';
        b.drawImage(backdrop, 0, 0);
      }
      backdrop.source = img;
    }
    g.globalAlpha = 0.42;
    g.drawImage(backdrop, 0, 0, w, h);
    g.globalAlpha = 1;
  }
  function camera(w, h, shot, t) {
    const gallery = shot === 'galeria',
      chart = shot === 'mapa',
      close = shot === 'segredo';
    const swing = ease(t / (gallery ? scenes.galeria.duration : 5));
    const scale = gallery
      ? max(w / 1668, min(h / 855, w / 654))
      : max(w / 1672, min(h / 940, w / (chart ? 1060 : shot === 'tenda' ? 966 : 905)));
    const zoom = gallery
      ? 1
      : chart
        ? 1.12 + 0.082 * ease(t / 14)
        : close
          ? 1.1 + 0.055 * ease(t / 15)
          : 1 + 0.072 * (1 - swing) + 0.024 * ease(t / 23);
    const s = scale * zoom;
    const width = 1672 * s,
      height = 941 * s;
    const target = gallery
      ? track(t) + 92
      : chart
        ? 864 + 52 * swing
        : shot === 'tenda'
          ? 815
          : close
            ? 847
            : 779;
    const left = max(w - width, min(0, w * 0.5 - target * s));
    const top = gallery
      ? height < h
        ? (h - height) * 0.47
        : h - height * 0.96 - min(h * 0.026, 22)
      : chart
        ? min((h - height) * 0.24, h * 0.54 - 702 * s)
        : height < h
          ? (h - height) * 0.347
          : max(h - height, min(0, h * 0.29 - 238 * s));
    return { s, left, top, height };
  }
  function shade(g, y, amount, w, reverse) {
    const grad = g.createLinearGradient(0, y, 0, y + amount);
    grad.addColorStop(0, reverse ? '#0b141900' : '#0b1419');
    grad.addColorStop(1, reverse ? '#0b1419' : '#0b141900');
    g.fillStyle = grad;
    g.fillRect(0, y - 1, w, amount + 2);
  }
  function caption(g, w, h, scene, t) {
    if (!scene.caption) return;
    const a = ease(t / 0.46) * (1 - ease((t - scene.duration + 0.99) / 0.76));
    if (a <= 0) return;
    const fs = min(w * 0.067, h * 0.053),
      y = h * 0.65;
    g.save();
    const gradient = g.createLinearGradient(0, h * 0.22, 0, h);
    gradient.addColorStop(0, '#06142600');
    gradient.addColorStop(0.52, '#06131eef');
    gradient.addColorStop(1, '#06131efa');
    g.globalAlpha = a;
    g.fillStyle = gradient;
    g.fillRect(0, 0, w, h);
    g.textAlign = 'center';
    g.translate(w / 2, y + 10 * (1 - a));
    g.font = '600 ' + fs * 0.42 + 'px Fonte, sans-serif';
    g.fillStyle = '#f6d593';
    g.fillText(scene.overline.toUpperCase(), 0, -fs * 0.83);
    g.font = '600 ' + fs + 'px Cinzel, serif';
    g.fillStyle = '#fff6e0';
    g.fillText(scene.caption, 0, fs * 0.56);
    g.fillStyle = '#e7c17c';
    g.fillRect(-fs * 2, fs, fs * 1.73, 1.8);
    g.fillRect(fs * 0.27, fs, fs * 1.73, 1.8);
    g.translate(0, fs);
    g.rotate(PI / 4);
    g.fillRect(-fs * 0.085, -fs * 0.085, fs * 0.17, fs * 0.17);
    g.restore();
  }
  function draw(g, images, shot, t, speech) {
    const { width: w, height: h } = g.canvas;
    const img = images[shot === 'segredo' ? 'audiencia' : shot];
    const scene = scenes[shot],
      { left, top, height, s } = camera(w, h, shot, t);
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.imageSmoothingEnabled = true;
    g.fillStyle = '#0b1419';
    g.fillRect(0, 0, w, h);
    if (top > 0 || top + height < h) background(g, img, w, h);
    g.save();
    g.translate(left, top);
    g.scale(s, s);
    g.drawImage(img, 0, 0);
    if (shot === 'tenda') {
      character(g, img, faces[0], t, speech, 0);
      character(g, img, faces[1], t, speech, 1);
      torch(g, 154, 309, 1.03, t);
      birds(g, t, 'M1459 123H1505L1620 218V288H1468Z');
      oval(g, 860, 411, 28 + 3 * sin(t * 3.4), 1.5, '#fff6ca89');
      oval(g, 855, 410 + sin(t * 4), 14, 1.2, '#fff5eccc');
    } else if (shot === 'galeria') hallway(g, images, t);
    else if (shot === 'mapa') ink(g, t, speech);
    else {
      character(g, img, faces[2], t, speech, 2);
      torch(g, 100, 345, 1.47, t);
      birds(g, t * 1.34, 'M1308 157H1621V281H1308Z');
      glow(g, 829, 111, 23 + 4 * sin(t * 3), '#e8ffff47');
      // Fio vermelho da pena, duas pontas suspensas sob o nó.
      const breeze = sin(t * 1.7) * 5 + sin(t * 2.51) * 2.3;
      g.save();
      g.lineCap = 'round';
      for (const [x, y] of [
        [605, 529],
        [622, 490],
      ]) {
        g.beginPath();
        g.moveTo(600, 419);
        g.bezierCurveTo(x, 446, x - breeze, 466, x + breeze, y);
        g.strokeStyle = '#5a1a13';
        g.lineWidth = 3.6;
        g.stroke();
        g.strokeStyle = '#d3381e';
        g.lineWidth = 1.8;
        g.stroke();
      }
      g.restore();
    }
    motes(g, t);
    if (top > 0) shade(g, 0, 74, 1672, false);
    if (top + height < h) shade(g, 828, 113, 1672, true);
    g.restore();
    if (top > 0) shade(g, top - min(top, 146), min(top, 146), w, true);
    if (top + height < h) shade(g, top + height, min(h - height - top, 156), w, false);
    if (shot === 'tenda' && t < 2.3) {
      const light = 1 - ease(t / 2.3);
      g.fillStyle = `rgba(255,225,160,${light * 0.53})`;
      g.fillRect(0, 0, w, h);
    }
    const reveal = ease(t / (shot === 'tenda' ? 1.64 : 0.63));
    if (reveal < 1) {
      g.globalAlpha = 1 - reveal;
      g.fillStyle = '#060f16';
      g.fillRect(0, 0, w, h);
      g.globalAlpha = 1;
    }
    caption(g, w, h, scene, t);
    g.restore();
  }

  // O apoio de cada pé usa a mesma distância do ciclo desenhado na galeria.
  function steps(from, to, audio, bus) {
    for (const row of [0, 1]) {
      const stride = row ? 168 : 181;
      const phase = (t) => ((track(t) + row * 172 + 432) * 2) / stride;
      if (floor(phase(from)) === floor(phase(to))) continue;
      const buffer = audio.createBuffer(1, Math.round(audio.sampleRate * 0.14), audio.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let j = 0; j < samples.length; j++) {
        const a = j / audio.sampleRate;
        samples[j] =
          (Math.random() - 0.5) * 0.71 * Math.exp(-a * 41) +
          sin(2 * PI * a * (row ? 153 : 121)) * Math.exp(-a * 37);
      }
      const src = audio.createBufferSource(),
        gain = audio.createGain(),
        filter = audio.createBiquadFilter();
      src.buffer = buffer;
      gain.gain.value = row ? 0.037 : 0.051;
      filter.frequency.value = row ? 990 : 649;
      src.connect(filter).connect(gain).connect(bus);
      src.start();
    }
  }
  return {
    scenes,
    questions,
    draw,
    steps,
    release() {
      backdrop = null;
    },
  };
})();
