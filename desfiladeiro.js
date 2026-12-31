// A encosta é vista de lado. Posições em pixels da arte de 1536 × 1024.
// A câmera segue o quadril do exilado, independentemente da proporção da tela.
const desfiladeiro = (() => {
  const { abs, sin, cos, min, max, floor, round } = Math;
  const clamp = (x) => min(1, max(0, x));
  const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
  const ledge = 3.5,
    slip = ledge + 0.54,
    hit = slip + 2.12,
    wake = hit + 2.5,
    duration = wake + 2.22;
  const path = [
    [640, 460],
    [685, 477],
    [739, 525],
    [801, 566],
    [870, 618],
    [938, 657],
    [997, 683],
    [1069, 731],
    [1137, 774],
    [1181, 786],
    [1249, 845],
    [1308, 872],
  ];
  function stone(x) {
    for (let i = 1; i < path.length; i++) {
      const [x1, y1] = path[i - 1],
        [x2, y2] = path[i];
      if (x <= x2) return y1 + ((x - x1) * (y2 - y1)) / (x2 - x1);
    }
    return 875;
  }
  function pose(t) {
    if (t < ledge) {
      const ratio = t / ledge;
      const x = 138 + 430 * ratio,
        y = 350 + sin(x / 54) * 3;
      return { x, y: y - 56, foot: y, cell: floor(ratio * 96) % 24, walk: true };
    }
    if (t < slip) {
      const p = (t - ledge) / (slip - ledge);
      return { x: 568 + 72 * p, y: 292 + 46 * p + 106 * p * p, cell: round(17 * p) };
    }
    if (t < hit) {
      const p = (t - slip) / (hit - slip);
      const x = 640 + 330 * p + 338 * p * p;
      const y = stone(x) - 13 - abs(sin(p * PI * 4)) * (4 + p * 6);
      return { x, y, cell: round(17 + 26 * p) };
    }
    const time = t - hit,
      slide = 1 - (1 - clamp(time / 0.49)) ** 3;
    return {
      x: 1308 + 84 * slide,
      y: 859 + 5 * slide - abs(sin(min(1, time / 0.32) * PI)) * 9,
      cell: min(63, 43 + floor(time * 29)),
    };
  }
  const PI = Math.PI;
  function rubble(g, t) {
    if (t < ledge) return;
    // Pedrinhas soltas e poeira têm velocidades e tempos de queda diferentes.
    for (let i = 0; i < 92; i++) {
      const start = i < 10 ? ledge + 0.02 * i : i < 68 ? slip + (hit - slip) * ((i - 10) / 58) : hit;
      const age = t - start;
      if (age < 0 || age > 0.78) continue;
      const p = pose(start);
      const v = ((i * 283) % 157) - 70;
      const x = p.x + v * age + (((i * 11) % 23) - 11);
      const y = p.y + (i < 10 ? 52 : 11) - (37 + (i % 7) * 12) * age + age * age * (i % 3 ? 160 : 460);
      g.globalAlpha = (1 - age / 0.78) * (i % 3 ? 0.27 : 0.86);
      if (i % 3) {
        g.fillStyle = '#bfb4a1';
        g.beginPath();
        g.arc(x, y, 4 + (i % 5) + age * 19, 0, 2 * PI);
        g.fill();
      } else {
        g.fillStyle = i % 2 ? '#54473e' : '#262836';
        g.fillRect(round(x), round(y), 4 + (i % 5), 3 + (i % 4));
        g.fillStyle = '#a59176';
        g.fillRect(round(x), round(y), 4, 2);
      }
    }
    g.globalAlpha = 1;
  }
  function shade(g, w, h, a) {
    if (a <= 0) return;
    g.globalAlpha = clamp(a);
    g.fillStyle = '#050810';
    g.fillRect(0, 0, w, h);
    g.globalAlpha = 1;
  }
  function rescue(g, w, h, t, image) {
    const scale = max(w / 1536, min(h / 1024, w / 938));
    const iw = scale * 1536,
      ih = scale * 1024;
    const top = (h - ih) * (h > ih ? 0.31 : 0.23);
    g.fillStyle = '#081621';
    g.fillRect(0, 0, w, h);
    g.drawImage(image, (w - iw) / 2, top, iw, ih);
    if (h > ih) {
      const fade = g.createLinearGradient(0, top - 1, 0, top + ih + 1);
      fade.addColorStop(0, '#081621');
      fade.addColorStop(0.13, '#08162100');
      fade.addColorStop(0.73, '#08162100');
      fade.addColorStop(1, '#081621');
      g.fillStyle = fade;
      g.fillRect(0, top - 2, w, ih + 4);
    }
    const p = t - wake;
    const open =
      0.41 * smooth(p / 0.72) - 0.36 * smooth((p - 0.7) / 0.28) + 0.96 * smooth((p - 0.98) / 1.1);
    if (open < 1) {
      // A vista volta em duas tentativas. As pálpebras só ocultam a cena.
      const cy = top + ih * 0.28;
      const r = h * open;
      g.fillStyle = '#04070d';
      g.beginPath();
      g.rect(0, 0, w, h);
      g.moveTo(w / 2 + w * 0.78, cy);
      g.ellipse(w / 2, cy, w * 0.78, max(0, r * 1.25), 0, 0, 2 * PI);
      g.fill('evenodd');
      shade(g, w, h, 1 - open);
    }
  }
  function draw(g, images, t) {
    const { width: w, height: h } = g.canvas;
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (t >= wake) rescue(g, w, h, t, images.socorro);
    else {
      const p = pose(t),
        viewH = min(990, (1380 * h) / w, max(510, (390 * h) / w)),
        viewW = (viewH * w) / h;
      const shake = t < hit ? 0 : 9 * max(0, 1 - (t - hit) * 3.8);
      const x = max(
        0,
        min(1536 - viewW, p.x - viewW * (0.36 + 0.21 * smooth((t - slip) / 2)) + shake * sin(t * 93)),
      );
      const y = max(0, min(1024 - viewH, p.y - viewH * 0.54 + shake * cos(t * 123)));
      g.save();
      g.scale(w / viewW, h / viewH);
      g.translate(-x, -y);
      g.drawImage(images.desfiladeiro, 0, 0);
      for (let i = 0; i < 54; i++) {
        g.fillStyle = i % 3 ? '#fae8ab5e' : '#fdf5e35c';
        g.fillRect((i * 109 + t * 13) % 570, 40 + ((i * 57 + t * 7) % 300), 2, 2);
      }
      rubble(g, t);
      g.translate(round(p.x), round(p.y));
      g.imageSmoothingEnabled = false;
      if (p.walk) {
        g.beginPath();
        g.ellipse(0, 56, 23, 4, 0, 0, 2 * PI);
        g.fillStyle = '#100e1f6b';
        g.fill();
        g.drawImage(images[1], 144 * p.cell, 352, 144, 176, -72, -104, 144, 176);
      } else {
        if (t >= slip) {
          g.save();
          g.rotate(0.55 * (1 - smooth((t - hit + 0.07) / 0.24)));
          g.fillStyle = '#08081770';
          g.beginPath();
          g.ellipse(0, 13, t < hit ? 36 : 58, 6, 0, 0, 2 * PI);
          g.fill();
          g.restore();
        }
        const k = p.cell;
        g.drawImage(images.queda, (k % 8) * 240, floor(k / 8) * 224, 240, 224, -97, -91, 194, 182);
      }
      g.restore();
      shade(g, w, h, 1 - smooth(t / 0.4) + smooth((t - hit - 0.9) / 0.65));
    }
    g.restore();
  }
  // Som de cascalho filtrado, sincronizado com o primeiro tropeço e o impacto.
  const cues = [
    ...Array.from({ length: 8 }, (_, i) => [0.12 + (i * ledge) / 8, 0.09, 0.055, 330]),
    [ledge, 0.43, 0.13, 900],
    [slip, 0.28, 0.27, 290],
    [slip + 0.12, 2, 0.105, 1600],
    [slip + 0.83, 0.21, 0.15, 480],
    [slip + 1.42, 0.32, 0.17, 700],
    [hit, 0.62, 0.65, 142],
    [hit + 0.02, 0.29, 0.24, 720],
  ];
  function sound(from, to, audio, bus) {
    for (const [time, length, volume, freq] of cues) {
      if (from >= time || time > to) continue;
      const buf = audio.createBuffer(1, round(audio.sampleRate * length), audio.sampleRate);
      const data = buf.getChannelData(0);
      for (let j = 0; j < data.length; j++)
        data[j] = (Math.random() * 2 - 1) * (1 - j / data.length) ** 2;
      const src = audio.createBufferSource(),
        tone = audio.createBiquadFilter(),
        gain = audio.createGain();
      src.buffer = buf;
      tone.type = 'lowpass';
      tone.frequency.value = freq;
      gain.gain.value = volume;
      src.connect(tone).connect(gain).connect(bus);
      src.start();
    }
  }
  return { draw, sound, duration };
})();
