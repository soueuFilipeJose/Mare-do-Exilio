// Praia do Sul. A escala converte posições da grade em coordenadas do mundo.
const praia = (() => {
  const scale = 3.25,
    width = 1536 * scale,
    height = 1024 * scale;
  const point = (x, y) => ({ x: scale * x, y: scale * y });
  const spawn = { ...point(757, 782), d: 7 };
  const { sin, cos, min, max, abs, round, floor } = Math;
  const north = [
    [0, 248],
    [73, 238],
    [99, 253],
    [153, 238],
    [211, 253],
    [240, 284],
    [270, 279],
    [354, 238],
    [437, 207],
    [498, 223],
    [584, 207],
    [705, 211],
    [730, 179],
    [736, 133],
    [773, 133],
    [785, 170],
    [810, 216],
    [923, 220],
    [1022, 205],
    [1168, 250],
    [1254, 218],
    [1340, 252],
    [1456, 273],
    [1536, 261],
  ];
  function woods(x) {
    x /= scale;
    for (let i = 1; i < north.length; i++) {
      const [xa, ya] = north[i - 1],
        [xb, yb] = north[i];
      if (x <= xb) return scale * (ya + ((yb - ya) * (x - xa)) / (xb - xa));
    }
    return 261 * scale;
  }
  // Duas camadas de terreno: areia em ladrilhos e manchas irregulares de vegetação.
  // Não há desenho de objetos no chão. As sombras vêm da própria silhueta de cada árvore.
  let area, pattern, fringe, patches, crab;
  function walkable(x, y) {
    return x >= 54 && x <= width - 54 && y >= woods(x) && y <= tide(x) + 42 && !area.blocked(x, y);
  }
  function prepare(images, ctx, reserved) {
    crab = images.caranguejo;
    area = cenarioPraia.montar(images, { point, woods, width, scale }, reserved);
    pattern = ctx.createPattern(images.areia, 'repeat');
    fringe = surface(width / 2, 535, true);
    patches = Array.from({ length: 4 }, () => surface(235, 106, false));
  }
  function noise(x, y) {
    const u = floor(x),
      v = floor(y);
    const i = (u + v * 243) & 65535;
    const a = x - u,
      b = y - v;
    return (
      (grain[i] * (1 - a) + grain[(i + 1) & 65535] * a) * (1 - b) +
      (grain[(i + 243) & 65535] * (1 - a) + grain[(i + 244) & 65535] * a) * b
    );
  }
  function surface(w, h, forest) {
    const img = document.createElement('canvas');
    img.width = w;
    img.height = h;
    const g = img.getContext('2d'),
      raw = g.createImageData(w, h),
      data = new Uint32Array(raw.data.buffer);
    const start = random() * 600;
    for (let x = 0; x < w; x++) {
      const border = woods(x * 2) * 0.5;
      for (let y = 0; y < h; y++) {
        const u = x + start;
        const v =
          noise(u / 22, y / 16) * 0.5 +
          noise(u / 7, y / 4) * 0.3 +
          noise(u / 3, y / 2) * 0.12 +
          random() * 0.08;
        const d = forest
          ? (border - y) / 86 + 0.42
          : 1 - Math.hypot((2 * x) / w - 1, (2 * y) / h - 1) * 1.21;
        const edge = d + (v - 0.49) * 0.95;
        if (forest) {
          const trail = abs(x - 1230 - 20 * sin(y * 0.024) - 9 * sin(y * 0.051)) - (25 + y * 0.065);
          const grass = min(edge, trail / 50 + v * 0.78);
          if (grass > 0)
            data[y * w + x] =
              grass < 0.18
                ? color(164, 142, 69, round(grass * 640))
                : grass < 0.4
                  ? color(167, 159, 82, 163)
                  : grass < 0.55
                    ? color(144, 149, 69, 215)
                    : grass < 0.92
                      ? color(104, 129, 67, 246)
                      : v > 0.5
                        ? color(71, 97, 61)
                        : color(58, 83, 54);
          if (y < 263) {
            const alpha = max(0, min(1, 1 - y / 263));
            if (trail < 0) data[y * w + x] = color(115, 83, 55, round((141 + 21 * v) * alpha));
          }
        } else if (edge > 0) {
          const c = edge < 0.32 ? [166, 119, 55] : v > 0.57 ? [152, 149, 66] : [140, 124, 52];
          data[y * w + x] = color(c[0], c[1], c[2], min(153, round(edge * 153)));
        }
      }
    }
    g.putImageData(raw, 0, 0);
    return img;
  }

  // A água é desenhada pixel a pixel, numa camada separada da areia e das pedras.
  // Cristas avançam para o norte, quebram e deixam uma película de água na areia.
  const coast = (x) => 807 + 5.5 * sin(x * 0.034 + 1.7) + 3 * sin(x * 0.061) + 1.2 * sin(x * 0.145);
  const tide = (x) => scale * coast(x / scale);
  const surge = (x, t) => 9.4 * sin(1.06 * t + 0.011 * x) + 3.6 * cos(t * 0.69 - 0.028 * x);
  const wetLine = (x, t) => tide(x) + scale * surge(x / scale, t);
  const canvas = document.createElement('canvas');
  canvas.width = 3072;
  canvas.height = 496;
  const pen = canvas.getContext('2d'),
    pixels = pen.createImageData(canvas.width, canvas.height),
    rgba = new Uint32Array(pixels.data.buffer);
  const color = (r, g, b, a = 255) => (a << 24) | (b << 16) | (g << 8) | r;
  const mix = (a, b, k) => color(...a.map((c, i) => round(c + (b[i] - c) * k)));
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
  const froth = color(243, 245, 230),
    bubble = color(200, 229, 217),
    lace = color(169, 212, 209);
  const wetSand = Array.from({ length: 64 }, (_, i) =>
    color(113, 86, 67, min(145, round(26 + i * 2.35))),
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
  let lastFrame = -1,
    lastRows = 0,
    lastLeft = 0,
    lastRight = 0;
  function water(ctx, cam, t) {
    if (cam.y + cam.h <= 776 * scale) return;
    const frame = floor(t * 20),
      start = max(0, floor((2 * cam.x) / scale)),
      end = min(canvas.width, Math.ceil((2 * (cam.x + cam.w)) / scale)),
      need = Math.ceil((2 * (cam.y + cam.h)) / scale) - 1552;
    if (frame !== lastFrame || start < lastLeft || end > lastRight || need > lastRows) {
      lastFrame = frame;
      lastLeft = max(0, start - 15);
      lastRight = min(canvas.width, end + 15);
      const now = frame / 20,
        rowCount = min(canvas.height, need + 36);
      lastRows = rowCount;
      const drag = floor(now * 5),
        flow = floor(now * 12),
        swell = Math.round(now * 2.7);
      for (let column = lastLeft; column < lastRight; column++) {
        const x = column / 2,
          base = coast(x),
          shift = surge(x, now);
        const noise = grain[(x + drag) & 65535];
        const edge = base + shift + sin(0.24 * x + now * 2) + noise * 1.45;
        const beach = base - 24 + 1.4 * sin(x * 0.11) + grain[column] * 1.3;
        const peak =
          now * 12.5 +
          sin(0.017 * x - now * 0.62) * 6 +
          sin(x * 0.082 + now * 0.9) * 2 +
          sin(x * 0.029) * 3;
        const strip = floor(5 * sin(x * 0.036 + now * 0.8)),
          waveX = x + floor(2 * cos(now + x * 0.011));
        for (let row = 0; row < rowCount; row++) {
          const y = row / 2 + 776,
            idx = row * canvas.width + column,
            d = y - edge;
          if (d < 0) {
            rgba[idx] =
              y >= beach
                ? wetSand[min(63, floor((y - beach) * 1.15 + grain[(x + y * 91) & 65535] * 4))]
                : 0;
            continue;
          }
          const n = grain[((row + flow) * 677 + column) & 65535];
          const shimmer = ripples[(((y + swell + strip) >> 1) * 256 + ((waveX + drag) & 255)) & 65535];
          const fine = ripples[((row + drag) * 256 + ((x - drag) & 255)) & 65535];
          const depth = y - base;
          const crest = (y + peak + 1510 + n * 2) % 58;
          const line = crest < 10 ? crest : crest - 58;
          const h = sinWave[floor((y + x * 0.03) * 2 + now * 5) & 255];
          let c =
            colors[max(0, min(255, round(18 + depth + 30 * (shimmer - 0.5) + 25 * (fine - 0.5) + h)))];
          if (d < 1.65 || (d < 5 && n > 0.37 + d * 0.087)) c = froth;
          else if (d < 4 || (d < 9 && n > 0.84)) c = bubble;
          else if (d < 14 && n > 0.94) c = lace;
          else if (depth > 18 && abs(line) < 1.3 && n > 0.22 && fine > 0.2) c = froth;
          else if (depth > 14 && line > 0 && line < 4 && n > 0.46 + line * 0.1) c = bubble;
          else if (line > 0 && line < 6 && fine > 0.56) c = lace;
          else if (fine > 0.88) c = shimmer > 0.6 ? bubble : lace;
          else if (fine > 0.79 || shimmer > 0.86) c = colors[max(0, floor(depth - 16))];
          rgba[idx] = c;
        }
      }
      pen.putImageData(pixels, 0, 0, lastLeft, 0, lastRight - lastLeft, rowCount);
    }
    ctx.drawImage(canvas, 0, 776 * scale, width, 248 * scale);
  }
  const sinWave = Array.from({ length: 256 }, (_, i) => 4 * sin((i * Math.PI) / 8));
  function drawCoast(ctx, cam, t) {
    ctx.save();
    ctx.fillStyle = pattern;
    ctx.fillRect(floor(cam.x) - 1, floor(cam.y) - 1, cam.w + 3, cam.h + 3);
    ctx.imageSmoothingEnabled = false;
    if (cam.y < fringe.height * 2) {
      ctx.drawImage(fringe, 0, 0, width, fringe.height * 2);
      const shade = ctx.createLinearGradient(0, 0, 0, 660);
      shade.addColorStop(0, '#0b1d20df');
      shade.addColorStop(1, '#203a2900');
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, width, 660);
    }
    for (const p of area.patches) {
      if (
        p.x + p.w / 2 < cam.x ||
        p.x - p.w / 2 > cam.x + cam.w ||
        p.y + p.h / 2 < cam.y ||
        p.y - p.h / 2 > cam.y + cam.h
      )
        continue;
      ctx.drawImage(patches[p.variant], p.x - p.w / 2, p.y - p.h / 2, p.w, p.h);
    }
    water(ctx, cam, t);
    ctx.restore();
    const visible = [];
    ctx.save();
    ctx.fillStyle = '#563c252a';
    for (const obj of area.props) {
      const { left, top, x, y, w, h, tree, flat, sprite } = obj;
      if (
        left + w + (tree ? 260 : 0) < cam.x ||
        left > cam.x + cam.w + 3 ||
        max(y + h * 0.32, top + h) < cam.y ||
        top > cam.y + cam.h
      )
        continue;
      if (tree) {
        ctx.save();
        ctx.translate(x, y);
        ctx.transform(1, 0, -0.51, -0.29, 0, 0);
        if (obj.flip) ctx.scale(-1, 1);
        ctx.globalAlpha = 0.2;
        ctx.drawImage(obj.shadow, obj.flip ? x - left - w : left - x, top - y, w, h);
        ctx.restore();
      }
      if (flat) {
        ctx.save();
        ctx.translate(left + (obj.flip ? w : 0) + 2, top + 2);
        if (obj.flip) ctx.scale(-1, 1);
        ctx.globalAlpha = 0.26;
        ctx.drawImage(obj.shadow, 0, 0, w, h);
        ctx.restore();
      } else if (sprite !== 'fonte') {
        ctx.beginPath();
        ctx.ellipse(
          x + w * 0.032,
          y,
          tree ? w * 0.165 : w * 0.45,
          max(1, h * (tree ? 0.038 : 0.105)),
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
      if (w < 51 || flat) drawObject(ctx, obj, null, t);
      else visible.push(obj);
    }
    ctx.restore();
    return visible;
  }
  function drawObject(ctx, obj, hero, t) {
    const { x, y, w, h, image, top, left, tree, flip, sprite } = obj;
    ctx.save();
    ctx.translate(left + (flip ? w : 0), top);
    if (flip) ctx.scale(-1, 1);
    // Se o exilado passa atrás de uma peça alta, ele continua visível.
    if (hero && hero.y < y && hero.y > top + 4 && hero.x > left - 7 && hero.x < left + w + 7 && h > 72) {
      const center = left + w / 2;
      if (!tree || hero.y < top + h * 0.72 || abs(hero.x - x) < w * 0.23) {
        if (abs(hero.x - center) < w * 0.48) ctx.globalAlpha = 0.48;
      }
    }
    ctx.drawImage(image, 0, 0, w, h);
    if (obj.depth) {
      ctx.globalAlpha = min(0.52, obj.depth * 0.18);
      ctx.drawImage(obj.shadow, 0, 0, w, h);
    }
    if (sprite === 'fonte') {
      for (let i = 0; i < 26; i++) {
        const p = (t * 1.64 + i * 0.291) % 1;
        ctx.fillStyle = i % 3 ? '#d6f7ee9c' : '#ffffffb5';
        ctx.fillRect(
          round(w * (0.487 + ((i * 11) % 38) * 0.002)),
          round(h * (0.31 + p * 0.37)),
          2,
          3 + (i % 9),
        );
      }
      for (let i = 0; i < 7; i++) {
        const p = (t * 0.84 + i * 0.297) % 1;
        ctx.strokeStyle = 'rgba(215,248,241,' + (0.73 - 0.73 * p) + ')';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(
          w * (0.29 + ((i * 41) % 50) * 0.009),
          h * (0.74 + i * 0.028),
          6 + p * 29,
          2 + p * 7,
          0,
          0,
          Math.PI,
        );
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  function strand(ctx, t, late) {
    if (late || t > 75) return;
    ctx.save();
    ctx.translate(spawn.x, spawn.y);
    ctx.rotate(-0.36);
    for (let i = 0; i < 51; i++) {
      const a = (1 - i / 51) * min(1, (75 - t) / 32);
      ctx.fillStyle = 'rgba(96,67,46,' + a * 0.19 + ')';
      for (const side of [-1, 1])
        ctx.fillRect(side * 10 + round(sin(i * 0.15) * 3) - 3, 3 + i * 2, 6 + (i % 4), 2);
    }
    for (let i = 0; i < 4; i++) {
      const x = 32 + (i % 2) * 11,
        y = 13 + 20 * i;
      ctx.fillStyle = 'rgba(74,55,43,' + 0.25 * (1 - i / 4) * min(1, (75 - t) / 38) + ')';
      ctx.fillRect(x - 3, y - 4, 7, 10);
      ctx.fillRect(x - 3, y - 10, 6, 4);
    }
    ctx.restore();
  }
  const crabs = [
    [630, 755],
    [866, 769],
    [1097, 748],
    [412, 727],
    [205, 715],
    [1375, 734],
    [718, 571],
    [900, 522],
  ];
  function detailsAt(ctx, cam, t) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    // Passadas laterais curtas e pausas entre elas.
    for (const [bx, by] of crabs) {
      const cycle = t * 0.83 + bx,
        offset = max(-1, min(1, sin(cycle) * 1.6));
      const x = round(bx * scale + offset * 54),
        y = round(by * scale + 6 * cos(cycle * 2));
      if (x < cam.x - 30 || x > cam.x + cam.w + 30 || y < cam.y - 30 || y > cam.y + cam.h + 30) continue;
      const pose = abs(offset) < 1 ? floor(t * 13) % 2 : 0;
      ctx.drawImage(crab, pose * 32, 0, 32, 24, x - 16, y - 16, 32, 24);
    }
    ctx.restore();
  }
  function weather(ctx, cam, t) {
    for (let i = 0; i < 7; i++) {
      const x = ((t * (23 + i * 3) + i * 1823) % (width + 1760)) - 880,
        y = 580 + ((i * 1529) % 2390);
      if (x < cam.x - 920 || x > cam.x + cam.w + 920 || y < cam.y - 500 || y > cam.y + cam.h + 500)
        continue;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.25);
      ctx.scale(1.9, 1);
      const shadow = ctx.createRadialGradient(0, 0, 5, 0, 0, 442);
      shadow.addColorStop(0, '#23314326');
      shadow.addColorStop(1, '#20314600');
      ctx.fillStyle = shadow;
      ctx.fillRect(-442, -442, 884, 884);
      ctx.restore();
    }
  }
  return {
    width,
    height,
    scale,
    spawn,
    tide,
    wetLine,
    woods,
    walkable,
    prepare,
    drawObject,
    drawCoast,
    detailsAt,
    strand,
    weather,
    point,
  };
})();
