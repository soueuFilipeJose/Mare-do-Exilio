// Primeiro contato. Todas as coordenadas de desenho usam a tela original de 1536 × 1024.
const despertar = (() => {
  const { sin, cos, min, max, PI } = Math;
  const recovery = 4.58;
  // A terceira coluna marca quando uma delas desvia o olhar para a companheira.
  const lines = [
    ['Lia', 'Nara… eu tô vendo direito? Isso é um homem?', 'Lia'],
    ['Nara', 'É. E tá respirando. Lia, me dá o teu lenço.', 'Nara'],
    ['Lia', 'Meu Deus, e agora? O que a gente faz? Eu nunca vi um de perto!'],
    ['Nara', 'Nem eu. Já faz mais de vinte anos que não tem nenhum na ilha. Segura o pano aqui.'],
    ['Lia', 'Olha as orelhas dele… São redondas! Ele nem é elfo. Veio de fora da ilha!', 'Lia'],
    ['Exilado', '…O que tem de errado com as minhas orelhas?', 'susto'],
    ['Lia', 'Ai! Ele ouviu a gente!', 'Lia'],
    ['Nara', 'Ei, olha pra mim. Devagar… Como você veio parar aqui?'],
    ['Exilado', 'Me deixaram na praia. Entrei numa gruta pra passar a noite e o chão…'],
    ['Nara', 'A gruta lá no alto da encosta? Você caiu até aqui embaixo?'],
    ['Lia', 'A gente tava colhendo fruta quando ouviu as pedras. Quase larguei o cesto e saí correndo.'],
    ['Exilado', 'Espera… Onde é que eu tô?'],
    ['Nara', 'No fundo do vale, bem no centro da ilha. A nossa vila fica logo ali.'],
    ['Exilado', 'Uma vila? Mas… me disseram que a ilha era deserta.'],
    ['Nara', 'Lia, corre até a vila e chama a curandeira. Eu fico com ele.', 'Nara'],
    ['Nara', '♪ Onde a onda beija a areia, deixa a pena pro mar levar… ♪'],
    ['Exilado', 'Essa cantiga… Era você que eu ouvia da praia…'],
    ['Nara', 'Era eu. Fica comigo, tá? Quando eu parar, é sua vez de cantar.'],
  ];
  const clamp = (n) => max(0, min(1, n));
  function ease(n) {
    const k = clamp(n);
    return k * k * (3 - 2 * k);
  }
  function oval(g, x, y, rx, ry, color) {
    g.fillStyle = color;
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, 2 * PI);
    g.fill();
  }
  function fill(g, color, d) {
    g.fillStyle = color;
    g.fill(new Path2D(d));
  }
  function blend(g, y0, y1, ...colors) {
    const grad = g.createLinearGradient(0, y0, 0, y1);
    colors.forEach((color, i) => grad.addColorStop(i / (colors.length - 1), color));
    return grad;
  }

  // Um gesto por núcleo vocálico, com pausas para hesitações e pontuação.
  function line(person, phrase, start, glance) {
    const beats = [];
    let time = 0.06;
    for (const c of phrase
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()) {
      if ('aeiou'.includes(c)) {
        const height = { a: 1, e: 0.62, i: 0.32, o: 0.79, u: 0.49 }[c];
        beats.push({ at: time, height, round: 'ou'.includes(c) });
        time += 0.089;
      } else time += c === '…' ? 0.39 : '!?.,'.includes(c) ? 0.2 : c === ' ' ? 0.046 : 0.044;
    }
    return { person, glance, beats, start, duration: time + 0.16 };
  }
  function speechPose(speech, person, now) {
    const age = now - (speech?.start ?? 0);
    const pose = { opening: 0, round: 0, look: 0, lean: 0, startle: 0 };
    if (!speech || age > speech.duration + 0.45) return pose;
    if (speech.glance === 'susto') {
      const surprise = ease((age - 0.36) / 0.17) * (1 - ease((age - 0.54) / 1.15));
      pose.startle = surprise * (person === 'Lia' ? 1 : 0.46);
      pose.opening = pose.startle * 0.74;
      pose.round = pose.startle;
    }
    if (speech.glance === person) {
      pose.look =
        ease((age - 0.08) / 0.23) * (1 - ease((age - min(1.08, speech.duration * 0.52)) / 0.29));
    }
    if (speech.person !== person) return pose;
    pose.lean =
      ease(age / 0.35) * (1 - ease((age - speech.duration) / 0.44)) * (0.78 + 0.22 * sin(6.7 * age));
    for (const b of speech.beats) {
      if (b.at > age + 0.06) break;
      const f = age - b.at;
      const weight = ease((f + 0.06) / 0.105) * (1 - ease((f - 0.05) / 0.115));
      pose.opening = max(pose.opening, b.height * weight);
      if (b.round) pose.round = max(pose.round, weight);
    }
    return pose;
  }

  function mouth(g, near, p, t) {
    g.save();
    g.translate(near ? 551 : 1079, near ? 391 : 285);
    g.rotate(near ? 0.345 : -0.19);
    const size = near ? 1 : 0.521;
    g.scale(size, size);
    // Cor da pele sob o desenho dos lábios, com borda difusa.
    g.save();
    g.scale(1.43, 1);
    const patch = g.createRadialGradient(0, 0, 28, 0, 0, 41);
    const skin = near ? '#d77b4d' : '#e58b60';
    patch.addColorStop(0, skin);
    patch.addColorStop(0.4, skin);
    patch.addColorStop(1, skin + '00');
    oval(g, 0, 0, 41, 41, patch);
    g.restore();
    g.scale(1 - 0.23 * p.round + 0.036 * p.opening, 1);
    const rest = 0.16 + 0.035 * sin(2 * t + (near ? 0 : 1.5)) + 0.47 * (1 - ease((t - 4.4) / 0.85));
    const a = rest + (1 - rest) * p.opening;
    const y = -1 - 7 * a,
      low = -1 + 17 * a;
    const lip = low + 15;
    oval(g, 0, lip, 19, 3.5, '#722b1d40');
    // Comissuras, volume do lábio inferior e reflexos da claridade.
    fill(
      g,
      blend(g, 0, lip, '#6c271b', '#c85d41', '#d37150', '#9a432c'),
      `M-43 4 Q-34 ${lip + 3} 0 ${lip} Q34 ${lip + 1} 43 4 Q0 -12 -43 4`,
    );
    fill(
      g,
      blend(g, y - 17, 6, '#b65a3d', '#9f432e', '#702512'),
      `M-43 4 C-32 -1 -23 ${y - 19} -8 ${y - 15} Q0 ${y - 12} 7 ${y - 15} C24 ${y - 21} 34 1 43 4 Q0 0 -43 4`,
    );
    const gap = new Path2D(
      `M-42 4 C-31 6 -20 ${y - 2} -6 ${y} Q0 ${y + 1} 7 ${y} C24 ${y - 1} 31 6 42 4 Q21 ${low} 0 ${low} Q-24 ${low} -42 4`,
    );
    g.fillStyle = blend(g, y, low, '#210f10', '#531e19');
    g.fill(gap);
    g.save();
    g.clip(gap);
    oval(g, 0, low + 5, 27, 10, blend(g, low - 5, low + 4, '#87352c', '#de7456'));
    if (a > 0.18) {
      oval(g, -1, y - 2, 27, 2 + min(7, 10 * (a - 0.18)), blend(g, y - 1, y + 7, '#84503c', '#f6dec3'));
    }
    g.restore();
    g.lineWidth = 1.7;
    g.strokeStyle = '#40140edb';
    g.stroke(gap);
    oval(g, -9, low + 6, 4, 1.2, '#ffdfc1d9');
    oval(g, -16, low + 6, 1.2, 1, '#ffddae');
    oval(g, 2, low + 6, 6, 0.65, '#ffd7b37a');
    g.restore();
  }

  function blink(t, offset, period) {
    const age = (t + offset) % period;
    return ease(age / 0.088) * (1 - ease((age - 0.112) / 0.126));
  }
  // A pálpebra gira no eixo do olho. A íris fica sob os cílios.
  function eye(g, image, x, y, angle, scale, right, near, shut, look) {
    if (shut === 0 && look === 0) return;
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    const sx = scale * (right ? -1 : 1);
    g.scale(sx, scale);
    if (look !== 0 && shut < 0.98) {
      g.save();
      const opening = new Path2D('M-37 5 C-23 -21 16 -25 35 7 Q0 19 -37 5');
      g.clip(opening);
      g.globalAlpha = look;
      fill(g, blend(g, -16, 17, '#89523e', '#c98660', '#e6bd9b', '#f4c9a6'), 'M-42 -23H45V23H-42Z');
      g.translate((right ? -1 : 1) * (near ? 10 : -12) * look, (near ? -6 : 2) * look);
      g.beginPath();
      g.arc(0, 0, 19.6, 0, PI * 2);
      g.clip();
      g.scale(1 / sx, 1 / scale);
      g.rotate(-angle);
      g.drawImage(image, x - 24, y - 24, 48, 48, -24, -24, 48, 48);
      g.restore();
    }
    if (shut > 0) {
      const bottom = -26 + 45 * shut;
      const curve = `M-44 4 Q-22 ${bottom - 7} 0 ${bottom + 1} Q25 ${bottom + 1} 40 9`;
      g.globalAlpha = ease(shut * 3);
      const skin = near
        ? ['#ae614000', '#aa5631', '#c47349', '#da8152', '#ad502e']
        : ['#c7714b00', '#c16a43', '#df845b', '#e48a5e', '#b65738'];
      fill(g, blend(g, -39, bottom + 4, ...skin), curve + ' Q49 -3 48 -23 Q-9 -56 -52 -22 L-54 -2 Z');
      g.strokeStyle = '#4a2114a3';
      g.lineWidth = 1.1;
      g.beginPath();
      g.moveTo(-34, -9);
      g.quadraticCurveTo(-7, -29 + 15 * shut, 26, -10);
      g.stroke();
      g.strokeStyle = '#24110e';
      g.lineWidth = 2.3;
      g.stroke(new Path2D(curve));
      fill(
        g,
        '#1c0c0a',
        curve + ` Q24 ${bottom - 1} 0 ${bottom - 3} Q-22 ${bottom - 11} -58 -4 Q-54 5 -37 6Z`,
      );
      for (let i = 0; i < 4; i++) {
        const px = -44 + i * 7;
        const u = (px + 44) / 44,
          py = 4 * (1 - u) ** 2 + 2 * u * (1 - u) * (bottom - 7) + u * u * (bottom + 1);
        fill(g, '#1b0b08', `M${px} ${py} q-10 -3 -13 -11 q3 6 17 7Z`);
      }
    }
    g.restore();
  }
  function eyes(g, img, near, t, look) {
    const b = near
      ? max(blink(t, 0.45, 4.14), blink(t, 2.3, 7.84))
      : max(blink(t, 1.15, 3.83), blink(t, 3.21, 8.51));
    if (near) {
      eye(g, img, 523, 227, 0.38, 1, false, true, b, look);
      eye(g, img, 661, 285, 0.33, 0.955, true, true, b, look);
    } else {
      eye(g, img, 1026, 227, -0.16, 0.508, false, false, b, look);
      eye(g, img, 1101, 212, -0.18, 0.51, true, false, b, look);
    }
  }
  // A articulação do ramo conduz as folhas, que oscilam com um leve atraso na ponta.
  const leafBlade = new Path2D('M0 0 Q-18 -21 6 -54 C6 -41 24 -24 0 0Z');
  const halfLeaf = new Path2D('M0 0 Q-18 -21 6 -54 Q0 -26 0 0');
  function leaf(g, x, y, angle, scale, flip, light) {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.scale(scale * flip, scale);
    g.fillStyle = light ? '#bdc434' : '#537335';
    g.fill(leafBlade);
    g.fillStyle = light ? '#e8e45a' : '#88a13e';
    g.fill(halfLeaf);
    g.strokeStyle = light ? '#6e802b' : '#37542b';
    g.lineWidth = 1.2;
    g.stroke(leafBlade);
    g.strokeStyle = light ? '#fff8a5' : '#bbbf59';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(0, 3);
    g.quadraticCurveTo(-2, -15, 4, -42);
    g.stroke();
    g.restore();
  }
  function twig(g, x, y, angle, size, t) {
    g.save();
    g.translate(x, y);
    g.rotate(angle + 0.08 * sin(t * 1.7));
    g.scale(size, size);
    g.strokeStyle = '#465227';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(8, -43, 2, -111);
    g.stroke();
    for (let i = 0; i < 9; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const wave = sin(2.83 * t - i * 0.56) + 0.46 * sin(4.2 * t + i);
      leaf(
        g,
        3,
        -i * 11 - 17,
        (i === 8 ? 0 : side * (1.35 - i * 0.08)) + 0.17 * wave,
        1.38 - i * 0.054,
        side * (0.81 + 0.18 * wave),
        i % 3 === 1,
      );
    }
    g.restore();
  }
  function canopy(g, t) {
    twig(g, 69, -6, 3.02, 1.49, t);
    twig(g, 979, -53, 3.57, 0.84, t + 0.31);
    twig(g, 1437, 24, 3.42, 1.09, t + 1.8);
    twig(g, 1542, 118, 3.87, 1.05, t + 0.6);
    twig(g, 743, 1000, 0.41, 1.09, t + 0.9);
    twig(g, 972, 832, -0.73, 1.03, t + 1.3);
    // Folhas soltas alternam a frente e o verso ao descer no vão entre as copas.
    for (let i = 0; i < 3; i++) {
      const d = (t * 74 + i * 399) % 1200;
      const x = 839 + sin(d * 0.019) * 48 + sin(t * 1.4 + i * 7) * 24;
      const y = d - 115 + 13 * cos(t * 2 + i);
      if (y < 125) continue;
      g.globalAlpha = ease((y - 125) / 94);
      leaf(g, x, y, t * 2.4 + i * 2, 0.45 + i * 0.085, cos(t * 3.8 + i), true);
    }
    for (let i = 0; i < 27; i++) {
      const x = 55 + ((i * 271 + t * 21) % 1450) + 11 * sin(i + 1.23 * t);
      const y = ((137 * i + 19 * t) % 1000) + 10 * sin(i + t);
      g.globalAlpha = 0.25 + 0.2 * sin(t + i);
      oval(g, x, y, (i % 3) + 1, (i % 3) + 1, '#fff3be');
    }
    g.globalAlpha = 1;
  }

  // Os dois recortes se separam pelo vão da copa. Uma camada contínua de
  // céu fica atrás das duas silhuetas e a mecha fica à frente dos rostos.
  const nearCut = new Path2D(
    'M-30 -30 H844 V108 Q807 170 831 190 L829 318 L840 363 L843 419 Q790 485 794 605 Q784 690 868 709 L843 849 L1040 1060 H-30Z',
  );
  const farCut = new Path2D(
    'M1100 -30 L1067 61 Q949 76 923 171 L892 211 L887 283 L882 336 L871 379 L860 420 L860 477 L961 478 Q991 528 895 577 Q851 580 804 669 L786 745 L786 1050 H1570 V-30Z',
  );
  let nearLayer, farLayer;
  function layer(img, mask, x, w) {
    const buffer = document.createElement('canvas');
    buffer.width = w;
    buffer.height = 1024;
    const c = buffer.getContext('2d');
    c.translate(-x, 0);
    c.clip(mask);
    c.drawImage(img, 0, 0);
    // Suavização calculada uma vez só, inclusive nas telas sem filtros.
    c.globalCompositeOperation = 'destination-out';
    c.strokeStyle = '#00000051';
    for (let i = 2; i <= 14; i += 3) {
      c.lineWidth = i;
      c.stroke(mask);
    }
    return buffer;
  }
  function forelock(g, t) {
    g.save();
    g.translate(840, 0);
    g.rotate(0.024 * sin(2.04 * t) + 0.012 * cos(3.13 * t));
    const curl = 17 * sin(2.04 * t - 0.9);
    const lock = new Path2D(`M-12 -64 C48 30 53 92 -11 156 Q16 151 46 105
      C44 172 -44 220 16 297 C${57 + curl} 337 ${29 + curl} 365 ${5 + curl} 358
      C${31 + curl} 372 ${65 + curl} 337 20 293 C-35 214 69 192 64 68 Q62 10 21 -64Z`);
    g.fillStyle = '#181314ea';
    g.fill(lock);
    g.lineJoin = 'round';
    g.strokeStyle = '#1d16152a';
    for (const width of [3, 6, 11]) {
      g.lineWidth = width;
      g.stroke(lock);
    }
    g.restore();
  }
  function actors(g, img, t, speech, now) {
    g.fillStyle = blend(
      g,
      0,
      768,
      '#a7c6f7',
      '#b0cbfb',
      '#b6cefe',
      '#aecdfc',
      '#9dc5fc',
      '#9ac6fb',
      '#a1cafa',
    );
    g.fillRect(0, 0, 1536, 1024);
    const n = speechPose(speech, 'Nara', now);
    const l = speechPose(speech, 'Lia', now);
    if (!nearLayer) {
      nearLayer = layer(img, nearCut, 0, 1040);
      farLayer = layer(img, farCut, 766, 770);
    }
    const approach =
      sin(1.78 * t) * 0.004 + 0.021 * n.lean - 0.048 * n.startle + 0.028 * (1 - ease((t - 2.9) / 1.6));
    g.save();
    g.translate(330 + 5 * sin(0.86 * t) + 9 * n.look, 772 + 5 * sin(t * 1.78) + 6 * n.lean);
    g.rotate(0.013 * sin(0.81 * t) + 0.016 * n.look + 0.006 * sin(6 * t) * n.lean);
    g.scale(1 + approach, 1 + approach);
    g.translate(-330, -772);
    g.drawImage(nearLayer, 0, 0);
    eyes(g, img, true, t, n.look);
    mouth(g, true, n, t);
    g.restore();

    g.save();
    g.translate(1218 + 4.5 * cos(t * 1.05) + 8 * l.startle, 768 + 4 * sin(2.21 * t) - 37 * l.startle);
    g.rotate(0.008 + 0.014 * sin(1.2 * t) - 0.021 * l.look - 0.024 * l.lean + 0.041 * l.startle);
    const scale = 1 + 0.008 * sin(1.64 * t) + 0.019 * l.lean - 0.043 * l.startle;
    g.scale(scale, scale);
    g.translate(-1218, -768);
    g.drawImage(farLayer, 766, 0);
    eyes(g, img, false, t, l.look);
    mouth(g, false, l, t);
    g.restore();

    // Sol entre as folhas e mechas próximas dos olhos do exilado.
    const light = g.createRadialGradient(1300, 40, 6, 1300, 40, 710);
    light.addColorStop(0, '#fff9b3');
    light.addColorStop(1, '#fae28c00');
    g.globalAlpha = 0.12 + 0.043 * sin(t * 1.6) + 0.026 * sin(3.1 * t);
    g.fillStyle = light;
    g.fillRect(0, 0, 1536, 1024);
    g.globalAlpha = 1;
    canopy(g, t);
    forelock(g, t);
  }

  // Os três movimentos não têm a mesma abertura, velocidade ou foco.
  function aperture(t) {
    return clamp(
      0.24 * ease(t / 0.64) -
        0.24 * ease((t - 0.65) / 0.29) +
        0.65 * ease((t - 1.15) / 0.92) -
        0.65 * ease((t - 2.17) / 0.26) +
        ease((t - 2.62) / 1.24) -
        0.87 * ease((t - 3.95) / 0.135) +
        0.87 * ease((t - 4.11) / 0.28),
    );
  }
  let blurBuffer;
  function eyelids(g, w, h, cy, open, t) {
    const focus = ease((t - 1.32) / 2.43);
    // Reduzir o comprimento de amostragem em dois eixos simula a visão
    // turva só durante a recuperação. Nenhum filtro de tela durante as falas.
    if (focus < 1) {
      if (!blurBuffer) blurBuffer = document.createElement('canvas');
      const resolution = 0.036 + 0.245 * focus;
      blurBuffer.width = Math.ceil(w * resolution);
      blurBuffer.height = Math.ceil(h * resolution);
      const b = blurBuffer.getContext('2d');
      b.imageSmoothingQuality = 'high';
      b.drawImage(g.canvas, 0, 0, blurBuffer.width, blurBuffer.height);
      g.globalAlpha = 1 - ease((focus - 0.65) / 0.35);
      g.drawImage(blurBuffer, 0, 0, w, h);
      g.fillStyle = '#fff5d796';
      g.globalAlpha = 0.5 * (1 - focus);
      g.fillRect(0, 0, w, h);
      g.globalAlpha = 1;
    }
    if (open >= 0.999) return;
    const r = max(w, h) * 0.89;
    // A abertura difusa das pálpebras acompanha a altura dos rostos.
    g.save();
    g.translate(w * 0.5, cy);
    g.scale(w / r, max(0.0001, (open * 1.03 * h) / r));
    const shade = g.createRadialGradient(0, 0, 0, 0, 0, r);
    const dim = 1 - ease(open * 1.32);
    shade.addColorStop(0, `rgba(5,8,16,${dim * 0.76})`);
    shade.addColorStop(0.52, `rgba(5,8,16,${dim * 0.82})`);
    shade.addColorStop(0.77, `rgba(5,8,16,${dim * 0.7 + 0.29})`);
    shade.addColorStop(1, '#050810');
    g.globalAlpha = 1 - ease((open - 0.9) / 0.1);
    g.fillStyle = shade;
    g.fillRect(-r, (-r * 2) / open, 2 * r, (r * 4) / open);
    g.restore();
  }
  // Na vertical, um segundo plano desfocado da copa emoldura o encontro.
  let background;
  function portrait(g, img, w, h, t, y, ih) {
    if (!background) {
      background = document.createElement('canvas');
      background.width = 116;
      background.height = 210;
      const b = background.getContext('2d');
      b.save();
      b.translate(116, 105);
      b.rotate(PI);
      b.drawImage(img, 628, 736, 419, 200, 0, 0, 116, 105);
      b.restore();
      b.drawImage(img, 800, 725, 220, 195, 0, 105, 116, 105);
      if ('filter' in b) {
        b.filter = 'blur(2px)';
        b.drawImage(background, 0, 0);
      }
    }
    const f = max(24, ih * 0.095);
    // A sombra encobre a borda do plano aberto, sem cortar as cabeças.
    const grad = g.createLinearGradient(0, y, 0, y + ih);
    grad.addColorStop(0.012, '#081522');
    grad.addColorStop(0.1, '#08152200');
    grad.addColorStop(0.84, '#08152200');
    grad.addColorStop(0.98, '#081522');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    if (y > 0) {
      g.save();
      g.globalAlpha = 0.73;
      g.drawImage(background, 1, 1, 114, 102, 0, 0, w, y);
      g.globalAlpha = 1;
      const dim = g.createLinearGradient(0, 0, 0, y);
      dim.addColorStop(0, '#07162666');
      dim.addColorStop(0.45, '#07162618');
      dim.addColorStop(1, '#081522');
      g.fillStyle = dim;
      g.fillRect(0, 0, w, y + 1);
      g.globalAlpha = ease(y / f);
      twig(g, 0.12 * w, -6, 2.93, min(w / 685, y / 142), t + 0.32);
      twig(g, 0.98 * w, -7, 3.91, min(w / 538, y / 161), t + 0.93);
      g.restore();
    }
    if (y + ih < h) {
      g.globalAlpha = 0.39;
      g.drawImage(background, 1, 106, 114, 102, 0, y + ih, w, h - y - ih);
      g.globalAlpha = 1;
      g.fillStyle = blend(g, y + ih, y + ih + f, '#081522', '#08152200');
      g.fillRect(0, y + ih - 1, w, f + 1);
    }
  }
  function draw(g, img, t, speech, now) {
    const { width: w, height: h } = g.canvas;
    const open = aperture(t);
    g.fillStyle = '#050810';
    g.fillRect(0, 0, w, h);
    if (open < 0.01) return;
    // Recorte vertical mantém ambos os olhares acima da caixa de diálogo.
    const scale = max(w / 1440, min(h / 916, w / 925));
    const ih = 1024 * scale;
    const extra = max(0, h - ih);
    const wobble = 1 - ease(t / 4.3);
    const top = extra > 0 ? extra * 0.357 : -scale * max(32, (0.29 * (ih - h)) / scale - 22);
    const shift = scale * (1.7 * sin(1.4 * t) + wobble * 18 * cos(2 * t));
    const left = w * 0.5 - scale * 779 + scale * (1.5 * sin(t * 1.13) + wobble * 16 * sin(2 * t));
    g.save();
    g.imageSmoothingEnabled = true;
    g.translate(left, top + shift);
    g.scale(scale, scale);
    actors(g, img, t, speech, now);
    g.restore();
    if (extra > 0) portrait(g, img, w, h, t, top + shift, ih);
    if (t < recovery) eyelids(g, w, h, top + shift + scale * 265, open, t);
    const vignette = g.createRadialGradient(
      w / 2,
      h * 0.4,
      min(w, h) * 0.25,
      w / 2,
      h * 0.4,
      max(w, h) * 0.76,
    );
    vignette.addColorStop(0, '#07152500');
    vignette.addColorStop(1, '#0615289c');
    g.fillStyle = vignette;
    g.fillRect(0, 0, w, h);
  }
  function release() {
    nearLayer = farLayer = background = blurBuffer = null;
  }
  return { draw, recovery, line, speechPose, lines, release };
})();
