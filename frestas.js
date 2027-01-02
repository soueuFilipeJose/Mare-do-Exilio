// Luz do refúgio. Posições e tamanhos em pixels da arte original.
// O tempo vem do jogo, para que a chama também pare durante uma pausa.
const frestas = (() => {
  const { sin, cos, PI, abs, max, min, floor } = Math;
  const clamp = (n) => min(1, max(0, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (x) => ((x = clamp(x)), x * x * (3 - 2 * x));
  const hash = (i) => {
    const n = 43758.5453 * sin(147.29 * i + 9.37);
    return n - floor(n);
  };
  const drift = (t) => mix(hash(floor(t)), hash(floor(t) + 1), smooth(t - floor(t)));
  const sheet = (w, h, paint) => {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    paint(canvas.getContext('2d'), w, h);
    return canvas;
  };

  // As texturas de ar e sombra são compartilhadas entre as salas do refúgio.
  // Não lemos pixels da imagem de fundo, para permitir execução local.
  let halo, shaft, branches, shimmer;
  function prepare() {
    if (halo) return;
    halo = sheet(192, 192, (g) => {
      const fill = g.createRadialGradient(96, 96, 0, 96, 96, 96);
      fill.addColorStop(0, '#ffd389');
      fill.addColorStop(0.14, '#ff9b3ba8');
      fill.addColorStop(0.43, '#ff782548');
      fill.addColorStop(0.7, '#f5671919');
      fill.addColorStop(1, '#c44b0c00');
      g.fillStyle = fill;
      g.fillRect(0, 0, 192, 192);
    });
    shaft = sheet(160, 288, (g, w, h) => {
      const a = g.createLinearGradient(0, 0, w, 0);
      for (const [x, k] of [
        [0, 0],
        [0.13, 0.06],
        [0.22, 0.26],
        [0.29, 0.28],
        [0.37, 0.56],
        [0.44, 0.8],
        [0.49, 0.35],
        [0.57, 0.75],
        [0.62, 0.91],
        [0.7, 0.24],
        [0.79, 0.35],
        [0.83, 0.12],
        [1, 0],
      ])
        a.addColorStop(x, 'rgba(255,239,200,' + k + ')');
      g.fillStyle = a;
      g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'destination-in';
      const m = g.createLinearGradient(0, 0, 0, h);
      m.addColorStop(0, '#ffffff18');
      m.addColorStop(0.08, 'white');
      m.addColorStop(0.57, '#ffffffa0');
      m.addColorStop(1, '#fff0');
      g.fillStyle = m;
      g.fillRect(0, 0, w, h);
    });

    // A sombra recortada das folhas interrompe as manchas de sol no chão.
    const shade = sheet(240, 128, (g, w, h) => {
      for (let i = 0; i < 86; i++) {
        const x = hash(i + 600) * w,
          y = hash(i + 405) * h;
        const angle = hash(671 + i) * 1.9 - 1.3;
        g.fillStyle = 'rgba(27,31,38,' + (0.32 + 0.56 * hash(i + 12)) + ')';
        g.beginPath();
        g.ellipse(x, y, 6 + hash(i + 14) * 23, 2 + hash(i + 99) * 9, angle, 0, PI * 2);
        g.fill();
      }
    });
    function feather(g, w, h) {
      g.globalCompositeOperation = 'destination-in';
      g.scale(1, h / w);
      const edge = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      edge.addColorStop(0, 'white');
      edge.addColorStop(0.53, '#ffffffdf');
      edge.addColorStop(1, '#ffffff00');
      g.fillStyle = edge;
      g.fillRect(0, 0, w, w);
    }
    branches = sheet(240, 128, (g, w, h) => {
      g.filter = 'blur(2.7px)';
      g.drawImage(shade, 0, 0);
      g.filter = 'none';
      feather(g, w, h);
    });
    shimmer = sheet(180, 92, (g, w, h) => {
      g.fillStyle = '#fbeac3';
      g.filter = 'blur(1.7px)';
      for (let i = 1; i <= 48; i++) {
        g.globalAlpha = 0.48 + 0.47 * hash(i + 200);
        g.beginPath();
        g.ellipse(
          w * hash(i + 312),
          h * hash(i + 33),
          4 + hash(i) * 12,
          1 + hash(i + 18) * 5,
          -0.15,
          0,
          PI * 2,
        );
        g.fill();
      }
      g.globalAlpha = 1;
      g.filter = 'none';
      feather(g, w, h);
    });
  }
  // A brisa é comum ao recinto, mas cada fenda tem sua própria cobertura de folhas.
  function breeze(t, x) {
    return (
      0.57 * sin(t * 1.52 + x * 0.006) +
      0.23 * sin(t * 2.45 - x * 0.003) +
      0.78 * (drift(t * 0.61 + x * 0.0007) - 0.5)
    );
  }
  function opening(t, x) {
    return 0.28 + 0.72 * smooth(1.45 * drift(t * 0.41 + x * 0.014) - 0.1);
  }
  function inView(c, x, y, rx, ry) {
    return x + rx >= c.x && x - rx <= c.x + c.w && y + ry >= c.y && y - ry <= c.y + c.h;
  }
  function floorLight(g, spots, t, cam) {
    for (const [x, y, w, h, angle, source] of spots) {
      if (!inView(cam, x, y, w, h + abs(angle * w))) continue;
      const f = breeze(t, source),
        transmission = opening(t, source);
      g.save();
      g.translate(x, y);
      g.rotate(angle);
      const shift = w * (0.042 * f + 0.027 * sin(t * 0.68 + y));
      const across = h * (0.07 * cos(t * 0.85 + x) + 0.035 * f);
      g.globalCompositeOperation = 'multiply';
      g.globalAlpha = 0.22 + 0.45 * (1 - transmission);
      g.drawImage(branches, shift - w * 0.58, across - h * 0.61, w * 1.16, h * 1.22);
      g.globalAlpha = 0.19;
      g.drawImage(branches, -shift - w * 0.49, -across - h * 0.46, w, h);
      g.globalCompositeOperation = 'screen';
      g.globalAlpha = (0.33 + 0.11 * f) * transmission;
      g.drawImage(shimmer, w * -0.44 + shift * 0.85, h * -0.43 - across * 0.4, w * 0.9, h * 0.86);
      g.restore();
    }
  }
  function throughAir(g, beams, t, cam) {
    g.save();
    g.globalCompositeOperation = 'screen';
    for (const [x, y, dx, dy, w, amount = 1] of beams) {
      if (!inView(cam, x + dx * 0.5, y + dy * 0.5, abs(dx) * 0.5 + w, dy * 0.5 + 30)) continue;
      const wind = breeze(t, x);
      const power = amount * opening(t, x);
      g.save();
      g.translate(x, y);
      g.transform(1, 0, (dx + wind * w * 0.12) / dy, 1, 0, 0);
      g.globalAlpha = 0.36 * power;
      g.drawImage(shaft, -w * 0.5, 0, w, dy);
      for (let j = 0; j < 3; j++) {
        const k = j + 1;
        const size = w * (0.09 + 0.14 * drift(t * 0.67 + x + k));
        const off = w * ((j - 1) * 0.24 + 0.038 * sin(t * 1.34 + k + x));
        g.globalAlpha = power * (0.11 + 0.26 * drift(x + 25 * k + t * 0.84));
        g.drawImage(shaft, off - size / 2, 0, size, dy * (1 + 0.05 * cos(t + k)));
      }
      g.restore();
      // O pó é livre no ar. Cada partícula acende só ao cruzar o feixe.
      g.fillStyle = '#fff1d4';
      for (let i = 0; i < 42; i++) {
        const a = i * 43.274 + x;
        const u = (hash(a) + t * (0.011 + 0.015 * hash(a + 1))) % 1;
        const px = x + dx * hash(a + 5) + w * (hash(i + 1.7) - 0.5) + sin(a + t * 0.77) * 9 + wind * u * 8;
        const off = abs(px - x - (dx + wind * w * 0.12) * u) / w;
        if (off > 0.54) continue;
        const r = 0.85 + 1.35 * hash(a + 1);
        g.globalAlpha = clamp(
          0.99 * power * sin(u * PI) * smooth(1.2 - 2.25 * off) * (0.62 + 0.38 * cos(a + t * 1.8)),
        );
        g.fillRect(px, y + dy * u, r, r);
      }
    }
    g.restore();
  }
  // Cada língua fica presa ao pavio. A parte alta acompanha a rajada com atraso.
  function flame(g, x, y, s, t, phase) {
    const v = t + phase;
    const wind = breeze(t, x) * 0.78 + sin(4 * v) * 0.12;
    const heat = 0.77 + 0.38 * drift(v * 9) + 0.13 * sin(v * 17);
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    g.globalCompositeOperation = 'screen';
    g.globalAlpha = 0.64 * heat;
    const r = 124 + 16 * heat;
    g.drawImage(halo, wind * 8 - r, -19 - r, r * 2, r * 2);
    g.globalAlpha = 0.8;
    g.drawImage(halo, -48, -62, 96, 96);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    // Contorno em faixas curtas de pixel para combinar com as pedras.
    for (let i = 0; i < 4; i++) {
      const k = v + i * 1.71;
      const h = (i === 0 ? 34 : 14 + i * 2) * (0.82 + 0.38 * drift(10 * k) + 0.13 * cos(14 * k));
      const r = i === 0 ? 8 : 4.5;
      const origin = [0, -6, 5, 1][i];
      const bend = (wind * 11 + sin(k * 8) * 3) * (i === 0 ? 1 : 0.72);
      for (let j = 0; j < h; j++) {
        const u = j / h;
        const sway = bend * u * u + sin(k * 13 - u * 7) * u * 3.4;
        const center = origin * (1 - u * 0.65) + sway;
        const width = max(0.6, r * (1 - u ** 1.6) * (0.8 + 0.15 * sin(18 * k - u * 10)));
        g.fillStyle = i === 0 ? '#ed6121dc' : '#ff8b2caa';
        g.fillRect(Math.round(center - width), -j - 1, Math.ceil(2 * width), 1.2);
        if (u < 0.85) {
          const inner = width * (1 - u * 0.9) * 0.82;
          g.fillStyle = u < 0.43 ? '#fff2b6' : '#ffc158';
          g.fillRect(Math.round(center - inner), -j - 1, Math.ceil(2 * inner), 1.2);
        }
      }
    }
    g.globalCompositeOperation = 'screen';
    g.fillStyle = '#ffca78';
    for (let i = 0; i < 7; i++) {
      const a = (v * (0.65 + hash(i) * 0.7) + i * 0.27) % 1;
      g.globalAlpha = 0.85 * (1 - a);
      g.fillRect((i - 3) * 2 + wind * 24 * a + sin(v * 4 + i) * 7 * a, -13 - a * (46 + i * 6), 1.4, 1.5 + a);
    }
    g.restore();
  }
  function view(cam, s) {
    return { x: cam.x / s, y: cam.y / s, w: cam.w / s, h: cam.h / s };
  }
  function stone(g, room, t, cam) {
    const c = view(cam, room.scale);
    g.save();
    g.scale(room.scale, room.scale);
    floorLight(g, room.spots, t, c);
    for (const [x, y, s] of room.fires) if (inView(c, x, y, s * 145, s * 175)) flame(g, x, y, s, t, x * 0.59);
    g.restore();
  }
  function air(g, room, t, cam) {
    g.save();
    g.scale(room.scale, room.scale);
    throughAir(g, room.beams, t, view(cam, room.scale));
    g.restore();
  }
  return { prepare, stone, air };
})();
