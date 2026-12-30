// A mesma simulação funciona no navegador, no worker e ao abrir index.html localmente.
const ondas = (() => {
  const { min, max, sin, cos, round, floor, abs } = Math;
  const coast = (x) => 807 + 5.5 * sin(x * 0.034 + 1.7) + 3 * sin(x * 0.061) + 1.2 * sin(x * 0.145);
  const surge = (x, t) => 9.4 * sin(1.06 * t + 0.011 * x) + 3.6 * cos(t * 0.69 - 0.028 * x);
  const color = (r, g, b, a = 255) => (a << 24) | (b << 16) | (g << 8) | r;
  function tone(r, g, b, a = 255) {
    // Mesma paleta da areia, aplicada na criação das tabelas de cor.
    const gray = (0.213 * r + 0.715 * g + 0.072 * b) * 0.27;
    return color(
      round((0.73 * r + gray) * 0.97),
      round((0.73 * g + gray) * 0.97),
      round((0.73 * b + gray) * 0.97),
      a,
    );
  }
  const mix = (a, b, k) => tone(...a.map((c, i) => round(c + (b[i] - c) * k)));
  const rgb = [
    [139, 191, 178],
    [94, 174, 173],
    [53, 145, 161],
    [37, 120, 153],
    [33, 98, 135],
    [30, 84, 119],
  ];
  const colors = Array.from({ length: 256 }, (_, i) => {
    const d = max(0, min(4.99, (i - 18) / 42)),
      j = floor(d);
    return mix(rgb[j], rgb[j + 1], d - j);
  });
  const froth = tone(243, 245, 230),
    bubble = tone(200, 229, 217),
    lace = tone(169, 212, 209);
  const wetSand = Array.from({ length: 64 }, (_, i) =>
    tone(113, 86, 67, min(145, round(26 + i * 2.35))),
  );
  const grain = new Float32Array(65536),
    ripples = new Float32Array(65536);
  let seed = 43;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  for (let i = 0; i < grain.length; i++) grain[i] = random();
  for (let j = 0; j < 256; j++)
    for (let i = 0; i < 256; i++) {
      const k = j * 256 + i;
      ripples[k] = grain[(k >> 2) & 65535] * 0.52 + grain[(k >> 3) & 65535] * 0.27 + grain[k] * 0.21;
    }

  const sinWave = Float32Array.from({ length: 256 }, (_, i) => 4 * sin((i * Math.PI) / 8));
  // A resolução da água é independente da resolução de tela e da textura da areia.
  // Pré-calcula os termos por coluna e evita divisões e trigonometria no laço dos pixels.
  function paint({ frame, left, w, rows, buffer }) {
    const pixels = new Uint32Array(buffer);
    const now = frame / 20,
      drag = floor(now * 5),
      flow = floor(now * 12),
      swell = round(now * 2.7);
    for (let i = 0; i < w; i++) {
      const col = i + left,
        x = col * 0.5,
        base = coast(x);
      const edge = base + surge(x, now) + sin(0.24 * x + now * 2) + grain[(x + drag) & 65535] * 1.45;
      const beach = base - 24 + 1.4 * sin(x * 0.11) + grain[col & 65535] * 1.3;
      const peak =
        now * 12.5 +
        sin(0.017 * x - now * 0.62) * 6 +
        sin(x * 0.082 + now * 0.9) * 2 +
        sin(x * 0.029) * 3;
      const strip = floor(5 * sin(x * 0.036 + now * 0.8)) + swell;
      const waveX = (x + floor(2 * cos(now + x * 0.011)) + drag) & 255,
        fineX = (x - drag) & 255;
      const light = floor(x * 0.06 + now * 5);
      let crest = (776 + peak + 1510) % 58;
      let idx = i;
      for (let row = 0; row < rows; row++, idx += w) {
        const y = 776 + row * 0.5,
          d = y - edge;
        crest += 0.5;
        if (crest >= 58) crest -= 58;
        if (d < 0) {
          pixels[idx] =
            y >= beach
              ? wetSand[min(63, ((y - beach) * 1.15 + grain[(x + y * 91) & 65535] * 4) | 0)]
              : 0;
          continue;
        }
        const n = grain[((row + flow) * 677 + col) & 65535];
        if (d < 1.65 || (d < 5 && n > 0.37 + d * 0.087)) {
          pixels[idx] = froth;
          continue;
        }
        if (d < 4 || (d < 9 && n > 0.84)) {
          pixels[idx] = bubble;
          continue;
        }
        if (d < 14 && n > 0.94) {
          pixels[idx] = lace;
          continue;
        }
        const depth = y - base;
        const fine = ripples[((row + drag) * 256 + fineX) & 65535];
        const r = crest - 0.5 + n * 2;
        const line = r < 10 ? r : r - 58;
        if (depth > 18 && abs(line) < 1.3 && n > 0.22 && fine > 0.2) {
          pixels[idx] = froth;
          continue;
        }
        if (depth > 14 && line > 0 && line < 4 && n > 0.46 + line * 0.1) {
          pixels[idx] = bubble;
          continue;
        }
        if (line > 0 && line < 6 && fine > 0.56) {
          pixels[idx] = lace;
          continue;
        }
        const shimmer = ripples[(((y + strip) >> 1) * 256 + waveX) & 65535];
        if (fine > 0.88) pixels[idx] = shimmer > 0.6 ? bubble : lace;
        else if (fine > 0.79 || shimmer > 0.86) pixels[idx] = colors[max(0, floor(depth - 16))];
        else {
          const h = sinWave[(1552 + row + light) & 255];
          const index = round(18 + depth + 30 * (shimmer - 0.5) + 25 * (fine - 0.5) + h);
          pixels[idx] = colors[max(0, min(255, index))];
        }
      }
    }
  }
  return { coast, surge, paint, grain, color };
})();
if (typeof document === 'undefined') {
  self.onmessage = ({ data }) => {
    ondas.paint(data);
    self.postMessage(data, [data.buffer]);
  };
}
