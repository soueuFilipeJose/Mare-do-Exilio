// Salão de banho. As coordenadas da água e das pedras usam os pixels do mapa.
const banho = (() => {
  const { sin, cos, PI, min, max, floor } = Math;
  const tau = PI * 2;
  const clamp = (x) => min(1, max(0, x));
  const noise = (n) => {
    const a = sin(n * 123.4 + 7.32) * 43288.1;
    return a - floor(a);
  };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pool = new Path2D(
    'M365 373 L1166 373 L1324 808 L219 808 Z M659 373 L869 373 L869 463 L884 475 L887 518 L902 548 L903 592 L875 608 L840 617 L679 615 L627 597 L627 550 L643 500 L648 469 L659 464 Z',
  );
  const stairsPath = new Path2D(
    'M477 869 L493 858 L528 851 L657 850 L700 857 L676 885 L674 1024 L478 1024 Z',
  );
  function stairs(g, room) {
    const s = room.scale;
    g.save();
    g.scale(s, s);
    g.clip(stairsPath);
    g.drawImage(room.stair, 528, 879, 418, 145, 469, 847, 234, 177);
    const shade = g.createLinearGradient(0, 852, 0, 1018);
    shade.addColorStop(0, '#1a151121');
    shade.addColorStop(0.45, '#271c1745');
    shade.addColorStop(1, '#140f0cf0');
    g.fillStyle = shade;
    g.fillRect(466, 846, 241, 178);
    g.restore();
  }

  // Distância às margens em perspectiva. A água sobe até a canela no último degrau.
  function depth(hero, room) {
    const x = hero.x / room.scale,
      y = hero.y / room.scale;
    const margin = min(y - 372, 810 - y, x - 365 + (y - 373) * 0.335, 1167 + (y - 373) * 0.362 - x);
    return clamp(margin / 54);
  }

  // Cada filete segue a calha, acelera nas duas quedas e se desfaz em espuma.
  const channel = [
    [1197, 176, 20],
    [1182, 197, 20],
    [1170, 241, 20],
    [1154, 263, 25],
    [1135, 312, 25],
    [1105, 331, 35],
    [1090, 378, 41],
  ];
  function stream(g, t) {
    g.save();
    g.globalCompositeOperation = 'screen';
    g.lineCap = 'round';
    for (let i = 0; i < 95; i++) {
      const x = noise(i) - 0.5,
        v = (noise(i + 219) + t * (0.44 + 0.29 * noise(i + 43))) % 1;
      const m = v * 6,
        k = floor(m),
        u = m - k;
      const [ax, ay, ar] = channel[k],
        [bx, by, br] = channel[k + 1];
      const falling = k === 1 || k === 5;
      const h = falling ? u * (0.54 + 0.46 * u) : u;
      const a = ax + 2 * ar * x,
        b = bx + 2 * br * x;
      const px = a + (b - a) * h + 1.4 * sin(i + t * 7),
        py = ay + (by - ay) * h;
      const length = (0.07 + 0.25 * noise(i + 67)) * (falling ? 1 : 0.7);
      g.globalAlpha = (falling ? 0.56 : 0.31) * sin(PI * v) ** 0.4 * (0.72 + 0.26 * sin(i + t * 11));
      g.lineWidth = 0.85 + 1.35 * noise(i + 87);
      g.strokeStyle = '#d8fbf5';
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(px + (b - a) * length, py + (by - ay) * length);
      g.stroke();
    }
    for (const [cx, cy, r] of [
      [1165, 246, 31],
      [1086, 382, 63],
    ]) {
      for (let j = 0; j < 53; j++) {
        const u = (t * (1.1 + noise(j) * 1.4) + noise(j + 315)) % 1;
        const x = cx + r * (noise(j + 17) * 2 - 1) * (0.53 + u * 0.56) - u * 9;
        const y = cy + u * 14 - u * (1 - u) * (21 + noise(j + 504) * 65);
        g.fillStyle = '#ddfaf6';
        g.globalAlpha = 0.78 * (1 - u);
        g.fillRect(floor(x), floor(y), 1.3 + noise(j + 21) * 2, 1.8 + noise(j + 92) * 2);
      }
    }
    g.restore();
  }
  // Anéis incompletos. A perspectiva achata as ondas no eixo vertical.
  function wave(g, x, y, r, ry, a, offset) {
    g.strokeStyle = '#eef8dc';
    g.lineWidth = 1.2;
    g.globalAlpha = clamp(a);
    g.beginPath();
    for (let j = 0; j < 7; j++) {
      const angle = offset + (j * tau) / 7;
      const arc = 0.34 + 0.37 * sin(j * 32 + offset * 3) ** 2;
      g.moveTo(x + r * cos(angle), y + ry * sin(angle));
      g.ellipse(x, y, r, ry, 0, angle, angle + arc);
    }
    g.stroke();
  }
  // As correntes contornam o pilar, convergindo perto do escoadouro do lado dos cestos.
  const currents = [
    [
      [1086, 386],
      [1070, 478],
      [957, 589],
      [918, 696],
      [747, 729],
      [480, 702],
      [305, 590],
    ],
    [
      [1083, 387],
      [945, 432],
      [936, 545],
      [848, 655],
      [644, 668],
      [473, 618],
      [311, 569],
    ],
    [
      [1086, 382],
      [1072, 578],
      [1024, 717],
      [833, 783],
      [565, 763],
      [413, 702],
      [276, 631],
    ],
    [
      [1091, 387],
      [1178, 470],
      [1184, 622],
      [1000, 760],
      [720, 788],
      [490, 735],
      [291, 604],
    ],
  ];
  function drift(g, t) {
    for (let i = 0; i < 90; i++) {
      const nodes = currents[i % 4],
        leaf = i < 6;
      const p = (noise(i + 44) + t * (0.032 + noise(i + 47) * 0.031)) % 1;
      const f = p * (nodes.length - 1),
        n = floor(f),
        u = f - n;
      const [x0, y0] = nodes[n],
        [x1, y1] = nodes[n + 1];
      const x = x0 + (x1 - x0) * u + sin(t + i) * 6 + 32 * (noise(i + 712) - 0.5);
      const y = y0 + (y1 - y0) * u + cos(i + 2 * t) * 2 + 36 * (noise(i + 51) - 0.5);
      g.globalAlpha = clamp(12 * min(p, 1 - p));
      if (leaf) {
        g.save();
        g.translate(x, y);
        g.rotate(0.38 * sin(i + 1.33 * t) + i);
        g.beginPath();
        g.ellipse(0, 1, 6, 2.7, 0, 0, tau);
        g.fillStyle = '#172d24a8';
        g.fill();
        g.fillStyle = i % 2 === 0 ? '#b18a49' : '#758142';
        g.beginPath();
        g.moveTo(-7, 0);
        g.quadraticCurveTo(-1, -6, 6, -1);
        g.quadraticCurveTo(1, 4, -7, 0);
        g.fill();
        g.fillStyle = '#d3b46f';
        g.fillRect(-5, -1, 6, 1);
        g.restore();
      } else {
        g.globalAlpha *= 0.36 + 0.27 * cos(3 * t + i);
        g.fillStyle = '#deeee0';
        g.fillRect(x, y, 1.6 + noise(71 + i) * 4.7, 1.45);
      }
    }
  }

  // O fundo é imóvel. Só as faixas vistas através da superfície sofrem refração.
  function surface(g, room, t, cam) {
    const s = room.scale;
    g.save();
    g.clip(pool, 'evenodd');
    const top = max(373, floor(cam.y / s)),
      bottom = min(809, (cam.y + cam.h) / s + 4);
    const left = max(218, floor(cam.x / s)),
      right = min(1328, (cam.x + cam.w) / s + 3);
    g.globalAlpha = 0.79;
    if (!reduced.matches && right > left)
      for (let y = top; y < bottom; y += 4) {
        const k = y * 0.081;
        const offset = sin(k - t * 2.1) * 1.65 + sin(2.7 * k - t * 3.4) * 1.18 + cos(0.33 * k + t) * 1.4;
        const bend = sin(k * 1.78 - t * 2.43) * 0.98;
        g.drawImage(room.scene, left + offset, y + bend, right - left, 4, left, y, right - left, 4);
      }
    g.globalAlpha = 1;
    g.fillStyle = '#3c847b17';
    g.fillRect(215, 372, 1116, 440);
    // Reflexos da luz das frestas
    for (let i = 0; i < 164; i++) {
      const j = i % 3;
      const x = [465, 1086, 1083][j] + (noise(i) - 0.5) * 241;
      const y = [589, 688, 461][j] + (noise(i + 12) - 0.5) * (j === 2 ? 131 : 288);
      const phase = t * (1.6 + noise(i + 644) * 2) + i * 73;
      const peak = max(0, sin(phase)) ** 4;
      if (peak < 0.03) continue;
      g.globalAlpha = peak * 0.75;
      g.fillStyle = '#fff2b8';
      g.fillRect(
        x + cos(phase) * 9,
        y + sin(phase + 1) * 1.7,
        1 + peak * (2 + 9 * noise(i + 498)),
        0.9 + peak,
      );
    }
    for (let i = 0; i < 6; i++) {
      const u = (i / 6 + t * 0.26) % 1;
      wave(g, 1086 - 37 * u, 382 + 17 * u, 16 + 207 * u, 6 + 70 * u, 0.54 * (1 - u), i + u * 0.42);
    }
    for (let i = 0; i < 3; i++) {
      const u = (i / 3 + t * 0.34) % 1;
      wave(g, 763 - u * 9, 576, 140 + 92 * u, 43 + 36 * u, 0.49 * (1 - u), i + u * 0.33);
    }
    drift(g, t);
    for (const hit of hits) {
      const dt = t - hit.t;
      if (dt < 0 || dt > 1.65) continue;
      const r = dt * (hit.action ? 82 : 62) + 8;
      wave(g, hit.x - 10 * dt, hit.y, r, 0.32 * r, 0.78 * (1 - dt / 1.65), dt * 0.65);
      if (dt < 1) wave(g, hit.x - 10 * dt, hit.y, r * 0.7, r * 0.23, 0.6 * (1 - dt), 1 + dt * 0.43);
    }
    g.restore();
  }
  function towel(g, t) {
    const d = sin(t * 1.75) * 2.6;
    g.save();
    g.translate(112, 211);
    g.fillStyle = '#70584f';
    g.strokeStyle = '#48392b';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(-11, 3);
    g.lineTo(10, -1);
    g.lineTo(11 + d, 55);
    g.lineTo(-10 + d, 57);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = '#ba9271';
    g.beginPath();
    g.moveTo(-9, 4);
    g.lineTo(4, 1);
    g.lineTo(7 + d, 53);
    g.lineTo(-7 + d, 55);
    g.fill();
    g.fillStyle = '#ecd7a8';
    g.fillRect(d - 9, 46, 18, 2);
    g.fillRect(d - 9, 50, 18, 1);
    g.restore();
  }
  function water(g, room, t, cam) {
    g.save();
    g.scale(room.scale, room.scale);
    if (room.drying) towel(g, t);
    surface(g, room, t, cam);
    if ((cam.x + cam.w) / room.scale > 980 && cam.y / room.scale < 420) stream(g, t);
    g.restore();
  }

  const hits = [];
  function splash(hero, room, t, action = false) {
    const scale = room.actorScale;
    hits.push({
      x: (hero.x + (action ? 26 * scale : 0)) / room.scale,
      y: (hero.y - 16 * scale) / room.scale,
      t,
      action,
    });
    if (hits.length > 12) hits.shift();
  }
  function reflection(g, actor, x, y, sub, t, wet) {
    g.save();
    g.translate(x, y - sub + 9);
    g.scale(1, -0.48);
    g.globalAlpha = 0.29 * wet;
    for (let i = 0; i < 120; i += 6) {
      const shift = sin(i * 0.34 + t * 3.9) * (2 + 0.026 * i);
      g.drawImage(
        actor,
        0,
        154 - (sub * 176) / 144 - i,
        144,
        6,
        -61.5 + shift,
        (-(i + 6) * 123) / 144,
        123,
        5.3,
      );
      g.globalAlpha *= 0.91;
    }
    g.restore();
  }
  function spray(g, room, t, hero, activity, phase) {
    g.save();
    g.scale(room.scale, room.scale);
    for (const hit of hits) {
      const a = (t - hit.t) / 0.58;
      if (a < 0 || a > 1) continue;
      for (let i = 0; i < (hit.action ? 27 : 10); i++) {
        const u = a * (1 + noise(i + 188) * 0.7);
        if (u > 1) continue;
        const x = hit.x + (noise(i + 11) - 0.5) * u * (hit.action ? 102 : 71);
        const y =
          hit.y + u * (noise(i + 42) - 0.5) * 38 - u * (1 - u) * (hit.action ? 118 : 59) * noise(i + 16);
        g.fillStyle = '#d7f6f0';
        g.globalAlpha = 0.86 * (1 - u * u);
        g.fillRect(x, y, 1.7, 1.85 + u * 2);
      }
    }
    g.restore();
    if (activity === 'bica' && phase > 0.36 && phase < 0.79) {
      g.save();
      g.translate(hero.x, hero.y);
      g.scale(room.actorScale, room.actorScale);
      g.fillStyle = '#e4fbff';
      for (let i = 0; i < 14; i++) {
        const u = (phase - 0.36) * 4.1 - noise(i + 211);
        if (u < 0 || u > 1) continue;
        g.globalAlpha = 0.86 * (1 - u * u);
        g.fillRect(
          10 + (noise(i + 41) - 0.5) * (12 + u * 40),
          -58 - 8 * sin(u * PI) + 42 * u * u,
          1.9,
          2 + 4 * u,
        );
      }
      g.restore();
    }
  }

  // Cada impacto reutiliza um trecho diferente do ruído ambiente do jogo.
  function sound(context, master, buffer, strong) {
    if (!context || !master || !buffer) return;
    const at = context.currentTime,
      span = strong ? 0.46 : 0.23;
    const source = context.createBufferSource(),
      filter = context.createBiquadFilter(),
      gain = context.createGain();
    source.buffer = buffer;
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(strong ? 870 : 1400, at);
    filter.frequency.exponentialRampToValueAtTime(4500, at + span);
    filter.Q.value = 0.67;
    gain.gain.setValueAtTime(0.001, at);
    gain.gain.linearRampToValueAtTime(strong ? 0.26 : 0.135, at + 0.027);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + span);
    source.connect(filter).connect(gain).connect(master);
    source.start(at, Math.random() * (buffer.duration - span), span);
  }
  const duration = 3.2;
  function hitsAt(id, t, dt) {
    const times = id === 'lavar' ? [0.65, 1.28, 1.91, 2.49] : [0.68, 1.11, 2.37];
    return times.some((a) => t >= a && t - dt < a);
  }
  function finish(id, state, say, save) {
    const known = state.examined.includes(id);
    const words =
      id === 'bica'
        ? known
          ? ['Ainda é gelada. Achei que na segunda vez fosse melhorar.']
          : [
              'Gelada! Por um instante até esqueci das costelas.',
              'Faz dias que eu sinto gosto de sal. Agora só sinto o cheiro das folhas.',
            ]
        : state.examined.includes('varal-banho')
          ? ['Só tinha um pouco de barro. Devolvo o pano ao cesto.']
          : [
              'A espuma sumiu por baixo do último degrau. A água deve sair por ali.',
              'Vou pendurar o pano no varal, junto dos cestos.',
            ];
    if (!known) state.examined.push(id);
    save();
    say(words.map((w) => ['Exilado', w]));
  }
  function line(state, say, remember) {
    if (state.examined.includes('varal-banho'))
      return say([['Exilado', 'Meu pano está quase seco. O vento passa por baixo dessa porta.']]);
    if (!state.examined.includes('lavar'))
      return say([
        [
          'Exilado',
          'Deixaram um espacinho no varal. Tem um pano de linho no cesto que ainda precisa de uma boa esfregada.',
        ],
      ]);
    say([['Exilado', 'Duas voltas na corda, como a Brina faz. Agora é deixar o vento trabalhar.']], () =>
      remember('varal-banho'),
    );
  }
  function pending(state) {
    return state.examined.includes('lavar') && !state.examined.includes('varal-banho');
  }
  return {
    reduced,
    stairs,
    water,
    depth,
    splash,
    reflection,
    spray,
    sound,
    duration,
    hitsAt,
    finish,
    line,
    pending,
    clear: () => (hits.length = 0),
  };
})();
